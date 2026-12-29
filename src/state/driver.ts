/** Driver state and the rules around it. No React in here, so it is easy to test. */
import { airports } from '@/data/sample';

export type StepId = 'details' | 'identity' | 'vehicle' | 'documents' | 'work';
export const stepOrder: StepId[] = ['details', 'identity', 'vehicle', 'documents', 'work'];

export type DocId = 'vehicleLicence' | 'insurance' | 'roadworthiness' | 'ownership';
export const docOrder: DocId[] = ['vehicleLicence', 'insurance', 'roadworthiness', 'ownership'];
export type Doc = {
  status: 'missing' | 'uploading' | 'added';
  file?: string;
  progress?: number;
  /** Set when a verified driver replaces a document and it has to be checked again. */
  checking?: boolean;
};

export type PhotoView = 'front' | 'back' | 'left' | 'right' | 'interior';
/** The five photos every driver has to add. */
export const photoViews: PhotoView[] = ['front', 'back', 'left', 'right', 'interior'];

/** `uri` is null for the sample pictures that come with the app. */
export type Photo = { uri: string | null };
export type ExtraPhoto = Photo & { id: string; label: string };
export type LicenceSide = 'front' | 'back';
export type VehiclePhotos = { views: Record<PhotoView, Photo | null>; extras: ExtraPhoto[] };

export type ReviewId = 'licence' | 'selfie' | 'vehicleLicence' | 'insurance' | 'roadworthiness';
export type ReviewStatus = 'checking' | 'approved' | 'rejected';

export type Pickup = {
  id: string;
  passenger: string;
  phone: string;
  day: string;
  shortDay: string;
  time: string;
  trip: string;
  timeNote: string;
  meetAt: string;
  goingTo: string;
  fare: string;
  toAirport: boolean;
  confirmed: boolean;
};

export type Details = { fullName: string; displayName: string; email: string };
export type Vehicle = { plate: string; year: string; model: string; colour: string; seats: string; bags: string };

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
  vehicle: Vehicle;
  photos: VehiclePhotos;
  docs: Record<DocId, Doc>;
  /** FAAN permits by airport code. */
  permits: Record<string, Doc>;
  airports: string[];
  nearby: boolean;
  steps: Record<StepId, boolean>;
  review: Record<ReviewId, ReviewStatus>;
  available: boolean;
  pickups: Pickup[];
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
  /** `target` is one of the five views, the id of an extra photo to replace, or 'extra' for a new one. */
  | { type: 'addPhoto'; target: string; uri: string | null }
  | { type: 'uploadDoc'; id: DocId }
  | { type: 'uploadPermit'; code: string }
  | { type: 'uploadTick' }
  | { type: 'setAirports'; airports: string[] }
  | { type: 'setNearby'; nearby: boolean }
  /** Sent from the last screen of a step. It only counts if everything in the step is filled in. */
  | { type: 'finishStep'; step: StepId }
  | { type: 'sendForChecking' }
  | { type: 'reviewTick' }
  | { type: 'replaceRejected' }
  | { type: 'setAvailable'; available: boolean }
  | { type: 'confirmPickup'; id: string };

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
      return { ...state, vehicle: { ...state.vehicle, ...action.vehicle } };
    case 'addPhoto':
      return { ...state, photos: addPhoto(state.photos, action.target, action.uri) };
    case 'uploadDoc':
      return {
        ...state,
        docs: {
          ...state.docs,
          [action.id]: { status: 'uploading', progress: 0, file: docFiles[action.id], checking: state.stage === 'verified' },
        },
      };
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
      return { ...state, docs: mapValues(state.docs, tick), permits: mapValues(state.permits, tick) };
    case 'setAirports':
      return { ...state, airports: action.airports };
    case 'setNearby':
      return { ...state, nearby: action.nearby };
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
      return { ...state, stage: 'verified', available: true, review: mapValues(state.review, () => 'approved') };
    case 'setAvailable':
      return { ...state, available: action.available };
    case 'confirmPickup':
      return { ...state, pickups: state.pickups.map((p) => (p.id === action.id ? { ...p, confirmed: true } : p)) };
  }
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
  [...Object.values(state.docs), ...Object.values(state.permits)].some((doc) => doc.status === 'uploading');

/** Without a permit a driver can only be found nearby, so one of the two is needed. */
export const canBeFound = ({ airports: chosen, permits, nearby }: Pick<DriverState, 'airports' | 'permits' | 'nearby'>) =>
  nearby || chosen.some((code) => permits[code]?.status === 'added');

export function stepComplete(state: DriverState, step: StepId): boolean {
  switch (step) {
    case 'details':
      return !!state.details.fullName && !!state.details.displayName;
    case 'identity':
      return !!state.licence.front && !!state.licence.back && isNin(state.nin) && !!state.selfie;
    case 'vehicle':
      return isPlate(state.vehicle.plate) && isYear(state.vehicle.year) && photosComplete(state.photos);
    case 'documents':
      return Object.values(state.docs).every((doc) => doc.status === 'added');
    case 'work':
      return canBeFound(state);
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
