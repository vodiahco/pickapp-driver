import { useRouter } from 'expo-router';
import { useState } from 'react';

import { Screen } from '@/components/screen';
import { Button, Field, Question } from '@/components/ui';
import { formatPlate, isPlate, openVehicle } from '@/state/driver';
import { useDriver } from '@/state/provider';

export default function Plate() {
  const router = useRouter();
  const { state, act } = useDriver();
  const [plate, setPlate] = useState(openVehicle(state).vehicle.plate);

  const taken = state.vehicles.some((v) => v.id !== state.openVehicle && v.vehicle.plate === plate);

  const save = async () => {
    await act({ type: 'setVehicle', vehicle: { plate } });
    router.push('/verify/car');
  };

  return (
    <Screen
      title="Your vehicle"
      progress={[1, 4]}
      footer={<Button title="Save and continue" disabled={!isPlate(plate) || taken} onPress={save} />}>
      <Question title="What’s your plate number?">Passengers use it to find your car at the airport.</Question>
      <Field
        label="Plate number"
        value={plate}
        onChangeText={(text) => setPlate(formatPlate(text))}
        error={taken ? 'You’ve already added this vehicle' : isPlate(plate) ? undefined : 'Use the format ABC-123DE'}
        autoCapitalize="characters"
        autoCorrect={false}
        autoFocus
      />
    </Screen>
  );
}
