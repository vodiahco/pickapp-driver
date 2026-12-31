import type { Airport, Call, City, Review, Stats, UserSubscription } from '@/models';
import { DRAFT, emptyDriver, emptyVehicle, type DriverState } from '@/state/driver';

/**
 * Everything in this file is made-up content from the Figma designs.
 * It is only used when the app isn't connected to the backend. See the README.
 */

/** TODO: replace with the real PickApp support number before release. */
export const SUPPORT_NUMBER = '+2348000000000';

export const airports: Airport[] = [
  { code: 'LOS', name: 'Murtala Muhammed, Lagos', short: 'Lagos', note: '12 km from you' },
  { code: 'ABV', name: 'Nnamdi Azikiwe, Abuja', short: 'Abuja', note: 'Another city' },
  { code: 'PHC', name: 'Port Harcourt', short: 'Port Harcourt', note: 'Another city' },
];

export const sampleCalls: Call[] = [
  { id: 'amara', passenger: 'Amara', day: 'Today', time: '14:10', airport: 'Lagos', area: null, service: 'rides' },
  { id: 'marcus', passenger: 'Marcus', day: 'Today', time: '11:25', airport: null, area: 'Ikeja', service: 'rides' },
  { id: 'ngozi', passenger: 'Ngozi', day: 'Yesterday', time: '18:20', airport: 'Lagos', area: null, service: 'rides' },
  { id: 'helen', passenger: 'Helen', day: 'Yesterday', time: '09:05', airport: null, area: 'Ikeja', service: 'rides' },
];

export const sampleStats: Stats = { calls: 14, rating: 4.9, reviews: 286 };

export const sampleReviews: Review[] = [
  { id: '1', name: 'Amara', when: '14 Dec', stars: 5, text: 'On time and helped with my bags.' },
  { id: '2', name: 'Marcus', when: '2 Dec', stars: 5, text: 'Clean car, and kept to the fare we agreed.' },
  { id: '3', name: 'Chidi', when: '21 Nov', stars: 1, text: 'Useless man, I will find you.' },
];

/** What a driver has once the monthly payment goes through. */
export const sampleSubscription: UserSubscription = {
  plan: 'Monthly',
  status: 'active',
  currentPeriodEnd: '30 Jan 2027',
  cancelAtPeriodEnd: false,
};

export const cities: City[] = [
  { id: 'lagos', name: 'Lagos', state: 'Lagos State' },
  { id: 'abuja', name: 'Abuja', state: 'Federal Capital Territory' },
  { id: 'port-harcourt', name: 'Port Harcourt', state: 'Rivers State' },
  { id: 'ibadan', name: 'Ibadan', state: 'Oyo State' },
  { id: 'kano', name: 'Kano', state: 'Kano State' },
  { id: 'enugu', name: 'Enugu', state: 'Enugu State' },
];

const inDays = (days: number) => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

/** What a new driver sees: the details are filled in so the flow is quick to click through. */
export const newDriver: DriverState = {
  ...emptyDriver,
  phone: '8000000456',
  details: { fullName: 'Daniel Adeyemi', displayName: 'Daniel A.', email: 'daniel@example.com' },
  vehicles: [
    {
      ...emptyVehicle,
      relationship: 'owner',
      vehicle: { plate: 'ABC-123DE', year: '2016', model: 'Toyota Camry', colour: 'Silver', seats: '4', bags: '3' },
      docs: {
        vehicleLicence: { status: 'added', file: 'vehicle-licence.pdf', progress: 100 },
        insurance: { status: 'uploading', file: 'insurance.jpg', progress: 60 },
        roadworthiness: { status: 'missing' },
        ownership: { status: 'missing' },
      },
    },
  ],
  currentVehicle: DRAFT,
  openVehicle: DRAFT,
  airports: ['LOS'],
  airportList: airports,
  subscriptionRequired: true,
  stats: sampleStats,
  reviews: sampleReviews,
  calls: sampleCalls,
  notifications: [
    { id: 'expiring', type: 'documentExpiring', title: 'Your roadworthiness certificate expires soon', body: 'It has 21 days left. Upload the new one to stay listed.', when: 'Today', read: false },
    { id: 'review', type: 'newReview', title: 'Amara left you a review', body: '5 stars. “On time and helped with my bags.”', when: '14 Dec', read: false },
    { id: 'review-2', type: 'newReview', title: 'Marcus left you a review', body: '5 stars. “Clean car, and kept to the fare we agreed.”', when: '2 Dec', read: true },
  ],
  otherDevices: [{ installId: 'sample-phone', name: 'Samsung Galaxy A15', lastSeen: 'Last used on 28 Dec' }],
};

/** What a driver who already has an account sees after logging in. */
export const existingDriver: DriverState = {
  ...newDriver,
  signedIn: true,
  stage: 'verified',
  licence: { front: { uri: null }, back: { uri: null } },
  licenceExpiresOn: '2031-08-12',
  nin: '00000000000',
  selfie: { uri: null },
  vehicles: [
    {
      ...newDriver.vehicles[0],
      id: 'vehicle-1',
      status: 'approved',
      photos: {
        views: { front: { uri: null }, back: { uri: null }, left: { uri: null }, right: { uri: null }, interior: { uri: null } },
        extras: [{ id: 'extra-1', label: 'Boot', uri: null }],
      },
      docs: {
        vehicleLicence: { status: 'added', file: 'vehicle-licence.pdf', expiresOn: '2027-05-04' },
        insurance: { status: 'added', file: 'insurance.jpg', expiresOn: '2027-09-30' },
        roadworthiness: { status: 'added', file: 'roadworthiness.pdf', expiresOn: inDays(21) },
        ownership: { status: 'added', file: 'proof-of-ownership.pdf' },
      },
    },
  ],
  currentVehicle: 'vehicle-1',
  openVehicle: 'vehicle-1',
  available: true,
  subscription: sampleSubscription,
  permits: { LOS: { status: 'added', file: 'faan-permit-los.pdf', expiresOn: '2027-06-30' } },
  steps: { details: true, identity: true, vehicle: true, documents: true, work: true },
};
