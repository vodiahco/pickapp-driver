import { Screen } from '@/components/screen';
import { Button, Card, Lines, Options, Question, Toggle } from '@/components/ui';
import { services } from '@/data/labels';
import { cities } from '@/data/sample';
import { useFinishStep } from '@/lib/navigation';
import type { ExtraService } from '@/models';
import { servicesComplete } from '@/state/driver';
import { useDriver } from '@/state/provider';

/** Not in the Figma file yet: built from the same parts as the other screens. */
export default function Services() {
  const { state, dispatch } = useDriver();
  const finish = useFinishStep('work');
  const ok = servicesComplete(state);
  const total = state.airports.length + 3;

  return (
    <Screen title="Where you work" progress={[total, total]} footer={<Button title="Save and continue" disabled={!ok} onPress={finish} />}>
      <Question title="Do you offer anything else?">Passengers can look for these too. Leave them off if you don’t.</Question>
      {(Object.keys(services) as ExtraService[]).map((id) => (
        <Card key={id} style={{ padding: 14 }}>
          <Lines title={services[id].title} note={services[id].note} />
          <Toggle
            label={services[id].title}
            value={state.services.includes(id)}
            onChange={(on) => dispatch({ type: 'setService', service: id, on })}
          />
        </Card>
      ))}
      {state.services.length > 1 && (
        <Options
          label="Which city do you offer this in?"
          options={cities}
          value={state.city}
          onChange={(city) => dispatch({ type: 'setCity', city })}
        />
      )}
    </Screen>
  );
}
