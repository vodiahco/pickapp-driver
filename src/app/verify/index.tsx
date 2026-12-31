import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Button, Chevron, Gap, Lines, ListRow, Tile, Txt } from '@/components/ui';
import { stepRoute, useStartAt } from '@/lib/navigation';
import { allStepsDone, docOrder, nextStep, openVehicle, photoCount, stepDone, stepOrder, workSummary, type StepId } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { logOut } from '@/state/store';
import { colors, type } from '@/theme';

const steps: Record<StepId, { title: string; note: string }> = {
  details: { title: 'Your details', note: 'Name and profile photo' },
  identity: { title: 'Identity check', note: 'Licence, NIN and a selfie' },
  vehicle: { title: 'Your vehicle', note: 'Plate number, model and photos' },
  documents: { title: 'Vehicle documents', note: 'Vehicle licence, insurance and more' },
  work: { title: 'Where you work', note: 'Airports and local area' },
};

export default function Verify() {
  const router = useRouter();
  const startAt = useStartAt();
  const { state, act } = useDriver();
  const ready = allStepsDone(state);
  const next = nextStep(state);
  const car = openVehicle(state);
  const started = stepOrder.some((id) => stepDone(state, id));

  const summary: Record<StepId, string> = {
    details: state.details.fullName,
    identity: 'Licence, NIN and selfie added',
    vehicle: `${car.vehicle.model}, ${photoCount(car.photos)} photos`,
    documents: `${docOrder.length} documents added`,
    work: workSummary(state),
  };

  const send = async () => {
    if (await act({ type: 'sendForChecking' })) startAt('/status/checking');
  };

  return (
    <Screen
      top={16}
      footer={
        next && !ready ? (
          <Button
            title={started ? `Continue: ${steps[next].title.toLowerCase()}` : 'Start with your details'}
            onPress={() => router.push(stepRoute(state, next))}
          />
        ) : (
          <Button title="Send for checking" onPress={send} />
        )
      }>
      <Txt variant="title">{ready ? 'Ready to send' : 'Get verified to take calls'}</Txt>
      <Txt color={colors.muted}>
        {ready
          ? 'Check anything you want to change, then send it to our team.'
          : 'Five parts, one question at a time. You can stop and come back whenever you like.'}
      </Txt>
      <View
        style={{ flexDirection: 'row', gap: 8 }}
        accessible
        accessibilityLabel={`${stepOrder.filter((id) => stepDone(state, id)).length} of 5 steps done`}>
        {stepOrder.map((id) => (
          <View key={id} style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: stepDone(state, id) ? colors.brand : colors.line }} />
        ))}
      </View>
      <Gap />
      {stepOrder.map((id, index) => {
        const done = stepDone(state, id);
        const note = done ? summary[id] : steps[id].note;
        return (
          <ListRow key={id} onPress={() => router.push(stepRoute(state, id))} label={`${steps[id].title}, ${note}${done ? ', done' : ''}`}>
            <Tile round color={done ? colors.goodSoft : colors.fill}>
              {done ? <Icon name="check" color={colors.good} /> : <Txt style={type.code}>{index + 1}</Txt>}
            </Tile>
            <Lines title={steps[id].title} note={note} noteColor={done ? colors.good : colors.muted} />
            <Chevron />
          </ListRow>
        );
      })}
      <Button title="Log out" variant="text" onPress={logOut} />
    </Screen>
  );
}
