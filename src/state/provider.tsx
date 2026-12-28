import { createContext, use, useEffect, useReducer, type Dispatch, type ReactNode } from 'react';

import { newDriver } from '@/data/sample';
import { isUploading, reducer, type Action, type DriverState } from '@/state/driver';

const DriverContext = createContext<{ state: DriverState; dispatch: Dispatch<Action> } | null>(null);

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

  return <DriverContext value={{ state, dispatch }}>{children}</DriverContext>;
}

export function useDriver() {
  const value = use(DriverContext);
  if (!value) throw new Error('useDriver must be used inside DriverProvider');
  return value;
}
