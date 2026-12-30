import { createContext, use, useEffect, useReducer, type Dispatch, type ReactNode } from 'react';

import { newDriver, sampleSubscription } from '@/data/sample';
import { useDriverLocation } from '@/lib/location';
import { isUploading, reducer, sharesLocation, type Action, type DriverState } from '@/state/driver';

const DriverContext = createContext<{ state: DriverState; dispatch: Dispatch<Action>; location: ReturnType<typeof useDriverLocation> } | null>(null);

export function DriverProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, newDriver);

  // Stand-in for real uploads: the progress moves on its own.
  const uploading = isUploading(state) && state.signedIn;
  useEffect(() => {
    if (!uploading) return;
    const timer = setInterval(() => dispatch({ type: 'uploadTick' }), 400);
    return () => clearInterval(timer);
  }, [uploading]);

  // Stand-in for the checking team: one document is checked every two seconds.
  const checking = state.stage === 'checking';
  useEffect(() => {
    if (!checking) return;
    const timer = setInterval(() => dispatch({ type: 'reviewTick' }), 2000);
    return () => clearInterval(timer);
  }, [checking]);

  // Stand-in for the check of a second vehicle.
  const waiting = state.stage === 'verified' && state.vehicles.some((v) => v.status === 'checking');
  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(() => dispatch({ type: 'approveVehicle' }), 6000);
    return () => clearInterval(timer);
  }, [waiting]);

  // Stand-in for paying with Paystack outside the app: a verified driver's subscription starts by itself.
  const unpaid = state.stage === 'verified' && !state.subscription;
  useEffect(() => {
    if (!unpaid) return;
    const timer = setTimeout(() => dispatch({ type: 'setSubscription', subscription: sampleSubscription }), 15_000);
    return () => clearTimeout(timer);
  }, [unpaid]);

  const location = useDriverLocation(sharesLocation(state));

  return <DriverContext value={{ state, dispatch, location }}>{children}</DriverContext>;
}

export function useDriver() {
  const value = use(DriverContext);
  if (!value) throw new Error('useDriver must be used inside DriverProvider');
  return value;
}
