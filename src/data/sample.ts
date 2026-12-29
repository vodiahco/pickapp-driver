import type { DriverState, Pickup } from '@/state/driver';

/**
 * Everything in this file is made-up content from the Figma designs.
 * Replace it with API calls when the backend exists.
 */

/** TODO: replace with the real PickApp support number before release. */
export const SUPPORT_NUMBER = '+2348000000000';

export type Airport = { code: string; name: string; short: string; listing: string; note: string };

export const airports: Airport[] = [
  { code: 'LOS', name: 'Murtala Muhammed, Lagos', short: 'Lagos', listing: 'Lagos, international', note: '12 km from you' },
  { code: 'ABV', name: 'Nnamdi Azikiwe, Abuja', short: 'Abuja', listing: 'Abuja, international', note: 'Another city' },
  { code: 'PHC', name: 'Port Harcourt', short: 'Port Harcourt', listing: 'Port Harcourt, international', note: 'Another city' },
];

export const samplePickups: Pickup[] = [
  { id: 'ngozi', passenger: 'Ngozi', phone: '+2348000000101', day: 'Today', shortDay: 'Today', time: '18:20', trip: 'EK 783, international', timeNote: 'EK 783, landing time', meetAt: 'Arrivals exit', goingTo: 'Victoria Island', fare: 'NGN 28,000', toAirport: false, confirmed: true },
  { id: 'marcus', passenger: 'Marcus', phone: '+2348000000102', day: 'Today', shortDay: 'Today', time: '21:05', trip: 'DL 054, international', timeNote: 'DL 054, landing time', meetAt: 'Arrivals exit', goingTo: 'Ikeja GRA', fare: 'NGN 15,000', toAirport: false, confirmed: true },
  { id: 'amara', passenger: 'Amara', phone: '+2348000000103', day: 'Thursday 14 January', shortDay: 'Thu 14 Jan', time: '15:40', trip: 'BA 075, international', timeNote: 'BA 075, landing time', meetAt: 'Arrivals exit', goingTo: 'Lekki Phase 1', fare: 'NGN 25,000', toAirport: false, confirmed: false },
  { id: 'helen', passenger: 'Helen', phone: '+2348000000104', day: 'Friday 15 January', shortDay: 'Fri 15 Jan', time: '06:30', trip: 'Hotel to the airport', timeNote: 'Hotel to the airport', meetAt: 'Hotel lobby', goingTo: 'Lagos airport', fare: 'NGN 20,000', toAirport: true, confirmed: false },
];

export const sampleStats = { calls: '14', pickups: '9', rating: '4.9', totalPickups: '312', reviews: '286' };

export const sampleReviews = [
  { id: '1', name: 'Tunde', when: 'Last week', stars: 5, text: 'Waiting at arrivals with my name on a sign. Easy to find.' },
  { id: '2', name: 'Grace', when: 'Two weeks ago', stars: 5, text: 'Kept to the fare we agreed, and helped with my bags.' },
  { id: '3', name: 'Ibrahim', when: 'Last month', stars: 4, text: 'Good driver and a clean car. Traffic was heavy.' },
];

/** What a new driver sees: the details are filled in so the flow is quick to click through. */
export const newDriver: DriverState = {
  signedIn: false,
  stage: 'signup',
  phone: '8000000456',
  photoUri: null,
  details: { fullName: 'Daniel Adeyemi', displayName: 'Daniel A.', email: 'daniel@example.com' },
  licence: { front: null, back: null },
  nin: '',
  selfie: null,
  vehicle: { plate: 'ABC-123DE', year: '2016', model: 'Toyota Camry', colour: 'Silver', seats: '4', bags: '3' },
  photos: { views: { front: null, back: null, left: null, right: null, interior: null }, extras: [] },
  docs: {
    vehicleLicence: { status: 'added', file: 'vehicle-licence.pdf', progress: 100 },
    insurance: { status: 'uploading', file: 'insurance.jpg', progress: 60 },
    roadworthiness: { status: 'missing' },
    ownership: { status: 'missing' },
  },
  permits: {},
  airports: ['LOS'],
  nearby: true,
  steps: { details: false, identity: false, vehicle: false, documents: false, work: false },
  review: { licence: 'checking', selfie: 'checking', vehicleLicence: 'checking', insurance: 'checking', roadworthiness: 'checking' },
  available: true,
  pickups: samplePickups,
};

/** What a driver who already has an account sees after logging in. */
export const existingDriver: DriverState = {
  ...newDriver,
  signedIn: true,
  stage: 'verified',
  licence: { front: { uri: null }, back: { uri: null } },
  nin: '00000000000',
  selfie: { uri: null },
  photos: {
    views: { front: { uri: null }, back: { uri: null }, left: { uri: null }, right: { uri: null }, interior: { uri: null } },
    extras: [{ id: 'extra-1', label: 'Boot', uri: null }],
  },
  docs: {
    vehicleLicence: { status: 'added', file: 'vehicle-licence.pdf' },
    insurance: { status: 'added', file: 'insurance.jpg' },
    roadworthiness: { status: 'added', file: 'roadworthiness.pdf' },
    ownership: { status: 'added', file: 'proof-of-ownership.pdf' },
  },
  permits: { LOS: { status: 'added', file: 'faan-permit-los.pdf' } },
  steps: { details: true, identity: true, vehicle: true, documents: true, work: true },
  review: { licence: 'approved', selfie: 'approved', vehicleLicence: 'approved', insurance: 'approved', roadworthiness: 'approved' },
};
