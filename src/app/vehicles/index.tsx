import { useRouter } from 'expo-router';

import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Button, Card, Chevron, Lines, Tile, Txt } from '@/components/ui';
import type { DriverVehicle } from '@/models';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

const notes: Record<DriverVehicle['status'], string> = {
  adding: 'Not finished yet',
  checking: 'Being checked',
  approved: 'Ready to use',
  rejected: 'Not approved',
};

/** Not in the Figma file yet: built from the same parts as the other screens. */
export default function Vehicles() {
  const router = useRouter();
  const { state, act } = useDriver();

  const add = async () => {
    await act({ type: 'addVehicle' });
    router.push('/verify/plate');
  };

  return (
    <Screen title="Vehicles" footer={<Button title="Add a vehicle" variant="secondary" onPress={add} />}>
      <Txt variant="title">Your vehicles</Txt>
      <Txt color={colors.muted}>Passengers see the one you’re using.</Txt>
      {state.vehicles.map(({ id, status, vehicle }) => {
        const inUse = id === state.currentVehicle;
        const title = vehicle.model || 'New vehicle';
        const note = inUse ? 'In use' : notes[status];
        return (
          <Card
            key={id}
            label={`${title}, ${vehicle.plate}, ${note}`}
            onPress={() => router.push({ pathname: '/vehicles/[id]', params: { id } })}>
            <Tile color={inUse ? colors.ink : colors.white}>
              <Icon name="car" color={inUse ? colors.white : colors.ink} />
            </Tile>
            <Lines
              title={title}
              note={[vehicle.plate, note].filter(Boolean).join(', ')}
              noteColor={inUse ? colors.good : status === 'rejected' ? colors.bad : colors.muted}
            />
            <Chevron />
          </Card>
        );
      })}
    </Screen>
  );
}
