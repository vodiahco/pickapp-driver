import { useRouter } from 'expo-router';
import { useState } from 'react';

import { Screen } from '@/components/screen';
import { Button, Options, Question } from '@/components/ui';
import { homeFor, useStartAt } from '@/lib/navigation';
import { DRAFT, openVehicle } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { getState } from '@/state/store';

export default function Room() {
  const router = useRouter();
  const startAt = useStartAt();
  const { state, act } = useDriver();
  const { id, status, vehicle } = openVehicle(state);
  const [seats, setSeats] = useState(vehicle.seats);
  const [bags, setBags] = useState(vehicle.bags);
  const adding = status === 'adding';
  const save = async () => {
    if (!(await act({ type: 'setVehicle', vehicle: { seats, bags } }))) return;
    const { stage } = getState();
    if (adding) router.push(id === DRAFT ? '/verify/relationship' : '/verify/photos');
    // For a vehicle that is already approved, this is the last screen.
    else if (stage === 'verified') router.dismissTo({ pathname: '/vehicles/[id]', params: { id } });
    else startAt(homeFor({ stage }));
  };

  return (
    <Screen title="Your vehicle" progress={adding ? [3, 4] : undefined} footer={<Button title={adding ? 'Save and continue' : 'Save'} onPress={save} />}>
      <Question title="How much room do you have?">This helps groups and people with lots of luggage choose you.</Question>
      <Options
        label="Passenger seats"
        options={['4', '5', '6', '7', '8']}
        value={seats}
        onChange={setSeats}
      />
      <Options
        label="Large bags that fit"
        options={['1', '2', '3', '4', '5+']}
        value={bags}
        onChange={setBags}
      />
    </Screen>
  );
}
