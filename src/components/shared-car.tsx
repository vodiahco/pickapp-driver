import { useRouter } from 'expo-router';

import { Button, Notice } from '@/components/ui';
import { useDriver } from '@/state/provider';

/** Shown when another driver added this plate first. */
export function SharedCar() {
  const router = useRouter();
  const { act } = useDriver();
  const change = async () => {
    if (await act({ type: 'restartVehicle' })) router.push('/verify/plate');
  };
  return (
    <>
      <Notice icon="car">
        Another driver has already added this car, so only they can change its photos and documents. If something is missing, ask them to add it.
      </Notice>
      <Button title="Use a different car" variant="text" onPress={change} />
    </>
  );
}
