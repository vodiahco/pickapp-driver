import { View } from 'react-native';

import { VerifiedBadge } from '@/components/art';
import { Screen } from '@/components/screen';
import { Button, Txt } from '@/components/ui';
import { useStartAt } from '@/lib/navigation';
import { firstName, hasLivePlan, listedAirports } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

export default function Approved() {
  const { state } = useDriver();
  const startAt = useStartAt();
  const airport = listedAirports(state)[0];
  const where = airport ? `at ${airport.short} airport${state.nearby ? ' and nearby' : ''}` : 'nearby';

  return (
    <Screen footer={<Button title="Continue" onPress={() => startAt('/home')} />}>
      <View style={{ flex: 1, justifyContent: 'center', gap: 16 }}>
        <VerifiedBadge size={80} />
        <Txt variant="display">You’re verified, {firstName(state)}</Txt>
        <Txt color={colors.muted}>
          {hasLivePlan(state) ? 'When you’re available' : 'Once your subscription is active'}, passengers {where} can see you with a blue verified
          badge next to your name.
        </Txt>
      </View>
    </Screen>
  );
}
