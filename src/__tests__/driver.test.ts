import { cities, existingDriver, newDriver, sampleSubscription } from '@/data/sample';
import type { UserSubscription } from '@/models';
import {
  allStepsDone,
  formatPhone,
  formatPlate,
  isNin,
  isPhone,
  isPlate,
  isUploading,
  hasLivePlan,
  isListable,
  isReported,
  listedAirports,
  missingViews,
  nextStep,
  openVehicle,
  photoCount,
  reducer,
  sharesLocation,
  unreadCount,
  vehicleComplete,
  workSummary,
  type Action,
  type DriverState,
} from '@/state/driver';

const run = (state: DriverState, ...actions: Action[]) => actions.reduce(reducer, state);
const times = (n: number, action: Action) => Array.from({ length: n }, () => action);

const finished = run(
  newDriver,
  { type: 'signIn' },
  { type: 'finishStep', step: 'details' },
  { type: 'addLicence', side: 'front', uri: null },
  { type: 'addLicence', side: 'back', uri: null },
  { type: 'setNin', nin: '12345678901' },
  { type: 'addSelfie', uri: null },
  { type: 'finishStep', step: 'identity' },
  { type: 'addPhoto', target: 'front', uri: null },
  { type: 'addPhoto', target: 'back', uri: null },
  { type: 'addPhoto', target: 'left', uri: null },
  { type: 'addPhoto', target: 'right', uri: null },
  { type: 'addPhoto', target: 'interior', uri: null },
  { type: 'finishStep', step: 'vehicle' },
  { type: 'uploadDoc', id: 'roadworthiness' },
  { type: 'uploadDoc', id: 'ownership' },
  ...times(5, { type: 'uploadTick' }),
  { type: 'finishStep', step: 'documents' },
  { type: 'finishStep', step: 'work' },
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
  expect(run(newDriver, { type: 'finishStep', step: 'documents' }).steps.documents).toBe(false);
});

test('the vehicle step needs all five photos, and extras do not count towards them', () => {
  expect(missingViews(openVehicle(newDriver).photos)).toEqual(['front', 'back', 'left', 'right', 'interior']);
  const extrasOnly = run(newDriver, ...times(5, { type: 'addPhoto', target: 'extra', uri: 'file:///boot.jpg' }), { type: 'finishStep', step: 'vehicle' });
  expect(photoCount(openVehicle(extrasOnly).photos)).toBe(5);
  expect(extrasOnly.steps.vehicle).toBe(false);
  expect(finished.steps.vehicle).toBe(true);
});

test('retaking a photo replaces it instead of adding another', () => {
  const extra = run(finished, { type: 'addPhoto', target: 'extra', uri: null });
  const id = openVehicle(extra).photos.extras[0].id;
  const again = run(extra, { type: 'addPhoto', target: id, uri: 'file:///new.jpg' }, { type: 'addPhoto', target: 'front', uri: 'file:///front.jpg' });
  expect(photoCount(openVehicle(again).photos)).toBe(6);
  expect(openVehicle(again).photos.extras[0]).toEqual({ id, label: 'Boot', uri: 'file:///new.jpg' });
  expect(openVehicle(again).photos.views.front).toEqual({ uri: 'file:///front.jpg' });
});

test('the identity step needs both sides of the licence, a full NIN and a selfie', () => {
  const finish: Action = { type: 'finishStep', step: 'identity' };
  const ready = { ...newDriver, licence: finished.licence, nin: finished.nin, selfie: finished.selfie };
  expect(run(ready, finish).steps.identity).toBe(true);
  expect(run({ ...ready, licence: { front: { uri: null }, back: null } }, finish).steps.identity).toBe(false);
  expect(run({ ...ready, nin: '1234567890' }, finish).steps.identity).toBe(false);
  expect(run({ ...ready, selfie: null }, finish).steps.identity).toBe(false);
});

test('a driver with no permit has to be findable nearby', () => {
  const finish: Action = { type: 'finishStep', step: 'work' };
  const hidden = run(newDriver, { type: 'setNearby', nearby: false });
  expect(run(hidden, finish).steps.work).toBe(false);
  const permitted = run({ ...hidden, permits: existingDriver.permits }, finish);
  expect(permitted.steps.work).toBe(true);
  // Turning nearby off after the step was finished opens it again.
  const changed = run(finished, { type: 'setNearby', nearby: false });
  expect(nextStep(changed)).toBe('work');
  expect(run(changed, { type: 'sendForChecking' }).stage).toBe('signup');
});

test('the review turns down one document, and replacing it verifies the driver', () => {
  const checked = run(finished, { type: 'sendForChecking' }, ...times(7, { type: 'reviewTick' }));
  expect(checked.stage).toBe('fix');
  expect(checked.checks.filter((check) => check.status === 'rejected').map((check) => check.id)).toEqual(['insurance']);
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
    { type: 'setAirports', airports: ['LOS', 'ABV'] },
    { type: 'uploadPermit', code: 'ABV' },
    ...times(5, { type: 'uploadTick' }),
  );
  expect(listedAirports(second).map((a) => a.code)).toEqual(['LOS']);
});

test('next step skips the ones that are done and wraps round to missed ones', () => {
  const some = { ...finished, steps: { ...finished.steps, details: false } };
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

test('a verified driver needs a live subscription before passengers can find them', () => {
  const verified = run(finished, { type: 'sendForChecking' }, ...times(7, { type: 'reviewTick' }), { type: 'replaceRejected' });
  expect(isListable(verified)).toBe(false);
  expect(run(verified, { type: 'setAvailable', available: true }).available).toBe(false);

  const paid = run(verified, { type: 'setSubscription', subscription: sampleSubscription }, { type: 'setAvailable', available: true });
  expect(paid.available).toBe(true);
  expect(unreadCount(paid)).toBe(unreadCount(verified) + 1);

  // A driver stays listed while a failed payment is retried, and until a cancelled subscription ends.
  const listed = (change: Partial<UserSubscription>) => hasLivePlan({ subscriptionRequired: true, subscription: { ...sampleSubscription, ...change } });
  expect(listed({ status: 'pastDue' })).toBe(true);
  expect(listed({ cancelAtPeriodEnd: true })).toBe(true);
  expect(listed({ status: 'expired' })).toBe(false);
});

test('the location is only used while passengers can find the driver nearby', () => {
  expect(sharesLocation(existingDriver)).toBe(true);
  expect(sharesLocation(run(existingDriver, { type: 'setAvailable', available: false }))).toBe(false);
  expect(sharesLocation(run(existingDriver, { type: 'setNearby', nearby: false }))).toBe(false);
  expect(sharesLocation({ ...existingDriver, subscription: null })).toBe(false);
  expect(sharesLocation(newDriver)).toBe(false);
});

const secondVehicle: Action[] = [
  { type: 'addVehicle' },
  { type: 'setVehicle', vehicle: { plate: 'KJA-456FG', year: '2018', model: 'Toyota Corolla', colour: 'Black' } },
  { type: 'setRelationship', relationship: 'hired' },
  ...(['front', 'back', 'left', 'right', 'interior'] as const).map((target): Action => ({ type: 'addPhoto', target, uri: null })),
  ...(['vehicleLicence', 'insurance', 'roadworthiness', 'ownership'] as const).map((id): Action => ({ type: 'uploadDoc', id })),
  ...times(5, { type: 'uploadTick' }),
];

test('a second vehicle has to be complete and approved before it can be used', () => {
  const started = run(existingDriver, { type: 'addVehicle' }, { type: 'submitVehicle' });
  expect(openVehicle(started).status).toBe('adding');

  const added = run(existingDriver, ...secondVehicle);
  const { id } = openVehicle(added);
  expect(vehicleComplete(openVehicle(added))).toBe(true);
  // The vehicle in use hasn't changed.
  expect(added.vehicles[0]).toEqual(existingDriver.vehicles[0]);

  const checking = run(added, { type: 'submitVehicle' }, { type: 'useVehicle', id });
  expect(checking.currentVehicle).toBe('vehicle-1');

  const approved = run(checking, { type: 'approveVehicle' });
  expect(unreadCount(approved)).toBe(unreadCount(existingDriver) + 1);
  expect(run(approved, { type: 'useVehicle', id }).currentVehicle).toBe(id);
});

test('car hire and private driving need a city', () => {
  const extra = run(finished, { type: 'setService', service: 'carHire', on: true });
  expect(extra.services).toEqual(['rides', 'carHire']);
  expect(nextStep(extra)).toBe('work');
  expect(nextStep(run(extra, { type: 'setCity', city: cities[0] }))).toBeUndefined();
  expect(run(extra, { type: 'setService', service: 'carHire', on: false }).services).toEqual(['rides']);
});

test('the vehicle in use cannot be removed', () => {
  expect(run(existingDriver, { type: 'removeVehicle', id: 'vehicle-1' }).vehicles).toHaveLength(1);
  const two = run(existingDriver, { type: 'addVehicle' });
  const removed = run(two, { type: 'removeVehicle', id: two.openVehicle });
  expect(removed.vehicles).toHaveLength(1);
  expect(removed.openVehicle).toBe('vehicle-1');
});

test('reports are kept apart for passengers and reviews', () => {
  const reported = run(existingDriver, { type: 'sendReport', report: { about: 'review', review: 'marcus', reason: 'abuse' } });
  expect(isReported(reported, 'review', 'marcus')).toBe(true);
  expect(isReported(reported, 'passenger', 'marcus')).toBe(false);
});

test('notifications can be read one at a time or all at once', () => {
  expect(unreadCount(existingDriver)).toBe(2);
  expect(unreadCount(run(existingDriver, { type: 'readNotification', id: 'review' }))).toBe(1);
  expect(unreadCount(run(existingDriver, { type: 'readAllNotifications' }))).toBe(0);
});
