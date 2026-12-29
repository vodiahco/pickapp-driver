import { Screen } from '@/components/screen';
import { Button, Card, Lines, Question, Toggle, Txt } from '@/components/ui';
import { useFinishStep } from '@/lib/navigation';
import { canBeFound } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

export default function Nearby() {
  const { state, dispatch } = useDriver();
  const finish = useFinishStep('work');
  const total = state.airports.length + 2;
  const ok = canBeFound(state);

  return (
    <Screen
      title="Where you work"
      progress={[total, total]}
      footer={<Button title="Save and continue" disabled={!ok} onPress={finish} />}>
      <Question title="Take calls from people nearby?">
        Passengers close to you can find you, not only those at the airport.
      </Question>
      <Card style={{ padding: 14 }}>
        <Lines title="Show me to people nearby" note="Uses your location while you’re available" />
        <Toggle
          label="Show me to people nearby"
          value={state.nearby}
          onChange={(nearby) => dispatch({ type: 'setNearby', nearby })}
        />
      </Card>
      {!ok && (
        <Txt variant="small" color={colors.bad} accessibilityLiveRegion="polite">
          Turn this on, or go back and add an airport permit, so passengers can find you.
        </Txt>
      )}
    </Screen>
  );
}
