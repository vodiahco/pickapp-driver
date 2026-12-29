import { useRouter, type Href } from 'expo-router';

import { nextStep, type StepId } from '@/state/driver';
import { useDriver } from '@/state/provider';

/** The first screen of each step. */
export const stepRoutes = {
  details: '/verify/name',
  identity: '/verify/licence/front',
  vehicle: '/verify/plate',
  documents: '/verify/document/vehicleLicence',
  work: '/verify/airports',
} as const satisfies Record<StepId, Href>;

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
  const { state, dispatch } = useDriver();
  return () => {
    dispatch({ type: 'finishStep', step });
    const next = nextStep(state, step);
    if (state.stage === 'verified') router.dismissAll();
    else if (next) router.push(stepRoutes[next]);
    else router.dismissTo('/verify');
  };
}
