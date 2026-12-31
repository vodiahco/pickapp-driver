/**
 * The shapes the screens work with. The sample data uses them as they are, and `src/api/map.ts`
 * turns the backend's replies into them.
 */

/** A phone that is logged in to the driver's account. */
export type UserDevice = { installId: string; name: string; lastSeen: string };

export type NotificationType =
  | 'newReview'
  | 'documentApproved'
  | 'documentRejected'
  | 'documentExpiring'
  | 'accountWarning'
  | 'subscriptionEnding'
  | 'subscriptionActive'
  | 'paymentFailed'
  | 'reportClosed';
export type UserNotification = { id: string; type: NotificationType; title: string; body: string; when: string; read: boolean };

export type Channel = 'push' | 'whatsapp' | 'email';
export type UserPreference = { notifications: { newReviews: boolean }; channels: Record<Channel, boolean> };

/** Paid with Paystack on a PickApp web page, never in the app. The app only shows its status. */
export type UserSubscription = {
  /** The plan's name, such as "Monthly". */
  plan: string;
  status: 'trialing' | 'active' | 'pastDue' | 'cancelled' | 'expired';
  /** Shown as it is, such as "14 Jan 2027". null while there is no end date. */
  currentPeriodEnd: string | null;
  /** The driver stays listed until the period ends, then it stops. */
  cancelAtPeriodEnd: boolean;
};

export type DocId = 'vehicleLicence' | 'insurance' | 'roadworthiness' | 'ownership';
export type Doc = {
  status: 'missing' | 'uploading' | 'added';
  file?: string;
  progress?: number;
  /** Set when a verified driver replaces a document and it has to be checked again. */
  checking?: boolean;
  /** An ISO date, once our team has approved it. */
  expiresOn?: string;
  /** Why it has to be added again. */
  problem?: string;
};
/** A photo or document the driver picked on this phone. */
export type PickedFile = { uri: string; name: string; mimeType: string };

export type PhotoView = 'front' | 'back' | 'left' | 'right' | 'interior';
/** `uri` is null for the sample pictures that come with the app. */
export type Photo = { uri: string | null };
export type ExtraPhoto = Photo & { id: string; label: string };
export type VehiclePhotos = { views: Record<PhotoView, Photo | null>; extras: ExtraPhoto[] };

export type Vehicle = { plate: string; year: string; model: string; colour: string; seats: string; bags: string };

export type Relationship = 'owner' | 'hired' | 'employed';
/** A vehicle and the driver's link to it. A driver can have several, and uses one at a time. */
export type DriverVehicle = {
  id: string;
  /** adding: the driver hasn't finished filling it in. */
  status: 'adding' | 'checking' | 'approved' | 'rejected';
  relationship: Relationship | null;
  vehicle: Vehicle;
  photos: VehiclePhotos;
  docs: Record<DocId, Doc>;
  /** False when another driver added this car first. Only they can change it. */
  canEdit: boolean;
  /** Why our team turned it down. */
  problem?: string;
};

/** One thing our team checks, and how that went. */
export type CheckId = 'licenceFront' | 'licenceBack' | 'selfie' | 'vehicle' | 'faanPermit' | DocId;
export type Check = {
  id: CheckId;
  status: 'checking' | 'approved' | 'rejected';
  /** What is wrong, when it was turned down. */
  reason?: string;
  /** The airport of a FAAN permit. */
  airport?: string;
};

export type City = { id: string; name: string; state: string };
export type Airport = { code: string; name: string; short: string; note: string };
export type Stats = { calls: number; rating: number; reviews: number };

/** What a driver offers. Everyone does rides; the other two are extras that passengers find by city. */
export type Service = 'rides' | ExtraService;
export type ExtraService = 'carHire' | 'privateDriver';

/** Where the driver is now. Only the latest one is kept. */
export type DriverLocation = { latitude: number; longitude: number; accuracyMetres: number | null; recordedAt: Date };

/** A passenger tapping "Call". The pickup is agreed on the call, so nothing about it is stored. */
export type Call = { id: string; passenger: string; day: string; time: string; airport: string | null; area: string | null; service: Service };

export type Review = { id: string; name: string; when: string; stars: number; text: string };

export type PassengerReason = 'abuse' | 'unsafe' | 'didNotPay' | 'noShow' | 'prankCalls' | 'other';
export type ReviewReason = 'abuse' | 'untrue' | 'privateDetails' | 'scam' | 'other';
export type Report =
  | { about: 'passenger'; call: string; reason: PassengerReason; text: string; photos: string[] }
  | { about: 'review'; review: string; reason: ReviewReason };
