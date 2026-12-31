import { useRouter } from 'expo-router';

import { Choices } from '@/components/choices';
import { Screen } from '@/components/screen';
import { Button, Question } from '@/components/ui';
import { relationships } from '@/data/labels';
import { DRAFT, openVehicle } from '@/state/driver';
import { useDriver } from '@/state/provider';

export default function RelationshipScreen() {
  const router = useRouter();
  const { state, act } = useDriver();
  const { id, relationship } = openVehicle(state);
  const save = async () => {
    // Everything about the vehicle is known now, and its photos need a saved vehicle to belong to.
    if (id !== DRAFT || (await act({ type: 'saveVehicle' }))) router.replace('/verify/photos');
  };

  return (
    <Screen
      title="Your vehicle"
      progress={[4, 4]}
      footer={<Button title="Save and continue" disabled={!relationship} onPress={save} />}>
      <Question title="Whose car is it?">More than one driver can use the same car. We check each of them.</Question>
      <Choices
        label="Whose car is it"
        options={relationships}
        value={relationship}
        onChange={(value) => act({ type: 'setRelationship', relationship: value })}
      />
    </Screen>
  );
}
