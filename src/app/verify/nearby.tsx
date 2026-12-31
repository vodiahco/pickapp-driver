import { useRouter } from 'expo-router';

import { Screen } from '@/components/screen';
import { Button, Card, Lines, Notice, Question, Toggle, Txt } from '@/components/ui';
import { canBeFound } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

export default function Nearby() {
  const { state, act } = useDriver();
  const router = useRouter();
  const total = state.airports.length + 3;
  const ok = canBeFound(state);

  return (
    <Screen
      title="Where you work"
      progress={[total - 1, total]}
      footer={<Button title="Save and continue" disabled={!ok} onPress={() => router.push('/verify/services')} />}>
      <Question title="Take calls from people nearby?">
        Passengers close to you can find you, not only those at the airport.
      </Question>
      <Card style={{ padding: 14 }}>
        <Lines title="Show me to people nearby" note="Uses your location while you’re available with the app open" />
        <Toggle
          label="Show me to people nearby"
          value={state.nearby}
          onChange={(nearby) => act({ type: 'setNearby', nearby })}
        />
      </Card>
      <Notice icon="pin">Passengers see roughly where you are, not the exact spot. They stop seeing you as soon as you hide. PickApp keeps a record of where you were while you were available.</Notice>
      {!ok && (
        <Txt variant="small" color={colors.bad} accessibilityLiveRegion="polite">
          Turn this on, or go back and add an airport permit, so passengers can find you.
        </Txt>
      )}
    </Screen>
  );
}
