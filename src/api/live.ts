import Constants from 'expo-constants';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { Platform } from 'react-native';

import { api, ApiError, clearSession, getInstallId, openApi, saveSession, sendFile } from '@/api/client';
import { withCore, withExtras, type Core, type Extras } from '@/api/map';
import { getAirports } from '@/api/places';
import type { DriverLocation, PickedFile, Service } from '@/models';
import { DRAFT, openVehicle, photoViews, type Action, type DriverState } from '@/state/driver';

const app = 'driver';
const MAX_SIDE = 2000;
const MAX_EXTRAS = 5;

type List<T> = { items: T[] };
const list = async <T>(path: string) => (await api<List<T>>('GET', path)).items;

export type SentCode = { resendInSeconds: number; testCode?: string };
export const sendCode = (phone: string) => openApi<SentCode>('POST', '/auth/code', { phone: `+234${phone}`, app });

export async function verifyCode(phone: string, code: string) {
  const android = Platform.OS === 'android' ? Platform.constants : undefined;
  const device = {
    installId: await getInstallId(),
    platform: Platform.OS,
    deviceModel: android && `${android.Manufacturer} ${android.Model}`,
    osVersion: Platform.Version === undefined ? undefined : String(Platform.Version),
    appVersion: Constants.expoConfig?.version,
  };
  await saveSession(await openApi('POST', '/auth/verify', { phone: `+234${phone}`, app, code, device }));
}

export async function logOut() {
  // The phone forgets the driver even if the backend can't be told.
  await api('POST', '/auth/logout').catch(() => {});
  await clearSession();
}

/** The driver, documents and vehicles. */
export async function loadCore(): Promise<(state: DriverState) => DriverState> {
  const [driver, documents, vehicles] = await Promise.all([
    api<Core['driver']>('GET', '/driver'),
    list<Core['documents'][number]>('/driver/documents'),
    list<Core['vehicles'][number]>('/driver/vehicles'),
  ]);
  return (state) => withCore(state, { driver, documents, vehicles });
}

export async function loadEverything(): Promise<(state: DriverState) => DriverState> {
  const [addCore, airports, stats, calls, reviews, notifications, reports, preferences, devices, subscription] = await Promise.all([
    loadCore(),
    getAirports(),
    api<Extras['stats']>('GET', '/driver/stats'),
    list<Extras['calls'][number]>('/driver/calls?limit=50'),
    list<Extras['reviews'][number]>('/driver/reviews?limit=50'),
    list<Extras['notifications'][number]>('/me/notifications?limit=50'),
    list<Extras['reports'][number]>('/me/reports'),
    api<Extras['preferences']>('GET', '/me/preferences'),
    list<Extras['devices'][number]>('/me/devices'),
    api<Extras['subscription']>('GET', '/driver/subscription'),
  ]);
  const extras = { airports, stats, calls, reviews, notifications, reports, preferences, devices, subscription };
  return (state) => withExtras(addCore(state), extras);
}

/** Phones save photos as HEIC or as very large files. The checking team doesn't need more than this. */
async function shrink(uri: string): Promise<{ uri: string; mimeType: string }> {
  try {
    let image = await ImageManipulator.manipulate(uri).renderAsync();
    if (Math.max(image.width, image.height) > MAX_SIDE) {
      const size = image.width > image.height ? { width: MAX_SIDE } : { height: MAX_SIDE };
      image = await ImageManipulator.manipulate(image).resize(size).renderAsync();
    }
    const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.8 });
    return { uri: saved.uri, mimeType: 'image/jpeg' };
  } catch {
    throw new ApiError('We couldn’t open that photo. Please try another one.', 0);
  }
}

async function upload(file: Pick<PickedFile, 'uri' | 'mimeType'>, about: { kind: string; [key: string]: string }) {
  const id = await sendFile('/driver/uploads', file.mimeType === 'application/pdf' ? file : await shrink(file.uri), about);
  await api('POST', `/driver/uploads/${id}/complete`);
}

/** Every photo and file in this version of the app comes from the phone. The sample ones have no address. */
function photo(uri: string | null) {
  if (!uri) throw new ApiError('Choose a photo first.', 0);
  return { uri, mimeType: 'image/jpeg' };
}
function chosen(file?: PickedFile) {
  if (!file) throw new ApiError('Choose a file first.', 0);
  return file;
}

const toServerVehicle = ({ year, model, colour, seats, bags }: DriverState['vehicles'][number]['vehicle']) => ({
  year: Number(year),
  model,
  colour,
  seats: parseInt(seats, 10),
  bags: parseInt(bags, 10),
});

/** Changes that show at once and are sent in the background. If one fails, the screen goes back to what the backend has. */
export const isInstant = ({ type }: Action) =>
  [
    'setAirports',
    'setNearby',
    'setService',
    'setCity',
    'readNotification',
    'readAllNotifications',
    'setNewReviews',
    'setChannel',
    'removeDevice',
  ].includes(type);

/** Things that only happen on this phone. */
export function staysOnPhone(state: DriverState, action: Action) {
  switch (action.type) {
    case 'setPhone':
    case 'setRelationship':
    case 'addVehicle':
    case 'openVehicle':
    case 'finishStep':
    case 'submitVehicle':
      return true;
    case 'setVehicle':
    case 'restartVehicle':
      return openVehicle(state).id === DRAFT;
    case 'removeVehicle':
      return action.id === DRAFT;
    default:
      return false;
  }
}

const needsCity = (services: Service[]) => services.some((service) => service !== 'rides');

/** Sends one change. Returns an action when there is something to change on this phone too. */
export async function perform(action: Action, state: DriverState): Promise<Action | void> {
  const open = openVehicle(state);
  const vehicle = `/driver/vehicles/${open.id}`;
  switch (action.type) {
    case 'setDetails': {
      const { email } = action.details;
      await api('PATCH', '/driver/details', { ...action.details, ...(email !== undefined && { email: email || null }) });
      return;
    }
    case 'setPhoto':
      return upload(photo(action.uri), { kind: 'profilePhoto' });
    case 'addLicence':
      await upload(photo(action.uri), { kind: action.side === 'front' ? 'licenceFront' : 'licenceBack' });
      return action;
    case 'setNin':
      await api('PUT', '/driver/nin', { nin: action.nin });
      return;
    case 'addSelfie':
      await upload(photo(action.uri), { kind: 'selfie' });
      return action;
    case 'saveVehicle': {
      const details = { ...toServerVehicle(open.vehicle), plate: open.vehicle.plate, relationship: open.relationship };
      const { id } = await api<{ id: string }>('POST', '/driver/vehicles', details);
      return { type: 'saveVehicle', id };
    }
    case 'setVehicle':
      await api('PATCH', vehicle, toServerVehicle({ ...open.vehicle, ...action.vehicle }));
      return;
    case 'restartVehicle':
      await api('DELETE', vehicle);
      return action;
    case 'useVehicle':
      await api('POST', `/driver/vehicles/${action.id}/use`);
      return;
    case 'removeVehicle':
      await api('DELETE', `/driver/vehicles/${action.id}`);
      return;
    case 'addPhoto': {
      const { target } = action;
      const file = photo(action.uri);
      if ((photoViews as string[]).includes(target)) {
        return upload(file, { kind: 'vehiclePhoto', vehicleId: open.id, view: target });
      }
      const old = open.photos.extras.find(({ id }) => id === target);
      const full = open.photos.extras.length >= MAX_EXTRAS;
      const removeOld = async () => old && api('DELETE', `${vehicle}/photos/${old.id}`);
      if (full) await removeOld();
      const label = old?.label ?? `Extra photo ${open.photos.extras.length + 1}`;
      await upload(file, { kind: 'extraVehiclePhoto', vehicleId: open.id, label });
      if (!full) await removeOld();
      return;
    }
    case 'uploadDoc':
      return upload(chosen(action.file), { kind: action.id, vehicleId: open.id });
    case 'uploadPermit':
      return upload(chosen(action.file), { kind: 'faanPermit', airport: action.code });
    case 'setAirports':
      await api('PATCH', '/driver/work', { airports: action.airports });
      return;
    case 'setNearby':
      await api('PATCH', '/driver/work', { nearby: action.nearby });
      return;
    case 'setService':
    case 'setCity':
      // The backend only accepts the extra services with a city, so they wait until one is chosen.
      if (needsCity(state.services) && !state.city) return;
      await api('PATCH', '/driver/work', { services: state.services, city: state.city?.id });
      return;
    case 'sendForChecking':
      await api('POST', '/driver/submit');
      return;
    case 'setAvailable':
      await api('PUT', '/driver/availability', { available: action.available });
      return;
    case 'sendReport': {
      const { report } = action;
      if (report.about === 'review') {
        await api('POST', '/reports', { reviewId: report.review, reason: report.reason });
      } else {
        const photoIds: string[] = [];
        for (const uri of report.photos) photoIds.push(await sendFile('/reports/uploads', await shrink(uri)));
        await api('POST', '/reports', { callId: report.call, reason: report.reason, text: report.text, photoIds });
      }
      return action;
    }
    case 'readNotification':
      await api('POST', `/me/notifications/${action.id}/read`);
      return;
    case 'readAllNotifications':
      await api('POST', '/me/notifications/read-all');
      return;
    case 'setNewReviews':
      await api('PATCH', '/me/preferences', { notifications: { newReviews: action.on } });
      return;
    case 'setChannel':
      await api('PATCH', '/me/preferences', { channels: { [action.channel]: action.on } });
      return;
    case 'removeDevice':
      await api('DELETE', `/me/devices/${encodeURIComponent(action.installId)}`);
      return;
  }
}

export async function sendLocation({ latitude, longitude, accuracyMetres, recordedAt }: DriverLocation) {
  const accuracy = accuracyMetres === null ? {} : { accuracyMetres };
  await api('PUT', '/driver/location', { lat: latitude, lng: longitude, ...accuracy, recordedAt: recordedAt.toISOString() });
}
