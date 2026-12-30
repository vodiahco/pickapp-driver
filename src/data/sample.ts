import type { Call, Review, SubscriptionPlan } from '@/models';
import type { DriverState } from '@/state/driver';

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

export const sampleCalls: Call[] = [
  { id: 'amara', passenger: 'Amara', day: 'Today', time: '14:10', airport: 'Lagos', area: null },
  { id: 'marcus', passenger: 'Marcus', day: 'Today', time: '11:25', airport: null, area: 'Ikeja' },
  { id: 'ngozi', passenger: 'Ngozi', day: 'Yesterday', time: '18:20', airport: 'Lagos', area: null },
  { id: 'helen', passenger: 'Helen', day: 'Yesterday', time: '09:05', airport: null, area: 'Ikeja' },
];

export const sampleStats = { calls: '14', rating: '4.9', reviews: '286' };

export const sampleReviews: Review[] = [
  { id: '1', name: 'Amara', when: '14 Dec', stars: 5, text: 'On time and helped with my bags.' },
  { id: '2', name: 'Marcus', when: '2 Dec', stars: 5, text: 'Clean car, and kept to the fare we agreed.' },
  { id: '3', name: 'Chidi', when: '21 Nov', stars: 1, text: 'Useless man, I will find you.' },
];

/** TODO: set the price and the length of the free trial once they are decided. */
export const plans: SubscriptionPlan[] = [
  {
    code: 'driver-monthly',
    name: 'Monthly plan',
    interval: 'month',
    priceNaira: null,
    trialDays: null,
    features: ['Listed at the airports you have a permit for', 'Shown to people nearby', 'Passengers call you directly on WhatsApp'],
  },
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
  vehicles: [
    {
      id: 'vehicle-1',
      status: 'adding',
      relationship: 'owner',
      vehicle: { plate: 'ABC-123DE', year: '2016', model: 'Toyota Camry', colour: 'Silver', seats: '4', bags: '3' },
      photos: { views: { front: null, back: null, left: null, right: null, interior: null }, extras: [] },
      docs: {
        vehicleLicence: { status: 'added', file: 'vehicle-licence.pdf', progress: 100 },
        insurance: { status: 'uploading', file: 'insurance.jpg', progress: 60 },
        roadworthiness: { status: 'missing' },
        ownership: { status: 'missing' },
      },
    },
  ],
  currentVehicle: 'vehicle-1',
  openVehicle: 'vehicle-1',
  permits: {},
  airports: ['LOS'],
  nearby: true,
  services: { carHire: false, privateDriver: false },
  steps: { details: false, identity: false, vehicle: false, documents: false, work: false },
  review: { licence: 'checking', selfie: 'checking', vehicleLicence: 'checking', insurance: 'checking', roadworthiness: 'checking' },
  available: false,
  subscription: null,
  calls: sampleCalls,
  reports: [],
  notifications: [
    { id: 'expiring', type: 'documentExpiring', title: 'Your roadworthiness certificate expires soon', body: 'It has 21 days left. Upload the new one to stay listed.', when: 'Today', read: false },
    { id: 'review', type: 'newReview', title: 'Amara left you a review', body: '5 stars. “On time and helped with my bags.”', when: '14 Dec', read: false },
    { id: 'review-2', type: 'newReview', title: 'Marcus left you a review', body: '5 stars. “Clean car, and kept to the fare we agreed.”', when: '2 Dec', read: true },
  ],
  preferences: { notifications: { newReviews: true }, channels: { push: true, whatsapp: true, email: true } },
  otherDevices: [{ installId: 'sample-phone', name: 'Samsung Galaxy A15', lastSeen: 'Last used on 28 Dec' }],
};

/** What a driver who already has an account sees after logging in. */
export const existingDriver: DriverState = {
  ...newDriver,
  signedIn: true,
  stage: 'verified',
  licence: { front: { uri: null }, back: { uri: null } },
  nin: '00000000000',
  selfie: { uri: null },
  vehicles: [
    {
      ...newDriver.vehicles[0],
      status: 'approved',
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
    },
  ],
  available: true,
  subscription: { plan: 'driver-monthly', status: 'trialing', currentPeriodEnd: null, cancelAtPeriodEnd: false },
  permits: { LOS: { status: 'added', file: 'faan-permit-los.pdf' } },
  steps: { details: true, identity: true, vehicle: true, documents: true, work: true },
  review: { licence: 'approved', selfie: 'approved', vehicleLicence: 'approved', insurance: 'approved', roadworthiness: 'approved' },
};
