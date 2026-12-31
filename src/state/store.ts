import { ApiError, clearSession, hasSession, live } from '@/api/client';
import * as backend from '@/api/live';
import { existingDriver, newDriver } from '@/data/sample';
import type { DriverLocation } from '@/models';
import { emptyDriver, reducer, type Action, type DriverState } from '@/state/driver';

/**
 * Holds the driver and makes every change to them. With a backend, a change is sent there and the
 * driver is loaded again. Without one, it goes straight to the reducer and the sample data.
 */
type Store = {
  state: DriverState;
  /** loading: finding out who is logged in. failed: someone is, but the backend can't be reached. */
  start: 'loading' | 'ready' | 'failed';
  /** What went wrong with the last change, for the driver to read. */
  problem: string;
  /** Something is being sent, and the screen waits for it. */
  busy: boolean;
};

const first = live ? emptyDriver : newDriver;
let store: Store = { state: first, start: live ? 'loading' : 'ready', problem: '', busy: false };
const listeners = new Set<() => void>();

const set = (changes: Partial<Store>) => {
  store = { ...store, ...changes };
  listeners.forEach((listener) => listener());
};
export const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
export const getStore = () => store;
/** The driver as they are now, for use after waiting for a change. */
export const getState = () => store.state;
export const dispatch = (action: Action) => set({ state: reducer(store.state, action) });
export const clearProblem = () => store.problem && set({ problem: '' });

const signOut = (problem = '') => {
  waiting = [];
  set({ state: { ...first, phone: store.state.phone }, start: 'ready', problem });
};

async function report(error: unknown) {
  if (error instanceof ApiError && error.status === 401) {
    await clearSession();
    return signOut('Please log in again.');
  }
  set({ problem: error instanceof ApiError ? error.message : 'Something went wrong. Please try again.' });
}

/** Instant changes that are on the screen but not in the backend yet. */
let waiting: Action[] = [];
/** Goes up with every change, so a slow refresh can't overwrite a newer one. */
let changes = 0;
let queue: Promise<unknown> = Promise.resolve();
let refreshedAt = 0;
const REFRESH_AFTER = 30_000;

const apply = (update: (state: DriverState) => DriverState) => set({ state: waiting.reduce(reducer, update(store.state)) });

async function sendToBackend(action: Action, instant: boolean) {
  try {
    const followUp = await backend.perform(action, store.state);
    waiting = waiting.filter((other) => other !== action);
    if (followUp) dispatch(followUp);
    if (!instant) apply(await backend.loadCore());
    return true;
  } catch (error) {
    waiting = waiting.filter((other) => other !== action);
    await report(error);
    // Put the screen back to what the backend has.
    const load = instant ? backend.loadEverything : backend.loadCore;
    if (store.state.signedIn) await load().then(apply, () => {});
    return false;
  } finally {
    changes += 1;
  }
}

/** Makes a change. Returns false if it didn't work, and `problem` then says why. */
export async function act(action: Action): Promise<boolean> {
  clearProblem();
  if (!live || backend.staysOnPhone(store.state, action)) {
    dispatch(action);
    return true;
  }
  const instant = backend.isInstant(action);
  changes += 1;
  if (instant) {
    waiting = [...waiting, action];
    dispatch(action);
  } else {
    // Shows the upload row straight away.
    if (action.type === 'uploadDoc' || action.type === 'uploadPermit') dispatch(action);
    set({ busy: true });
  }
  // One at a time, so changes arrive in the order they were made.
  const result = queue.then(() => sendToBackend(action, instant));
  queue = result;
  const ok = await result;
  if (!instant) set({ busy: false });
  return ok;
}

/** Loads the driver again in the background, unless that just happened. */
export async function refresh(force = false) {
  if (!live || !store.state.signedIn || (!force && Date.now() - refreshedAt < REFRESH_AFTER)) return;
  refreshedAt = Date.now();
  const before = changes;
  try {
    const update = await backend.loadEverything();
    if (changes === before && !waiting.length && store.state.signedIn) apply(update);
  } catch (error) {
    // Being offline for a moment isn't worth a message. Having to log in again is.
    if (error instanceof ApiError && error.status === 401) await report(error);
  }
}

/** Finds out whether someone is logged in on this phone. */
export async function start() {
  if (!live) return;
  set({ start: 'loading', problem: '' });
  try {
    if (await hasSession()) {
      apply(await backend.loadEverything());
      refreshedAt = Date.now();
    }
    set({ start: 'ready' });
  } catch (error) {
    await report(error);
    if (store.start === 'loading') set({ start: 'failed' });
  }
}

/** Sends a code to the driver's WhatsApp. Returns nothing if that didn't work. */
export async function sendCode(): Promise<backend.SentCode | undefined> {
  clearProblem();
  if (!live) return { resendInSeconds: 24 };
  set({ busy: true });
  try {
    return await backend.sendCode(store.state.phone);
  } catch (error) {
    await report(error);
  } finally {
    set({ busy: false });
  }
}

/** `existing` picks the sample driver. The backend knows by itself who already has an account. */
export async function signIn(code: string, existing: boolean) {
  clearProblem();
  if (!live) {
    dispatch(existing ? { type: 'load', state: { ...existingDriver, phone: store.state.phone } } : { type: 'signIn' });
    return true;
  }
  set({ busy: true });
  try {
    await backend.verifyCode(store.state.phone, code);
    apply(await backend.loadEverything());
    refreshedAt = Date.now();
    return true;
  } catch (error) {
    // A wrong code is also a 401, and its own message says more than "log in again".
    set({ problem: error instanceof ApiError ? error.message : 'Something went wrong. Please try again.' });
    return false;
  } finally {
    set({ busy: false });
  }
}

export async function logOut() {
  if (live) await backend.logOut();
  signOut();
}

const TRY_AGAIN = 20_000;
let retry: ReturnType<typeof setTimeout> | undefined;

/** Tries once more if it doesn't arrive, because the next reading can be minutes away. */
export function sendLocation(location: DriverLocation) {
  if (!live) return;
  clearTimeout(retry);
  const send = () => backend.sendLocation(location);
  send().catch(() => {
    retry = setTimeout(() => {
      if (store.state.available) send().catch(() => {});
    }, TRY_AGAIN);
  });
}
