/** Driver state and the rules around it. No React in here, so it is easy to test. */
import { airports } from '@/data/sample';

export type StepId = 'details' | 'identity' | 'vehicle' | 'documents' | 'work';
export const stepOrder: StepId[] = ['details', 'identity', 'vehicle', 'documents', 'work'];

export type DocId = 'vehicleLicence' | 'insurance' | 'roadworthiness' | 'ownership' | 'vehiclePhotos';
export type Doc = {
  status: 'missing' | 'uploading' | 'added';
  file?: string;
  progress?: number;
  /** Set when a verified driver replaces a document and it has to be checked again. */
  checking?: boolean;
};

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
  licence: { front: boolean; back: boolean };
  nin: string;
  selfie: boolean;
  vehicle: Vehicle;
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
  | { type: 'saveDetails'; details: Details }
  | { type: 'setLicence'; side: 'front' | 'back'; added: boolean }
  | { type: 'setNin'; nin: string }
  | { type: 'takeSelfie' }
  | { type: 'saveVehicle'; vehicle: Vehicle }
  | { type: 'uploadDoc'; id: DocId }
  | { type: 'uploadPermit'; code: string }
  | { type: 'uploadTick' }
  | { type: 'saveDocuments' }
  | { type: 'saveWork'; airports: string[]; nearby: boolean }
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
  vehiclePhotos: '3 photos',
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
    case 'saveDetails':
      return { ...state, details: action.details, steps: { ...state.steps, details: true } };
    case 'setLicence': {
      const licence = { ...state.licence, [action.side]: action.added };
      return { ...state, licence, steps: { ...state.steps, identity: state.selfie && licenceComplete(licence, state.nin) } };
    }
    case 'setNin':
      return { ...state, nin: action.nin, steps: { ...state.steps, identity: state.selfie && licenceComplete(state.licence, action.nin) } };
    case 'takeSelfie':
      return { ...state, selfie: true, steps: { ...state.steps, identity: licenceComplete(state.licence, state.nin) } };
    case 'saveVehicle':
      return { ...state, vehicle: action.vehicle, steps: { ...state.steps, vehicle: true } };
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
    case 'saveDocuments':
      return { ...state, steps: { ...state.steps, documents: documentsComplete(state) } };
    case 'saveWork':
      return { ...state, airports: action.airports, nearby: action.nearby, steps: { ...state.steps, work: true } };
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

export const isUploading = (state: DriverState) =>
  [...Object.values(state.docs), ...Object.values(state.permits)].some((doc) => doc.status === 'uploading');

export const documentsComplete = (state: Pick<DriverState, 'docs'>) =>
  Object.values(state.docs).every((doc) => doc.status === 'added');

export const licenceComplete = (licence: DriverState['licence'], nin: string) =>
  licence.front && licence.back && isNin(nin);

export const allStepsDone = (state: DriverState) => stepOrder.every((id) => state.steps[id]);

/** The next unfinished step after `current`, going back to the start if later ones are done. */
export function nextStep(state: DriverState, current?: StepId): StepId | undefined {
  const start = current ? stepOrder.indexOf(current) + 1 : 0;
  return [...stepOrder.slice(start), ...stepOrder.slice(0, start)].find((id) => id !== current && !state.steps[id]);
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
