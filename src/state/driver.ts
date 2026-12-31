/** Driver state and the rules around it. No React in here, so it is easy to test. */
import { services as serviceNames } from '@/data/labels';
import type {
  Airport,
  Call,
  Channel,
  Check,
  City,
  Doc,
  DocId,
  DriverVehicle,
  Photo,
  PhotoView,
  PickedFile,
  Relationship,
  Report,
  Review,
  Service,
  Stats,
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


export type Details = { fullName: string; displayName: string; email: string };

export type DriverState = {
  signedIn: boolean;
  /** signup: filling in the steps. fix: something was turned down or has expired. suspended: stopped by our team. */
  stage: 'signup' | 'checking' | 'fix' | 'verified' | 'suspended';
  /** Ten digits, without the +234 country code. */
  phone: string;
  photoUri: string | null;
  details: Details;
  licence: Record<LicenceSide, Photo | null>;
  /** An ISO date, once our team has approved the licence. */
  licenceExpiresOn: string | null;
  nin: string;
  /** The end of a NIN that is already saved. The backend never sends back the rest. */
  ninLast4: string | null;
  selfie: Photo | null;
  vehicles: DriverVehicle[];
  /** The vehicle passengers see. */
  currentVehicle: string;
  /** The vehicle the vehicle screens are working on. */
  openVehicle: string;
  /** FAAN permits by airport code. */
  permits: Record<string, Doc>;
  airports: string[];
  /** Every airport a driver can choose from. */
  airportList: Airport[];
  nearby: boolean;
  services: Service[];
  /** Where car hire and private driving are offered. */
  city: City | null;
  steps: Record<StepId, boolean>;
  checks: Check[];
  available: boolean;
  /** null until the driver has paid. */
  subscription: UserSubscription | null;
  /** False while PickApp is free for drivers. Nothing about payments is shown then. */
  subscriptionRequired: boolean;
  stats: Stats;
  reviews: Review[];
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
  /** Turns the draft into a real vehicle. `id` is the one the backend gave it. */
  | { type: 'saveVehicle'; id?: string }
  /** Swaps the open vehicle for a draft with the same details, for a wrong plate or a car we turned down. */
  | { type: 'restartVehicle' }
  | { type: 'submitVehicle' }
  | { type: 'approveVehicle' }
  /** `target` is one of the five views, the id of an extra photo to replace, or 'extra' for a new one. */
  | { type: 'addPhoto'; target: string; uri: string | null }
  /** For the open vehicle. `file` is left out for the sample version's pretend files. */
  | { type: 'uploadDoc'; id: DocId; file?: PickedFile }
  | { type: 'uploadPermit'; code: string; file?: PickedFile }
  | { type: 'uploadTick' }
  | { type: 'setAirports'; airports: string[] }
  | { type: 'setNearby'; nearby: boolean }
  | { type: 'setService'; service: ExtraService; on: boolean }
  | { type: 'setCity'; city: City }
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

/** The sample roadworthiness certificate runs out in three weeks, so the reminder can be seen. */
const SOON = 21 * 24 * 60 * 60 * 1000;

/** A real upload doesn't say how far along it is. */
const progressOf = (file: PickedFile | undefined, sample: string) => (file ? { file: file.name } : { file: sample, progress: 0 });

const tick = (doc: Doc): Doc => {
  if (doc.status !== 'uploading') return doc;
  const progress = Math.min(100, (doc.progress ?? 0) + 20);
  return progress === 100 ? { ...doc, status: 'added', progress } : { ...doc, progress };
};

const mapValues = <K extends string, V>(record: Record<K, V>, fn: (value: V) => V) =>
  Object.fromEntries(Object.entries<V>(record).map(([key, value]) => [key, fn(value)])) as Record<K, V>;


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
      const started = state.vehicles.some((v) => v.id === DRAFT);
      return { ...state, vehicles: started ? state.vehicles : [...state.vehicles, emptyVehicle], openVehicle: DRAFT };
    }
    case 'saveVehicle': {
      const numbers = state.vehicles.map((v) => Number(v.id.split('-')[1]) || 0);
      const id = action.id ?? `vehicle-${Math.max(0, ...numbers) + 1}`;
      return {
        ...changeVehicle(state, DRAFT, (v) => ({ ...v, id })),
        openVehicle: id,
        currentVehicle: state.currentVehicle === DRAFT ? id : state.currentVehicle,
      };
    }
    case 'restartVehicle': {
      const { id, vehicle, relationship } = openVehicle(state);
      return {
        ...state,
        vehicles: [...state.vehicles.filter((v) => v.id !== id && v.id !== DRAFT), { ...emptyVehicle, vehicle, relationship }],
        openVehicle: DRAFT,
        currentVehicle: state.currentVehicle === id ? DRAFT : state.currentVehicle,
      };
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
      return changeVehicle(state, state.openVehicle, (v) => ({
        ...v,
        docs: {
          ...v.docs,
          [action.id]: { status: 'uploading', ...progressOf(action.file, docFiles[action.id]), checking: v.status === 'approved' },
        },
      }));
    case 'uploadPermit':
      return {
        ...state,
        permits: {
          ...state.permits,
          [action.code]: {
            status: 'uploading',
            ...progressOf(action.file, `faan-permit-${action.code.toLowerCase()}.pdf`),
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
      return { ...state, stage: 'checking', checks: sampleChecks('checking') };
    case 'reviewTick': {
      // The sample check approves everything except the insurance photo, which it leaves until last.
      if (state.stage !== 'checking') return state;
      const waiting = state.checks.filter((check) => check.status === 'checking');
      const next = waiting.find(({ id }) => id !== 'insurance') ?? waiting[0];
      if (!next) return state;
      const done: Check = next.id === 'insurance' ? { ...next, status: 'rejected', reason: 'Expiry date is cut off' } : { ...next, status: 'approved' };
      return {
        ...state,
        stage: done.status === 'rejected' ? 'fix' : state.stage,
        checks: state.checks.map((check) => (check === next ? done : check)),
      };
    }
    case 'replaceRejected':
      if (state.stage !== 'fix') return state;
      return {
        ...changeVehicle(state, state.currentVehicle, (v) => ({
          ...v,
          status: 'approved',
          docs: { ...v.docs, roadworthiness: { ...v.docs.roadworthiness, expiresOn: new Date(Date.now() + SOON).toISOString() } },
        })),
        stage: 'verified',
        checks: sampleChecks('approved'),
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

/** The id of a vehicle that is only on this phone so far. */
export const DRAFT = 'draft';

export const emptyVehicle: DriverVehicle = {
  id: DRAFT,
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
  canEdit: true,
};

/** Before anyone logs in, and the starting point for a driver from the backend. */
export const emptyDriver: DriverState = {
  signedIn: false,
  stage: 'signup',
  phone: '',
  photoUri: null,
  details: { fullName: '', displayName: '', email: '' },
  licence: { front: null, back: null },
  licenceExpiresOn: null,
  nin: '',
  ninLast4: null,
  selfie: null,
  vehicles: [emptyVehicle],
  currentVehicle: DRAFT,
  openVehicle: DRAFT,
  permits: {},
  airports: [],
  airportList: [],
  nearby: true,
  services: ['rides'],
  city: null,
  steps: { details: false, identity: false, vehicle: false, documents: false, work: false },
  checks: [],
  available: false,
  subscription: null,
  subscriptionRequired: false,
  stats: { calls: 0, rating: 0, reviews: 0 },
  reviews: [],
  calls: [],
  reports: [],
  notifications: [],
  preferences: { notifications: { newReviews: true }, channels: { push: true, whatsapp: true, email: true } },
  otherDevices: [],
};

const sampleChecks = (status: Check['status']): Check[] =>
  (['licenceFront', 'licenceBack', 'selfie', ...docOrder] as const).map((id) => ({ id, status }));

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

export const hasLivePlan = ({ subscription, subscriptionRequired }: Pick<DriverState, 'subscription' | 'subscriptionRequired'>) =>
  !subscriptionRequired || (!!subscription && ['trialing', 'active', 'pastDue'].includes(subscription.status));

/** The line about the subscription on the account screen. */
export function planSummary(state: Pick<DriverState, 'subscription' | 'subscriptionRequired'>) {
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

/** "Lagos airport", "Near you, Ikeja" or "Car hire". */
export function callPlace({ airport, area, service }: Call) {
  if (service !== 'rides') return [serviceNames[service].title, area].filter(Boolean).join(', ');
  if (airport) return `${airport} airport`;
  return area ? `Near you, ${area}` : 'Near you';
}
/** "4.9 rating, 286 reviews". */
export function ratingText({ rating, reviews }: Stats) {
  if (!reviews) return 'No reviews yet';
  return `${rating.toFixed(1)} rating, ${reviews} ${reviews === 1 ? 'review' : 'reviews'}`;
}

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
      return !!state.licence.front && !!state.licence.back && (isNin(state.nin) || !!state.ninLast4) && !!state.selfie;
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
export const listedAirports = (state: Pick<DriverState, 'airports' | 'airportList' | 'permits'>) =>
  state.airportList.filter(({ code }) => {
    const permit = state.permits[code];
    return state.airports.includes(code) && permit?.status === 'added' && !permit.checking;
  });

/** "Lagos airport and nearby", "Lagos airport", or "Nearby only". */
export function workSummary(state: Pick<DriverState, 'airports' | 'airportList' | 'permits' | 'nearby'>) {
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
