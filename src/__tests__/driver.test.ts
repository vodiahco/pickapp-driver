import { existingDriver, newDriver } from '@/data/sample';
import {
  allStepsDone,
  formatPhone,
  formatPlate,
  isNin,
  isPhone,
  isPlate,
  isUploading,
  listedAirports,
  missingViews,
  nextStep,
  photoCount,
  reducer,
  workSummary,
  type Action,
  type DriverState,
} from '@/state/driver';

const run = (state: DriverState, ...actions: Action[]) => actions.reduce(reducer, state);
const times = (n: number, action: Action) => Array.from({ length: n }, () => action);

const finished = run(
  newDriver,
  { type: 'signIn' },
  { type: 'saveDetails', details: newDriver.details },
  { type: 'setLicence', side: 'back', added: true },
  { type: 'setNin', nin: '12345678901' },
  { type: 'takeSelfie' },
  { type: 'saveVehicle', vehicle: newDriver.vehicle },
  { type: 'addPhoto', target: 'left', uri: null },
  { type: 'addPhoto', target: 'right', uri: null },
  { type: 'addPhoto', target: 'interior', uri: null },
  { type: 'savePhotos' },
  { type: 'uploadDoc', id: 'roadworthiness' },
  { type: 'uploadDoc', id: 'ownership' },
  ...times(5, { type: 'uploadTick' }),
  { type: 'saveDocuments' },
  { type: 'saveWork', airports: ['LOS'], nearby: true },
);

test('a new driver can finish all five steps', () => {
  expect(isUploading(finished)).toBe(false);
  expect(allStepsDone(finished)).toBe(true);
  expect(nextStep(finished)).toBeUndefined();
});

test('nothing can be sent until every step is done', () => {
  expect(run(newDriver, { type: 'sendForChecking' }).stage).toBe('signup');
  expect(run(finished, { type: 'sendForChecking' }).stage).toBe('checking');
});

test('documents are not done while one is still uploading', () => {
  expect(run(newDriver, { type: 'saveDocuments' }).steps.documents).toBe(false);
});

test('the vehicle step needs all five photos, and extras do not count towards them', () => {
  expect(missingViews(newDriver.photos)).toEqual(['left', 'right', 'interior']);
  const extrasOnly = run(newDriver, ...times(3, { type: 'addPhoto', target: 'extra', uri: 'file:///boot.jpg' }), { type: 'savePhotos' });
  expect(photoCount(extrasOnly.photos)).toBe(5);
  expect(extrasOnly.steps.vehicle).toBe(false);
  expect(finished.steps.vehicle).toBe(true);
});

test('retaking a photo replaces it instead of adding another', () => {
  const extra = run(finished, { type: 'addPhoto', target: 'extra', uri: null });
  const id = extra.photos.extras[0].id;
  const again = run(extra, { type: 'addPhoto', target: id, uri: 'file:///new.jpg' }, { type: 'addPhoto', target: 'front', uri: 'file:///front.jpg' });
  expect(photoCount(again.photos)).toBe(6);
  expect(again.photos.extras[0]).toEqual({ id, label: 'Boot', uri: 'file:///new.jpg' });
  expect(again.photos.views.front).toEqual({ uri: 'file:///front.jpg' });
});

test('removing the licence photo reopens the identity step', () => {
  expect(run(finished, { type: 'setLicence', side: 'front', added: false }).steps.identity).toBe(false);
});

test('the review turns down one document, and replacing it verifies the driver', () => {
  const checked = run(finished, { type: 'sendForChecking' }, ...times(5, { type: 'reviewTick' }));
  expect(checked.stage).toBe('fix');
  expect(checked.review.insurance).toBe('rejected');
  expect(run(checked, { type: 'replaceRejected' }).stage).toBe('verified');
});

test('a driver is only listed at an airport with an approved permit', () => {
  expect(listedAirports(finished)).toEqual([]);
  expect(workSummary(finished)).toBe('Nearby only');
  const permitted = run(finished, { type: 'uploadPermit', code: 'LOS' }, ...times(5, { type: 'uploadTick' }));
  expect(workSummary(permitted)).toBe('Lagos airport and nearby');

  // A verified driver adding a second airport has to wait for the new permit to be checked.
  const second = run(
    existingDriver,
    { type: 'saveWork', airports: ['LOS', 'ABV'], nearby: true },
    { type: 'uploadPermit', code: 'ABV' },
    ...times(5, { type: 'uploadTick' }),
  );
  expect(listedAirports(second).map((a) => a.code)).toEqual(['LOS']);
});

test('next step skips the ones that are done and wraps round to missed ones', () => {
  const some = { ...newDriver, steps: { details: false, identity: true, vehicle: true, documents: true, work: true } };
  expect(nextStep(newDriver, 'details')).toBe('identity');
  expect(nextStep(some, 'work')).toBe('details');
});

test('Nigerian phone numbers, NINs and plates', () => {
  expect(isPhone('8031234567')).toBe(true);
  expect(isPhone('0803123456')).toBe(false);
  expect(formatPhone('8000000456')).toBe('800 000 0456');
  expect(isNin('12345678901')).toBe(true);
  expect(isNin('1234567890')).toBe(false);
  expect(formatPlate('abc 123de')).toBe('ABC-123DE');
  expect(isPlate('ABC-123DE')).toBe(true);
  expect(isPlate('AB-1234DE')).toBe(false);
});
