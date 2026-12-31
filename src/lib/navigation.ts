import { useRouter, type Href } from 'expo-router';

import { DRAFT, nextStep, openVehicle, type DriverState, type StepId } from '@/state/driver';
import { act, getState } from '@/state/store';

/** The first screen of each step. */
export const stepRoutes = {
  details: '/verify/name',
  identity: '/verify/licence/front',
  vehicle: '/verify/plate',
  documents: '/verify/document/vehicleLicence',
  work: '/verify/airports',
} as const satisfies Record<StepId, Href>;

/** A plate can't change once the vehicle is saved, and documents need a saved vehicle to belong to. */
export function stepRoute(state: DriverState, step: StepId): Href {
  const saved = openVehicle(state).id !== DRAFT;
  if (step === 'vehicle' && saved) return '/verify/car';
  if (step === 'documents' && !saved) return stepRoutes.vehicle;
  return stepRoutes[step];
}

/** Where a logged-in driver starts, depending on how far their check is. */
export const homeFor = ({ stage }: Pick<DriverState, 'stage'>) =>
  (
    ({
      signup: '/verify',
      checking: '/status/checking',
      fix: '/status/fix',
      verified: '/home',
      suspended: '/status/suspended',
    }) as const
  )[stage];

/** Clears the back stack, so the back button can't return to a finished flow. */
export function useStartAt() {
  const router = useRouter();
  return (href: Href) => {
    if (router.canDismiss()) router.dismissAll();
    router.replace(href);
  };
}

/** For the last screen of a step: goes to the next unfinished step, or back to where the driver came from. */
export function useFinishStep(step: StepId) {
  const router = useRouter();
  const startAt = useStartAt();
  return async () => {
    await act({ type: 'finishStep', step });
    const state = getState();
    const vehicle = openVehicle(state);
    if (state.stage === 'signup') {
      const next = nextStep(state, step);
      if (next) router.push(stepRoute(state, next));
      else router.dismissTo('/verify');
      return;
    }
    // Another vehicle goes through its photos and documents, then it is checked.
    if (step === 'vehicle' && vehicle.status === 'adding') return router.push(stepRoutes.documents);
    if (state.stage !== 'verified') return startAt(homeFor(state));
    if (step === 'documents' && vehicle.id !== state.currentVehicle) {
      await act({ type: 'submitVehicle' });
      return router.dismissTo('/vehicles');
    }
    router.dismissAll();
  };
}
