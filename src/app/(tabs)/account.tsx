import { useRouter } from 'expo-router';
import { Fragment } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/art';
import { Icon, type IconName } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Button, Card, Chevron, Divider, Lines, Tile, Txt } from '@/components/ui';
import { newDriver, sampleStats, SUPPORT_NUMBER } from '@/data/sample';
import { useStartAt } from '@/lib/navigation';
import { openWhatsApp } from '@/lib/whatsapp';
import { workSummary } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors, type } from '@/theme';

export default function Account() {
  const router = useRouter();
  const startAt = useStartAt();
  const { state, dispatch } = useDriver();

  const rows: { icon: IconName; title: string; note: string; onPress: () => void }[] = [
    { icon: 'car', title: 'Vehicle', note: `${state.vehicle.model}, ${state.vehicle.plate}`, onPress: () => router.push('/verify/vehicle') },
    { icon: 'plane', title: 'Where you work', note: workSummary(state), onPress: () => router.push('/verify/work') },
    { icon: 'user', title: 'See your public profile', note: 'What passengers see', onPress: () => router.push('/profile') },
    { icon: 'star', title: 'Reviews', note: `${sampleStats.reviews} reviews`, onPress: () => router.push('/reviews') },
    { icon: 'message', title: 'Message our team', note: 'Opens WhatsApp', onPress: () => openWhatsApp(SUPPORT_NUMBER) },
  ];

  const logOut = () => {
    startAt('/');
    dispatch({ type: 'load', state: newDriver });
  };

  return (
    <Screen tab>
      <Txt variant="title">Account</Txt>
      <Card style={{ padding: 16 }} onPress={() => router.push('/verify/details')} label={`${state.details.fullName}. Edit your details`}>
        <Avatar size={56} uri={state.photoUri} />
        <View style={{ flex: 1, gap: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Txt style={[type.heading, { flexShrink: 1 }]}>{state.details.fullName}</Txt>
            <Icon name="shield" size={20} color={colors.good} />
          </View>
          <Txt variant="small" color={colors.muted}>
            {sampleStats.rating} rating, {sampleStats.totalPickups} pickups
          </Txt>
        </View>
        <Icon name="pencil" size={20} color={colors.muted} />
      </Card>
      <Card style={{ flexDirection: 'column', alignItems: 'stretch', gap: 0, paddingVertical: 4, paddingHorizontal: 16 }}>
        {rows.map(({ icon, title, note, onPress }, index) => (
          <Fragment key={title}>
            {index > 0 && <Divider />}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${title}, ${note}`}
              onPress={onPress}
              style={({ pressed }) => [s.row, pressed && { opacity: 0.6 }]}>
              <Tile>
                <Icon name={icon} />
              </Tile>
              <Lines title={title} note={note} />
              <Chevron />
            </Pressable>
          </Fragment>
        ))}
      </Card>
      <Button title="Log out" variant="text" onPress={logOut} />
    </Screen>
  );
}

const s = StyleSheet.create({
  row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 12 },
});
