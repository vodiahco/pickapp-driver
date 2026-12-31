import { usePathname } from 'expo-router';
import { createContext, use, useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { live } from '@/api/client';
import { sampleSubscription } from '@/data/sample';
import { useDriverLocation } from '@/lib/location';
import { isUploading, sharesLocation, type DriverState } from '@/state/driver';
import { act, clearProblem, dispatch, getStore, refresh, sendLocation, start, subscribe } from '@/state/store';

type Value = ReturnType<typeof getStore> & { act: typeof act; location: ReturnType<typeof useDriverLocation> };

const DriverContext = createContext<Value | null>(null);

export function DriverProvider({ children }: { children: ReactNode }) {
  const store = useSyncExternalStore(subscribe, getStore, getStore);
  const { state } = store;

  useSampleTimers(state);
  useBackend(state);
  const location = useDriverLocation(sharesLocation(state), sendLocation);

  return <DriverContext value={{ ...store, act, location }}>{children}</DriverContext>;
}

export function useDriver() {
  const value = use(DriverContext);
  if (!value) throw new Error('useDriver must be used inside DriverProvider');
  return value;
}

/** Keeps the driver up to date with the backend while the app is open. */
function useBackend(state: DriverState) {
  const path = usePathname();

  useEffect(() => {
    start();
    // Most often the driver is coming back from a WhatsApp call or message.
    const listener = AppState.addEventListener('change', (next) => {
      if (next === 'active') refresh();
    });
    return () => listener.remove();
  }, []);

  useEffect(() => {
    // The welcome screen explains why someone was logged out.
    if (path !== '/') clearProblem();
    refresh();
  }, [path]);

  const checking = live && state.stage === 'checking';
  useEffect(() => {
    if (!checking) return;
    const timer = setInterval(() => refresh(true), 30_000);
    return () => clearInterval(timer);
  }, [checking]);
}

/** Stand-ins for the backend, so the sample version moves on its own. */
function useSampleTimers(state: DriverState) {
  const uploading = !live && isUploading(state) && state.signedIn;
  useEffect(() => {
    if (!uploading) return;
    const timer = setInterval(() => dispatch({ type: 'uploadTick' }), 400);
    return () => clearInterval(timer);
  }, [uploading]);

  // The checking team: one document every one and a half seconds.
  const checking = !live && state.stage === 'checking';
  useEffect(() => {
    if (!checking) return;
    const timer = setInterval(() => dispatch({ type: 'reviewTick' }), 1500);
    return () => clearInterval(timer);
  }, [checking]);

  // The check of a second vehicle.
  const waiting = !live && state.stage === 'verified' && state.vehicles.some((v) => v.status === 'checking');
  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(() => dispatch({ type: 'approveVehicle' }), 6000);
    return () => clearInterval(timer);
  }, [waiting]);

  // Paying with Paystack outside the app: a verified driver's subscription starts by itself.
  const unpaid = !live && state.stage === 'verified' && !state.subscription;
  useEffect(() => {
    if (!unpaid) return;
    const timer = setTimeout(() => dispatch({ type: 'setSubscription', subscription: sampleSubscription }), 15_000);
    return () => clearTimeout(timer);
  }, [unpaid]);
}
