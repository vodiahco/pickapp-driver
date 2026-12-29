import { View } from 'react-native';

import { Avatar, VerifiedBadge } from '@/components/art';
import { PhotoStrip } from '@/components/vehicle-photos';
import { Fact } from '@/components/rows';
import { Screen } from '@/components/screen';
import { Card, Notice, Txt } from '@/components/ui';
import { sampleStats } from '@/data/sample';
import { workSummary } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

/** Not in the Figma file yet: a simple version built from the same parts. */
export default function Profile() {
  const { state } = useDriver();
  const { vehicle } = state;
  return (
    <Screen title="Your public profile">
      <Card>
        <Avatar size={84} uri={state.photoUri} />
        <View style={{ flex: 1, gap: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Txt variant="title" style={{ flexShrink: 1 }}>
              {state.details.displayName}
            </Txt>
            <VerifiedBadge size={24} />
          </View>
          <Txt variant="small" color={colors.brandDeep}>
            Verified driver
          </Txt>
          <Txt variant="small" color={colors.muted}>
            {sampleStats.rating} rating, {sampleStats.totalPickups} pickups
          </Txt>
        </View>
      </Card>
      <Card style={{ flexDirection: 'column', alignItems: 'stretch' }}>
        <Fact label="Vehicle" value={`${vehicle.colour} ${vehicle.model}`} />
        <Fact label="Plate number" value={vehicle.plate} />
        <Fact label="Passenger seats" value={vehicle.seats} />
        <Fact label="Large bags" value={vehicle.bags} />
        <Fact label="Works at" value={workSummary(state)} />
      </Card>
      <PhotoStrip photos={state.photos} />
      <Notice icon="shield">Passengers never see your NIN, licence or vehicle documents.</Notice>
    </Screen>
  );
}
