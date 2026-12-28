import { View } from 'react-native';

import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Button, Tile, Txt } from '@/components/ui';
import { useStartAt } from '@/lib/navigation';
import { firstName, listedAirports } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

export default function Approved() {
  const { state } = useDriver();
  const startAt = useStartAt();
  const airport = listedAirports(state)[0];
  const where = airport ? `at ${airport.short} airport${state.nearby ? ' and nearby' : ''}` : 'nearby';

  return (
    <Screen background={colors.brand} footer={<Button title="Start taking calls" onPress={() => startAt('/home')} />}>
      <View style={{ flex: 1, justifyContent: 'center', gap: 16, paddingHorizontal: 8 }}>
        <Tile color={colors.ink} width={72}>
          <Icon name="shield" color={colors.brand} />
        </Tile>
        <Txt variant="display">You’re verified, {firstName(state)}</Txt>
        <Txt>Passengers {where} can now see you with a verified shield next to your name.</Txt>
      </View>
    </Screen>
  );
}
