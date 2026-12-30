import { useRouter } from 'expo-router';

import { Choices } from '@/components/choices';
import { Screen } from '@/components/screen';
import { Button, Question } from '@/components/ui';
import { relationships } from '@/data/labels';
import { openVehicle } from '@/state/driver';
import { useDriver } from '@/state/provider';

export default function RelationshipScreen() {
  const router = useRouter();
  const { state, dispatch } = useDriver();
  const { relationship } = openVehicle(state);

  return (
    <Screen
      title="Your vehicle"
      progress={[4, 4]}
      footer={<Button title="Save and continue" disabled={!relationship} onPress={() => router.push('/verify/photos')} />}>
      <Question title="Whose car is it?">More than one driver can use the same car. We check each of them.</Question>
      <Choices
        label="Whose car is it"
        options={relationships}
        value={relationship}
        onChange={(value) => dispatch({ type: 'setRelationship', relationship: value })}
      />
    </Screen>
  );
}
