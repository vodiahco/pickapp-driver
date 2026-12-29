import { useRouter, type Href } from 'expo-router';

import { nextStep, type StepId } from '@/state/driver';
import { useDriver } from '@/state/provider';

export const stepRoutes = {
  details: '/verify/details',
  identity: '/verify/identity',
  vehicle: '/verify/vehicle',
  documents: '/verify/documents',
  work: '/verify/work',
} as const satisfies Record<StepId, Href>;

/** Clears the back stack, so the back button can't return to a finished flow. */
export function useStartAt() {
  const router = useRouter();
  return (href: Href) => {
    if (router.canDismiss()) router.dismissAll();
    router.replace(href);
  };
}

/** Vehicle details lead to the photos, which finish the vehicle step. */
export const photosRoute = '/verify/photos' as const satisfies Href;

/** Where "Save and continue" goes: the next unfinished step, or back to where the driver came from. */
export function useContinue(step: StepId) {
  const router = useRouter();
  const { state } = useDriver();
  return () => {
    const next = nextStep(state, step);
    if (state.stage === 'verified') router.back();
    else if (next) router.push(stepRoutes[next]);
    else router.dismissTo('/verify');
  };
}
