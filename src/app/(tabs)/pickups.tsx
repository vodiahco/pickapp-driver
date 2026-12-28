import { useRouter } from 'expo-router';
import { Fragment } from 'react';

import { PickupRow } from '@/components/rows';
import { Screen } from '@/components/screen';
import { Gap, Txt } from '@/components/ui';
import { useDriver } from '@/state/provider';

export default function Pickups() {
  const router = useRouter();
  const { pickups } = useDriver().state;
  const days = [...new Set(pickups.map((p) => p.day))];

  return (
    <Screen tab>
      <Txt variant="title">Pickups</Txt>
      {days.map((day, index) => (
        <Fragment key={day}>
          {index > 0 && <Gap />}
          <Txt variant="heading">{day}</Txt>
          {pickups
            .filter((p) => p.day === day)
            .map((pickup) => (
              <PickupRow key={pickup.id} pickup={pickup} onPress={() => router.push(`/pickup/${pickup.id}`)} />
            ))}
        </Fragment>
      ))}
    </Screen>
  );
}
