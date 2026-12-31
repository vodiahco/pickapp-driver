import { withCore, withExtras, type Core, type Extras, type ServerDocument, type ServerVehicle } from '@/api/map';
import { allStepsDone, callPlace, currentVehicle, DRAFT, emptyDriver, hasLivePlan, isReported, nextStep, reducer } from '@/state/driver';

const document = (type: ServerDocument['type'], change: Partial<ServerDocument> = {}): ServerDocument => ({
  type,
  status: 'added',
  rejectionReason: null,
  expiresOn: null,
  airport: null,
  vehicleId: null,
  ...change,
});
const vehicle: ServerVehicle = {
  id: 'car',
  plate: 'ABC-123DE',
  year: 2016,
  model: 'Toyota Camry',
  colour: 'Silver',
  seats: 4,
  bags: 6,
  relationship: 'owner',
  status: 'checking',
  current: true,
  canEdit: true,
  photos: ['front', 'back', 'left', 'right', 'interior'].map((id) => ({ id, label: id, url: `https://files.test/${id}` })),
};
const papers = (['vehicleLicence', 'insurance', 'roadworthiness', 'ownership'] as const).map((type) => document(type, { vehicleId: 'car' }));
const complete: Core = {
  driver: {
    phone: '+2348031234567',
    stage: 'signup',
    fullName: 'Bola Test',
    displayName: 'Bola T.',
    email: null,
    photoUrl: null,
    identity: { ninLast4: '8901', selfieStatus: 'checking', rejectionReason: null },
    services: ['rides'],
    city: null,
    nearby: true,
    airports: ['LOS'],
    available: false,
  },
  documents: [document('licenceFront'), document('licenceBack'), ...papers],
  vehicles: [vehicle],
};
const change = (driver: Partial<Core['driver']>, rest: Partial<Core> = {}): Core => ({ ...complete, ...rest, driver: { ...complete.driver, ...driver } });

test('a driver who has added everything can send it, even after opening the app again', () => {
  const state = withCore(emptyDriver, complete);
  expect(state.phone).toBe('8031234567');
  expect(currentVehicle(state).vehicle.bags).toBe('5+');
  expect(state.openVehicle).toBe('car');
  expect(allStepsDone(state)).toBe(true);
});

test('a brand-new driver starts with an empty vehicle and nothing done', () => {
  const state = withCore(
    emptyDriver,
    change(
      { fullName: null, displayName: null, airports: [], identity: { ninLast4: null, selfieStatus: 'missing', rejectionReason: null } },
      { documents: [], vehicles: [] },
    ),
  );
  expect(state.vehicles.map((v) => v.id)).toEqual([DRAFT]);
  expect(nextStep(state)).toBe('details');
});

test('a vehicle that is only on this phone survives a refresh', () => {
  const started = reducer(withCore(emptyDriver, complete), { type: 'addVehicle' });
  const typed = reducer(started, { type: 'setVehicle', vehicle: { plate: 'KJA-456FG' } });
  const refreshed = withCore(typed, complete);
  expect(refreshed.vehicles.map((v) => v.vehicle.plate)).toEqual(['ABC-123DE', 'KJA-456FG']);
  expect(refreshed.openVehicle).toBe(DRAFT);
});

test('a rejected or expired document has to be added again, with the reason', () => {
  const documents = complete.documents.map((d) => {
    if (d.type === 'insurance') return { ...d, status: 'rejected' as const, rejectionReason: 'Too dark' };
    if (d.type === 'licenceFront') return { ...d, status: 'approved' as const, expiresOn: '2020-05-04T00:00:00.000Z' };
    return { ...d, status: 'approved' as const };
  });
  const state = withCore(emptyDriver, change({ stage: 'fix' }, { documents }));
  expect(state.licence.front).toBeNull();
  expect(currentVehicle(state).docs.insurance).toEqual({ status: 'missing', problem: 'Too dark' });
  expect(state.checks.filter((c) => c.status === 'rejected')).toEqual([
    { id: 'licenceFront', status: 'rejected', reason: 'Expired on 4 May 2020' },
    { id: 'insurance', status: 'rejected', reason: 'Too dark' },
  ]);
});

test('a vehicle counts as unfinished until its photos and documents are there', () => {
  const second = { ...vehicle, id: 'van', current: false };
  const verified = change({ stage: 'verified' }, { vehicles: [{ ...vehicle, status: 'approved' }, second] });
  expect(withCore(emptyDriver, verified).vehicles.map((v) => v.status)).toEqual(['approved', 'adding']);
  const documents = [...complete.documents, ...papers.map((d) => ({ ...d, vehicleId: 'van' }))];
  expect(withCore(emptyDriver, { ...verified, documents }).vehicles[1].status).toBe('checking');
});

const extras: Extras = {
  airports: [{ code: 'LOS', name: 'Murtala Muhammed, Lagos', short: 'Lagos', note: 'Lagos State' }],
  stats: { callsThisWeek: 2, rating: 4.5, reviewCount: 2 },
  calls: [
    { callId: '1', passengerName: 'Amara', service: 'rides', airport: 'LOS', area: null, calledAt: '2026-12-30T10:00:00.000Z' },
    { callId: '2', passengerName: null, service: 'carHire', airport: null, area: 'Ibadan', calledAt: '2026-12-30T10:00:00.000Z' },
  ],
  reviews: [],
  notifications: [],
  reports: [],
  preferences: { notifications: { newReviews: true }, channels: { push: true, whatsapp: true, email: true } },
  devices: [
    { installId: 'a', app: 'driver', platform: 'ios', deviceModel: null, lastSeenAt: '2026-12-30T10:00:00.000Z', thisPhone: true },
    { installId: 'b', app: 'driver', platform: 'android', deviceModel: null, lastSeenAt: '2020-12-30T10:00:00.000Z', thisPhone: false },
  ],
  subscription: { required: false, status: 'none', plan: null, currentPeriodEnd: null, listedUntil: null, renews: false },
};
const plan = (subscription: Partial<Extras['subscription']>) =>
  withExtras(emptyDriver, { ...extras, subscription: { ...extras.subscription, required: true, ...subscription } });

test('calls say where they came from, and only other phones are listed', () => {
  const state = withExtras(emptyDriver, extras);
  expect(state.calls.map(callPlace)).toEqual(['Lagos airport', 'Car hire, Ibadan']);
  expect(state.calls[1].passenger).toBe('A passenger');
  expect(state.otherDevices).toEqual([{ installId: 'b', name: 'Android phone', lastSeen: 'Last used on 30 Dec 2020' }]);
});

test('reports sent before the app was closed are remembered, without doubling new ones', () => {
  const sent = reducer(emptyDriver, { type: 'sendReport', report: { about: 'review', review: '9', reason: 'abuse' } });
  const reports = [
    { callId: '1', reviewId: null, reason: 'unsafe' },
    { callId: null, reviewId: '9', reason: 'abuse' },
    { reason: 'other' },
  ];
  const state = withExtras(sent, { ...extras, reports });
  expect(isReported(state, 'passenger', '1')).toBe(true);
  expect(isReported(state, 'passenger', '2')).toBe(false);
  expect(state.reports).toHaveLength(2);
});

test('a rejected vehicle says why', () => {
  const state = withCore(emptyDriver, change({ stage: 'fix' }, { vehicles: [{ ...vehicle, status: 'rejected', rejectionReason: 'Plate is not readable' }] }));
  expect(state.checks.find((c) => c.id === 'vehicle')?.reason).toBe('Plate is not readable');
  expect(currentVehicle(state).problem).toBe('Plate is not readable');
});

test('a subscription only matters when the backend asks for one', () => {
  expect(hasLivePlan(withExtras(emptyDriver, extras))).toBe(true);
  expect(hasLivePlan(plan({}))).toBe(false);
  expect(hasLivePlan(plan({ status: 'trialing' }))).toBe(true);
  // Cancelled drivers stay listed until the month they paid for ends.
  expect(plan({ status: 'cancelled', currentPeriodEnd: '2999-01-30T12:00:00.000Z' }).subscription).toMatchObject({ status: 'active', cancelAtPeriodEnd: true });
  expect(hasLivePlan(plan({ status: 'cancelled', currentPeriodEnd: '2020-01-30T12:00:00.000Z' }))).toBe(false);
});
