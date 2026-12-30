import { useRouter } from 'expo-router';

import { Screen } from '@/components/screen';
import { Button, Options, Question } from '@/components/ui';
import { useDriver } from '@/state/provider';

export default function Room() {
  const router = useRouter();
  const { state, dispatch } = useDriver();
  const { seats, bags } = state.vehicle;

  // A verified driver changes photos from the Documents tab, so this is their last screen.
  const goOn = () => (state.stage === 'verified' ? router.dismissAll() : router.push('/verify/photos'));

  return (
    <Screen title="Your vehicle" progress={[3, 3]} footer={<Button title="Save and continue" onPress={goOn} />}>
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
