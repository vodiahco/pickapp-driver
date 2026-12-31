/** Driver state and the rules around it. No React in here, so it is easy to test. */
import { airports } from '@/data/sample';
import type {
  Call,
  Channel,
  Doc,
  DocId,
  DriverVehicle,
  Photo,
  PhotoView,
  Relationship,
  Report,
  Service,
  ExtraService,
  UserDevice,
  UserNotification,
  UserPreference,
  UserSubscription,
  Vehicle,
  VehiclePhotos,
} from '@/models';

export type StepId = 'details' | 'identity' | 'vehicle' | 'documents' | 'work';
export const stepOrder: StepId[] = ['details', 'identity', 'vehicle', 'documents', 'work'];

export const docOrder: DocId[] = ['vehicleLicence', 'insurance', 'roadworthiness', 'ownership'];

/** The five photos every vehicle needs. */
export const photoViews: PhotoView[] = ['front', 'back', 'left', 'right', 'interior'];
export type LicenceSide = 'front' | 'back';

export type ReviewId = 'licence' | 'selfie' | 'vehicleLicence' | 'insurance' | 'roadworthiness';
export type ReviewStatus = 'checking' | 'approved' | 'rejected';

export type Details = { fullName: string; displayName: string; email: string };

export type DriverState = {
  signedIn: boolean;
  /** signup: filling in the steps. fix: a document was rejected. */
  stage: 'signup' | 'checking' | 'fix' | 'verified';
  /** Ten digits, without the +234 country code. */
  phone: string;
  photoUri: string | null;
  details: Details;
  licence: Record<LicenceSide, Photo | null>;
  nin: string;
  selfie: Photo | null;
  vehicles: DriverVehicle[];
  /** The vehicle passengers see. */
  currentVehicle: string;
  /** The vehicle the vehicle screens are working on. */
  openVehicle: string;
  /** FAAN permits by airport code. */
  permits: Record<string, Doc>;
  airports: string[];
  nearby: boolean;
  services: Service[];
  /** Where car hire and private driving are offered. */
  city: string;
  steps: Record<StepId, boolean>;
  review: Record<ReviewId, ReviewStatus>;
  available: boolean;
  /** null until the driver has paid. */
  subscription: UserSubscription | null;
  calls: Call[];
  reports: Report[];
  notifications: UserNotification[];
  preferences: UserPreference;
  /** Other phones logged in to this account. */
  otherDevices: UserDevice[];
};

export type Action =
  | { type: 'load'; state: DriverState }
  | { type: 'setPhone'; phone: string }
  | { type: 'signIn' }
  | { type: 'setPhoto'; uri: string }
  | { type: 'setDetails'; details: Partial<Details> }
  | { type: 'addLicence'; side: LicenceSide; uri: string | null }
  | { type: 'setNin'; nin: string }
  | { type: 'addSelfie'; uri: string | null }
  | { type: 'setVehicle'; vehicle: Partial<Vehicle> }
  | { type: 'setRelationship'; relationship: Relationship }
  | { type: 'addVehicle' }
  | { type: 'openVehicle'; id: string }
  | { type: 'useVehicle'; id: string }
  | { type: 'removeVehicle'; id: string }
  | { type: 'submitVehicle' }
  | { type: 'approveVehicle' }
  /** `target` is one of the five views, the id of an extra photo to replace, or 'extra' for a new one. */
  | { type: 'addPhoto'; target: string; uri: string | null }
  /** For the open vehicle, unless another one is named. */
  | { type: 'uploadDoc'; id: DocId; vehicle?: string }
  | { type: 'uploadPermit'; code: string }
  | { type: 'uploadTick' }
  | { type: 'setAirports'; airports: string[] }
  | { type: 'setNearby'; nearby: boolean }
  | { type: 'setService'; service: ExtraService; on: boolean }
  | { type: 'setCity'; city: string }
  /** Sent from the last screen of a step. It only counts if everything in the step is filled in. */
  | { type: 'finishStep'; step: StepId }
  | { type: 'sendForChecking' }
  | { type: 'reviewTick' }
  | { type: 'replaceRejected' }
  | { type: 'setAvailable'; available: boolean }
  | { type: 'setSubscription'; subscription: UserSubscription }
  | { type: 'sendReport'; report: Report }
  | { type: 'readNotification'; id: string }
  | { type: 'readAllNotifications' }
  | { type: 'setNewReviews'; on: boolean }
  | { type: 'setChannel'; channel: Channel; on: boolean }
  | { type: 'removeDevice'; installId: string };

const docFiles: Record<DocId, string> = {
  vehicleLicence: 'vehicle-licence.pdf',
  insurance: 'insurance.jpg',
  roadworthiness: 'roadworthiness.pdf',
  ownership: 'proof-of-ownership.pdf',
};

const tick = (doc: Doc): Doc => {
  if (doc.status !== 'uploading') return doc;
  const progress = Math.min(100, (doc.progress ?? 0) + 20);
  return progress === 100 ? { ...doc, status: 'added', progress } : { ...doc, progress };
};

const mapValues = <K extends string, V>(record: Record<K, V>, fn: (value: V) => V) =>
  Object.fromEntries(Object.entries<V>(record).map(([key, value]) => [key, fn(value)])) as Record<K, V>;

/** The sample review approves in this order, then turns down the insurance photo. */
const reviewOrder: ReviewId[] = ['licence', 'selfie', 'vehicleLicence', 'roadworthiness', 'insurance'];

export function reducer(state: DriverState, action: Action): DriverState {
  switch (action.type) {
    case 'load':
      return action.state;
    case 'setPhone':
      return { ...state, phone: action.phone };
    case 'signIn':
      return { ...state, signedIn: true };
    case 'setPhoto':
      return { ...state, photoUri: action.uri };
    case 'setDetails':
      return { ...state, details: { ...state.details, ...action.details } };
    case 'addLicence':
      return { ...state, licence: { ...state.licence, [action.side]: { uri: action.uri } } };
    case 'setNin':
      return { ...state, nin: action.nin };
    case 'addSelfie':
      return { ...state, selfie: { uri: action.uri } };
    case 'setVehicle':
      return changeVehicle(state, state.openVehicle, (v) => ({ ...v, vehicle: { ...v.vehicle, ...action.vehicle } }));
    case 'setRelationship':
      return changeVehicle(state, state.openVehicle, (v) => ({ ...v, relationship: action.relationship }));
    case 'addVehicle': {
      const id = `vehicle-${Math.max(0, ...state.vehicles.map((v) => Number(v.id.split('-')[1]))) + 1}`;
      return { ...state, vehicles: [...state.vehicles, { ...emptyVehicle, id }], openVehicle: id };
    }
    case 'openVehicle':
      return state.vehicles.some((v) => v.id === action.id) ? { ...state, openVehicle: action.id } : state;
    case 'useVehicle':
      return state.vehicles.some((v) => v.id === action.id && v.status === 'approved') ? { ...state, currentVehicle: action.id } : state;
    case 'removeVehicle':
      if (action.id === state.currentVehicle) return state;
      return { ...state, vehicles: state.vehicles.filter((v) => v.id !== action.id), openVehicle: state.currentVehicle };
    case 'submitVehicle':
      return changeVehicle(state, state.openVehicle, (v) => (v.status === 'adding' && vehicleComplete(v) ? { ...v, status: 'checking' } : v));
    case 'approveVehicle': {
      const waiting = state.vehicles.find((v) => v.status === 'checking');
      if (state.stage !== 'verified' || !waiting) return state;
      const note: UserNotification = {
        id: `approved-${waiting.id}`,
        type: 'documentApproved',
        title: `Your ${waiting.vehicle.model} is approved`,
        body: 'Choose it in Vehicles when you want to drive it.',
        when: 'Just now',
        read: false,
      };
      return {
        ...changeVehicle(state, waiting.id, (v) => ({ ...v, status: 'approved' })),
        notifications: [note, ...state.notifications],
      };
    }
    case 'addPhoto':
      return changeVehicle(state, state.openVehicle, (v) => ({ ...v, photos: addPhoto(v.photos, action.target, action.uri) }));
    case 'uploadDoc':
      return changeVehicle(state, action.vehicle ?? state.openVehicle, (v) => ({
        ...v,
        docs: {
          ...v.docs,
          [action.id]: { status: 'uploading', progress: 0, file: docFiles[action.id], checking: v.status === 'approved' },
        },
      }));
    case 'uploadPermit':
      return {
        ...state,
        permits: {
          ...state.permits,
          [action.code]: {
            status: 'uploading',
            progress: 0,
            file: `faan-permit-${action.code.toLowerCase()}.pdf`,
            checking: state.stage === 'verified',
          },
        },
      };
    case 'uploadTick':
      return {
        ...state,
        vehicles: state.vehicles.map((v) => ({ ...v, docs: mapValues(v.docs, tick) })),
        permits: mapValues(state.permits, tick),
      };
    case 'setAirports':
      return { ...state, airports: action.airports };
    case 'setNearby':
      return { ...state, nearby: action.nearby };
    case 'setService':
      return {
        ...state,
        services: [...state.services.filter((s) => s !== action.service), ...(action.on ? [action.service] : [])],
      };
    case 'setCity':
      return { ...state, city: action.city };
    case 'finishStep':
      return { ...state, steps: { ...state.steps, [action.step]: stepComplete(state, action.step) } };
    case 'sendForChecking':
      if (!allStepsDone(state)) return state;
      return { ...state, stage: 'checking', review: mapValues(state.review, () => 'checking') };
    case 'reviewTick': {
      if (state.stage !== 'checking') return state;
      const next = reviewOrder.find((id) => state.review[id] === 'checking');
      if (next === 'insurance') return { ...state, stage: 'fix', review: { ...state.review, insurance: 'rejected' } };
      return next ? { ...state, review: { ...state.review, [next]: 'approved' } } : state;
    }
    case 'replaceRejected':
      if (state.stage !== 'fix') return state;
      return {
        ...changeVehicle(state, state.currentVehicle, (v) => ({ ...v, status: 'approved' })),
        stage: 'verified',
        review: mapValues(state.review, () => 'approved'),
      };
    case 'setAvailable':
      return { ...state, available: action.available && isListable(state) };
    case 'setSubscription': {
      const note: UserNotification = {
        id: 'subscription-active',
        type: 'subscriptionActive',
        title: 'Your subscription is active',
        body: 'Go available when you’re ready for calls.',
        when: 'Just now',
        read: false,
      };
      return { ...state, subscription: action.subscription, notifications: [note, ...state.notifications] };
    }
    case 'sendReport':
      return { ...state, reports: [...state.reports, action.report] };
    case 'readNotification':
      return { ...state, notifications: state.notifications.map((n) => (n.id === action.id ? { ...n, read: true } : n)) };
    case 'readAllNotifications':
      return { ...state, notifications: state.notifications.map((n) => ({ ...n, read: true })) };
    case 'setNewReviews':
      return { ...state, preferences: { ...state.preferences, notifications: { newReviews: action.on } } };
    case 'setChannel':
      return {
        ...state,
        preferences: { ...state.preferences, channels: { ...state.preferences.channels, [action.channel]: action.on } },
      };
    case 'removeDevice':
      return { ...state, otherDevices: state.otherDevices.filter((d) => d.installId !== action.installId) };
  }
}

const emptyVehicle: Omit<DriverVehicle, 'id'> = {
  status: 'adding',
  relationship: null,
  vehicle: { plate: '', year: '', model: '', colour: '', seats: '4', bags: '3' },
  photos: { views: { front: null, back: null, left: null, right: null, interior: null }, extras: [] },
  docs: {
    vehicleLicence: { status: 'missing' },
    insurance: { status: 'missing' },
    roadworthiness: { status: 'missing' },
    ownership: { status: 'missing' },
  },
};

const changeVehicle = (state: DriverState, id: string, change: (vehicle: DriverVehicle) => DriverVehicle): DriverState => ({
  ...state,
  vehicles: state.vehicles.map((v) => (v.id === id ? change(v) : v)),
});

const findVehicle = ({ vehicles }: Pick<DriverState, 'vehicles'>, id: string) => vehicles.find((v) => v.id === id) ?? vehicles[0];

/** The vehicle passengers see. */
export const currentVehicle = (state: Pick<DriverState, 'vehicles' | 'currentVehicle'>) => findVehicle(state, state.currentVehicle);

/** The vehicle being filled in or changed. */
export const openVehicle = (state: Pick<DriverState, 'vehicles' | 'openVehicle'>) => findVehicle(state, state.openVehicle);

const carComplete = ({ vehicle, photos, relationship }: DriverVehicle) =>
  isPlate(vehicle.plate) && isYear(vehicle.year) && !!vehicle.model && !!vehicle.colour && !!relationship && photosComplete(photos);

const docsComplete = ({ docs }: DriverVehicle) => Object.values(docs).every((doc) => doc.status === 'added');

export const vehicleComplete = (v: DriverVehicle) => carComplete(v) && docsComplete(v);

export const hasLivePlan = ({ subscription }: Pick<DriverState, 'subscription'>) =>
  !!subscription && ['trialing', 'active', 'pastDue'].includes(subscription.status);

/** The line about the subscription on the account screen. */
export function planSummary(state: Pick<DriverState, 'subscription'>) {
  if (!hasLivePlan(state)) return 'Not active, so you’re not listed';
  if (state.subscription?.cancelAtPeriodEnd) return 'Ending soon';
  if (state.subscription?.status === 'pastDue') return 'Payment didn’t go through';
  return state.subscription?.status === 'trialing' ? 'Free trial' : 'Active';
}

/** Whether passengers could find this driver once they go available. */
export const isListable = (state: DriverState) =>
  state.stage === 'verified' && currentVehicle(state).status === 'approved' && hasLivePlan(state);

/** The location is only used while passengers can find this driver nearby. */
export const sharesLocation = (state: DriverState) => state.signedIn && state.available && state.nearby && isListable(state);

export const unreadCount = ({ notifications }: Pick<DriverState, 'notifications'>) => notifications.filter((n) => !n.read).length;

/** "Lagos airport", or "Near you, Ikeja". */
export const callPlace = ({ airport, area }: Call) => (airport ? `${airport} airport` : `Near you, ${area}`);

const isView = (target: string): target is PhotoView => (photoViews as string[]).includes(target);

function addPhoto({ views, extras }: VehiclePhotos, target: string, uri: string | null): VehiclePhotos {
  if (isView(target)) return { views: { ...views, [target]: { uri } }, extras };
  if (extras.some(({ id }) => id === target)) {
    return { views, extras: extras.map((extra) => (extra.id === target ? { ...extra, uri } : extra)) };
  }
  // The sample extra photo is of the boot.
  const label = uri ? `Extra photo ${extras.length + 1}` : 'Boot';
  return { views, extras: [...extras, { id: `extra-${extras.length + 1}`, label, uri }] };
}

export const missingViews = ({ views }: VehiclePhotos) => photoViews.filter((view) => !views[view]);

export const photosComplete = (photos: VehiclePhotos) => missingViews(photos).length === 0;

export const photoCount = (photos: VehiclePhotos) =>
  photoViews.length - missingViews(photos).length + photos.extras.length;

export const isUploading = (state: DriverState) =>
  [...state.vehicles.flatMap((v) => Object.values(v.docs)), ...Object.values(state.permits)].some((doc) => doc.status === 'uploading');

/** Without a permit a driver can only be found nearby, so one of the two is needed. */
export const canBeFound = ({ airports: chosen, permits, nearby }: Pick<DriverState, 'airports' | 'permits' | 'nearby'>) =>
  nearby || chosen.some((code) => permits[code]?.status === 'added');

/** Passengers look for the extras by city, so they need one. */
export const servicesComplete = ({ services, city }: Pick<DriverState, 'services' | 'city'>) =>
  services.every((service) => service === 'rides') || !!city;

export function stepComplete(state: DriverState, step: StepId): boolean {
  switch (step) {
    case 'details':
      return !!state.details.fullName && !!state.details.displayName;
    case 'identity':
      return !!state.licence.front && !!state.licence.back && isNin(state.nin) && !!state.selfie;
    case 'vehicle':
      return carComplete(openVehicle(state));
    case 'documents':
      return docsComplete(openVehicle(state));
    case 'work':
      return canBeFound(state) && servicesComplete(state);
  }
}

/** Checked again each time, because a driver can go back and change something in a finished step. */
export const stepDone = (state: DriverState, id: StepId) => state.steps[id] && stepComplete(state, id);

export const allStepsDone = (state: DriverState) => stepOrder.every((id) => stepDone(state, id));

/** The next unfinished step after `current`, going back to the start if later ones are done. */
export function nextStep(state: DriverState, current?: StepId): StepId | undefined {
  const start = current ? stepOrder.indexOf(current) + 1 : 0;
  return [...stepOrder.slice(start), ...stepOrder.slice(0, start)].find((id) => id !== current && !stepDone(state, id));
}

/** Airports where the driver is listed. An airport only counts once its FAAN permit is approved. */
export const listedAirports = (state: Pick<DriverState, 'airports' | 'permits'>) =>
  airports.filter(({ code }) => {
    const permit = state.permits[code];
    return state.airports.includes(code) && permit?.status === 'added' && !permit.checking;
  });

/** "Lagos airport and nearby", "Lagos airport", or "Nearby only". */
export function workSummary(state: Pick<DriverState, 'airports' | 'permits' | 'nearby'>) {
  const names = listedAirports(state).map((a) => a.short);
  if (!names.length) return state.nearby ? 'Nearby only' : 'Not listed anywhere yet';
  const last = names.pop();
  const places = names.length ? `${names.join(', ')} and ${last} airports` : `${last} airport`;
  if (!state.nearby) return places;
  return names.length ? `${places}, and nearby` : `${places} and nearby`;
}

export const digits = (text: string) => text.replace(/\D/g, '');

/** NINs have 11 digits. */
export const isNin = (nin: string) => /^\d{11}$/.test(nin);

/** Nigerian mobile numbers have ten digits after +234 and start with 7, 8 or 9. */
export const isPhone = (phone: string) => /^[789]\d{9}$/.test(phone);

export const formatPhone = (phone: string) =>
  [phone.slice(0, 3), phone.slice(3, 6), phone.slice(6)].filter(Boolean).join(' ');

/** Current Nigerian plates look like ABC-123DE. */
export const isPlate = (plate: string) => /^[A-Z]{3}-\d{3}[A-Z]{2}$/.test(plate);

export function formatPlate(text: string) {
  const plain = text.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  return plain.length > 3 ? `${plain.slice(0, 3)}-${plain.slice(3)}` : plain;
}

export const isYear = (year: string, now = new Date()) =>
  /^\d{4}$/.test(year) && Number(year) >= 1980 && Number(year) <= now.getFullYear() + 1;

export const isEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const firstName = (state: Pick<DriverState, 'details'>) => state.details.fullName.trim().split(/\s+/)[0];

/** Whether the driver has already sent a report about this call or review. */
export const isReported = ({ reports }: Pick<DriverState, 'reports'>, about: Report['about'], id: string) =>
  reports.some((report) => report.about === about && (report.about === 'passenger' ? report.call : report.review) === id);
