import { View } from 'react-native';

import { Avatar } from '@/components/art';
import { Icon } from '@/components/icon';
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
      <Card style={{ padding: 16 }}>
        <Avatar size={84} uri={state.photoUri} />
        <View style={{ flex: 1, gap: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Txt variant="title" style={{ flexShrink: 1 }}>
              {state.details.displayName}
            </Txt>
            <Icon name="shield" color={colors.good} />
          </View>
          <Txt variant="small" color={colors.good}>
            Verified driver
          </Txt>
          <Txt variant="small" color={colors.muted}>
            {sampleStats.rating} rating, {sampleStats.totalPickups} pickups
          </Txt>
        </View>
      </Card>
      <Card style={{ flexDirection: 'column', alignItems: 'stretch', padding: 16 }}>
        <Fact label="Vehicle" value={`${vehicle.colour} ${vehicle.model}`} />
        <Fact label="Plate number" value={vehicle.plate} />
        <Fact label="Passenger seats" value={vehicle.seats} />
        <Fact label="Large bags" value={vehicle.bags} />
        <Fact label="Works at" value={workSummary(state)} />
      </Card>
      <Notice icon="shield">Passengers never see your NIN, licence or vehicle documents.</Notice>
    </Screen>
  );
}
