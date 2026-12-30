import { useRouter } from 'expo-router';

import { Screen } from '@/components/screen';
import { Button, Options, Question } from '@/components/ui';
import { openVehicle } from '@/state/driver';
import { useDriver } from '@/state/provider';

export default function Room() {
  const router = useRouter();
  const { state, dispatch } = useDriver();
  const { status, vehicle } = openVehicle(state);
  const { seats, bags } = vehicle;
  const adding = status === 'adding';

  // For a vehicle that is already approved, this is the last screen.
  const goOn = () => (adding ? router.push('/verify/relationship') : router.dismissTo({ pathname: '/vehicles/[id]', params: { id: state.openVehicle } }));

  return (
    <Screen title="Your vehicle" progress={adding ? [3, 4] : undefined} footer={<Button title={adding ? 'Save and continue' : 'Save'} onPress={goOn} />}>
      <Question title="How much room do you have?">This helps groups and people with lots of luggage choose you.</Question>
      <Options
        label="Passenger seats"
        options={['4', '5', '6', '7', '8']}
        value={seats}
        onChange={(value) => dispatch({ type: 'setVehicle', vehicle: { seats: value } })}
      />
      <Options
        label="Large bags that fit"
        options={['1', '2', '3', '4', '5+']}
        value={bags}
        onChange={(value) => dispatch({ type: 'setVehicle', vehicle: { bags: value } })}
      />
    </Screen>
  );
}
