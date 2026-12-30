import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { VerifiedBadge } from '@/components/art';
import { Screen } from '@/components/screen';
import { Button, Txt } from '@/components/ui';
import { useStartAt } from '@/lib/navigation';
import { firstName, listedAirports } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

export default function Approved() {
  const { state } = useDriver();
  const router = useRouter();
  const startAt = useStartAt();
  const airport = listedAirports(state)[0];
  const where = airport ? `at ${airport.short} airport${state.nearby ? ' and nearby' : ''}` : 'nearby';

  return (
    <Screen 
      footer={
        <>
          <Button
            title="See the plan"
            onPress={() => {
              startAt('/home');
              router.push('/subscription');
            }}
          />
          <Button title="Not now" variant="text" onPress={() => startAt('/home')} />
        </>
      }>
      <View style={{ flex: 1, justifyContent: 'center', gap: 16 }}>
        <VerifiedBadge size={80} />
        <Txt variant="display">You’re verified, {firstName(state)}</Txt>
        <Txt color={colors.muted}>
          Choose a plan and passengers {where} can see you, with a blue verified badge next to your name.
        </Txt>
      </View>
    </Screen>
  );
}
