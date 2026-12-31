import { clock, dayName, longDate } from '@/lib/dates';
import type {
  Airport,
  Check,
  City,
  Doc,
  DocId,
  DriverVehicle,
  NotificationType,
  PassengerReason,
  PhotoView,
  Relationship,
  Report,
  ReviewReason,
  Service,
  UserPreference,
  UserSubscription,
} from '@/models';
import { docOrder, DRAFT, emptyVehicle, isReported, photoViews, vehicleComplete, type DriverState } from '@/state/driver';

/** What the backend sends, as described in its docs/api.md. Only the parts the app uses. */
export type ServerDriver = {
  phone: string;
  stage: DriverState['stage'];
  fullName: string | null;
  displayName: string | null;
  email: string | null;
  photoUrl: string | null;
  identity: { ninLast4: string | null; selfieStatus: 'missing' | Check['status']; rejectionReason: string | null };
  services: Service[];
  city: City | null;
  nearby: boolean;
  airports: string[];
  available: boolean;
};
export type ServerDocument = {
  type: 'licenceFront' | 'licenceBack' | 'faanPermit' | DocId;
  status: 'added' | 'checking' | 'approved' | 'rejected' | 'expired';
  rejectionReason: string | null;
  expiresOn: string | null;
  airport: string | null;
  vehicleId: string | null;
};
export type ServerVehicle = {
  id: string;
  plate: string;
  year: number;
  model: string;
  colour: string;
  seats: number;
  bags: number;
  relationship: Relationship;
  status: 'checking' | 'approved' | 'rejected';
  current: boolean;
  canEdit: boolean;
  /** Older backends leave this out. */
  rejectionReason?: string | null;
  photos: { id: string; label: string; url: string | null }[];
};
export type Core = { driver: ServerDriver; documents: ServerDocument[]; vehicles: ServerVehicle[] };
export type Extras = {
  airports: Airport[];
  stats: { callsThisWeek: number; rating: number; reviewCount: number };
  calls: { callId: string; passengerName: string | null; service: Service; airport: string | null; area: string | null; calledAt: string }[];
  reviews: { id: string; passengerName: string | null; stars: number; tags: string[]; note: string | null; createdAt: string }[];
  notifications: { id: string; type: NotificationType; title: string; body: string; read: boolean; createdAt: string }[];
  /** Each is about a call or a review. Older backends don't say which. */
  reports: { callId?: string | null; reviewId?: string | null; reason: string }[];
  preferences: UserPreference;
  devices: { installId: string; app: string; platform: string; deviceModel: string | null; lastSeenAt: string; thisPhone: boolean }[];
  subscription: {
    required: boolean;
    status: 'none' | 'pending' | UserSubscription['status'];
    plan: { name: string } | null;
    currentPeriodEnd: string | null;
    listedUntil: string | null;
    renews: boolean;
  };
};

/** Why a document has to be added again, if it does. */
function problemWith({ status, rejectionReason, expiresOn }: ServerDocument) {
  if (status === 'rejected') return rejectionReason ?? 'We couldn’t accept it';
  if (status === 'expired' || (status === 'approved' && expiresOn && new Date(expiresOn) < new Date())) {
    return expiresOn ? `Expired on ${longDate(expiresOn)}` : 'It has expired';
  }
}

function toDoc(document?: ServerDocument): Doc {
  if (!document) return { status: 'missing' };
  const problem = problemWith(document);
  if (problem) return { status: 'missing', problem };
  return { status: 'added', checking: document.status === 'checking', expiresOn: document.expiresOn ?? undefined };
}

function toVehicle(server: ServerVehicle, documents: ServerDocument[], stage: DriverState['stage']): DriverVehicle {
  const { id, plate, year, model, colour, seats, bags, relationship, canEdit } = server;
  const photo = (view: PhotoView) => {
    const found = server.photos.find((p) => p.id === view);
    return found ? { uri: found.url } : null;
  };
  const vehicle: DriverVehicle = {
    id,
    status: server.status,
    relationship,
    vehicle: { plate, year: String(year), model, colour, seats: String(seats), bags: bags >= 5 ? '5+' : String(bags) },
    photos: {
      views: Object.fromEntries(photoViews.map((view) => [view, photo(view)])) as DriverVehicle['photos']['views'],
      extras: server.photos.filter((p) => !(photoViews as string[]).includes(p.id)).map(({ id, label, url }) => ({ id, label, uri: url })),
    },
    docs: Object.fromEntries(
      docOrder.map((type) => [type, toDoc(documents.find((d) => d.vehicleId === id && d.type === type))]),
    ) as DriverVehicle['docs'],
    canEdit,
    problem: server.rejectionReason ?? undefined,
  };
  // The backend says "checking" from the moment a vehicle is added, even while photos are missing.
  const unfinished = vehicle.status === 'checking' && canEdit && (stage === 'signup' || !vehicleComplete(vehicle));
  return unfinished ? { ...vehicle, status: 'adding' } : vehicle;
}

function toChecks({ driver, documents, vehicles }: Core): Check[] {
  const vehicle = vehicles.find((v) => v.current);
  const check = (id: Check['id'], document?: ServerDocument): Check => {
    const reason = document ? problemWith(document) : 'You still need to add this';
    if (reason) return { id, status: 'rejected', reason };
    return { id, status: document?.status === 'approved' ? 'approved' : 'checking' };
  };
  const own = (type: ServerDocument['type']) => documents.find((d) => d.type === type);
  const { selfieStatus, rejectionReason } = driver.identity;
  return [
    check('licenceFront', own('licenceFront')),
    check('licenceBack', own('licenceBack')),
    selfieStatus === 'missing' || selfieStatus === 'rejected'
      ? { id: 'selfie', status: 'rejected', reason: rejectionReason ?? 'We need a new selfie' }
      : { id: 'selfie', status: selfieStatus },
    vehicle?.status === 'approved' || vehicle?.status === 'checking'
      ? { id: 'vehicle', status: vehicle.status }
      : { id: 'vehicle', status: 'rejected', reason: vehicle ? (vehicle.rejectionReason ?? 'We couldn’t approve this vehicle') : 'You still need to add this' },
    ...(vehicle ? docOrder.map((type) => check(type, documents.find((d) => d.vehicleId === vehicle.id && d.type === type))) : []),
    ...documents
      .filter((d) => d.type === 'faanPermit' && d.airport && driver.airports.includes(d.airport))
      .map((d) => ({ ...check('faanPermit', d), airport: d.airport ?? undefined })),
  ];
}

function toSubscription({ status, plan, currentPeriodEnd, listedUntil, renews }: Extras['subscription']): UserSubscription | null {
  if (status === 'none' || status === 'pending') return null;
  const end = status === 'pastDue' ? (listedUntil ?? currentPeriodEnd) : currentPeriodEnd;
  // A cancelled driver stays listed until the month they paid for ends.
  const ending = status === 'cancelled' && !!currentPeriodEnd && new Date(currentPeriodEnd) > new Date();
  return {
    plan: plan?.name ?? 'Monthly',
    status: ending ? 'active' : status,
    currentPeriodEnd: end && longDate(end),
    cancelAtPeriodEnd: ending || (status === 'active' && !renews),
  };
}

/** The ones sent from this phone, and any others the backend knows about. */
function withReports(known: Report[], reports: Extras['reports']): Report[] {
  const others = reports.flatMap(({ callId, reviewId, reason }): Report[] => {
    if (callId && !isReported({ reports: known }, 'passenger', callId)) {
      return [{ about: 'passenger', call: callId, reason: reason as PassengerReason, text: '', photos: [] }];
    }
    if (reviewId && !isReported({ reports: known }, 'review', reviewId)) {
      return [{ about: 'review', review: reviewId, reason: reason as ReviewReason }];
    }
    return [];
  });
  return [...known, ...others];
}

const platforms: Record<string, string> = { ios: 'iPhone', android: 'Android phone', web: 'Web browser' };

/** The driver, their documents and their vehicles. Keeps what is only on this phone, such as an unsaved vehicle. */
export function withCore(state: DriverState, core: Core): DriverState {
  const { driver, documents } = core;
  const own = (type: ServerDocument['type']) => documents.find((d) => d.type === type);
  const side = (type: 'licenceFront' | 'licenceBack', before: DriverState['licence']['front']) =>
    toDoc(own(type)).status === 'added' ? { uri: before?.uri ?? null } : null;

  const vehicles = core.vehicles.map((v) => toVehicle(v, documents, driver.stage));
  // Someone who has just logged in only has the empty one the app starts with.
  const draft = state.signedIn ? state.vehicles.find((v) => v.id === DRAFT) : undefined;
  if (draft || !vehicles.length) vehicles.push(draft ?? emptyVehicle);
  const current = core.vehicles.find((v) => v.current)?.id ?? DRAFT;
  const selfieAdded = driver.identity.selfieStatus === 'checking' || driver.identity.selfieStatus === 'approved';

  return {
    ...state,
    signedIn: true,
    stage: driver.stage,
    phone: driver.phone.replace(/^\+234/, ''),
    photoUri: driver.photoUrl,
    details: { fullName: driver.fullName ?? '', displayName: driver.displayName ?? '', email: driver.email ?? '' },
    licence: { front: side('licenceFront', state.licence.front), back: side('licenceBack', state.licence.back) },
    licenceExpiresOn: own('licenceFront')?.expiresOn ?? null,
    ninLast4: driver.identity.ninLast4,
    selfie: selfieAdded ? { uri: state.selfie?.uri ?? null } : null,
    vehicles,
    currentVehicle: current,
    openVehicle: vehicles.some((v) => v.id === state.openVehicle) ? state.openVehicle : current,
    permits: Object.fromEntries(documents.filter((d) => d.type === 'faanPermit' && d.airport).map((d) => [d.airport, toDoc(d)])),
    airports: driver.airports,
    nearby: driver.nearby,
    services: driver.services,
    city: driver.city,
    // The driver is asked about work once. The other steps are done as soon as everything in them is there.
    steps: {
      details: true,
      identity: true,
      vehicle: true,
      documents: true,
      work: state.steps.work || driver.airports.length > 0 || driver.services.length > 1,
    },
    checks: toChecks(core),
    available: driver.available,
  };
}

/** Everything on the other screens: calls, reviews, notifications, phones and the subscription. */
export function withExtras(state: DriverState, extras: Extras): DriverState {
  const { airports, stats, preferences, subscription } = extras;
  return {
    ...state,
    airportList: airports,
    stats: { calls: stats.callsThisWeek, rating: stats.rating, reviews: stats.reviewCount },
    calls: extras.calls.map(({ callId, passengerName, service, airport, area, calledAt }) => ({
      id: callId,
      passenger: passengerName || 'A passenger',
      day: dayName(calledAt),
      time: clock(calledAt),
      airport: airport && (airports.find((a) => a.code === airport)?.short ?? airport),
      area,
      service,
    })),
    reviews: extras.reviews.map(({ id, passengerName, stars, tags, note, createdAt }) => ({
      id,
      name: passengerName || 'A passenger',
      when: dayName(createdAt),
      stars,
      text: [note, tags.join(', ')].filter(Boolean).join('\n'),
    })),
    notifications: extras.notifications.map(({ id, type, title, body, read, createdAt }) => ({
      id,
      type,
      title,
      body,
      read,
      when: dayName(createdAt),
    })),
    reports: withReports(state.reports, extras.reports),
    preferences: { notifications: preferences.notifications, channels: preferences.channels },
    otherDevices: extras.devices
      .filter(({ thisPhone, app }) => !thisPhone && app === 'driver')
      .map(({ installId, deviceModel, platform, lastSeenAt }) => ({
        installId,
        name: deviceModel ?? platforms[platform] ?? 'Phone',
        lastSeen: `Last used ${dayName(lastSeenAt).replace(/^(?=\d)/, 'on ').replace(/^[TY]/, (c) => c.toLowerCase())}`,
      })),
    subscriptionRequired: subscription.required,
    subscription: toSubscription(subscription),
  };
}
