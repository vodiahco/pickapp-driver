import { useRouter } from 'expo-router';
import { Fragment } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Avatar, VerifiedBadge } from '@/components/art';
import { Icon, type IconName } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Button, Card, Chevron, Divider, Lines, Tile, Txt } from '@/components/ui';
import { SUPPORT_NUMBER } from '@/data/sample';
import { stepRoutes, useStartAt } from '@/lib/navigation';
import { openWhatsApp } from '@/lib/whatsapp';
import { currentVehicle, planSummary, ratingText, unreadCount, workSummary } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { logOut } from '@/state/store';
import { colors, type } from '@/theme';

export default function Account() {
  const router = useRouter();
  const startAt = useStartAt();
  const { state } = useDriver();

  const { vehicle } = currentVehicle(state);
  const unread = unreadCount(state);

  const rows: { icon: IconName; title: string; note: string; onPress: () => void }[] = [
    { icon: 'car', title: state.vehicles.length > 1 ? 'Vehicles' : 'Vehicle', note: `${vehicle.model}, ${vehicle.plate}`, onPress: () => router.push('/vehicles') },
    ...(state.subscriptionRequired
      ? [{ icon: 'card' as const, title: 'Subscription', note: planSummary(state), onPress: () => router.push('/subscription') }]
      : []),
    { icon: 'plane', title: 'Where you work', note: workSummary(state), onPress: () => router.push(stepRoutes.work) },
    { icon: 'user', title: 'See your public profile', note: 'What passengers see', onPress: () => router.push('/profile') },
    { icon: 'star', title: 'Reviews', note: state.stats.reviews === 1 ? '1 review' : `${state.stats.reviews} reviews`, onPress: () => router.push('/reviews') },
    { icon: 'bell', title: 'Notifications', note: unread ? `${unread} new` : 'Nothing new', onPress: () => router.push('/notifications') },
    { icon: 'flag', title: 'Report a passenger', note: 'Abuse, non-payment or fake calls', onPress: () => router.push('/report') },
    { icon: 'mobile', title: 'Your phones', note: 'Where you’re logged in', onPress: () => router.push('/phones') },
    { icon: 'message', title: 'Message our team', note: 'Opens WhatsApp', onPress: () => openWhatsApp(SUPPORT_NUMBER) },
  ];

  const leave = async () => {
    await logOut();
    startAt('/');
  };

  return (
    <Screen tab>
      <Txt variant="title">Account</Txt>
      <Card onPress={() => router.push(stepRoutes.details)} label={`${state.details.fullName}. Edit your details`}>
        <Avatar size={56} uri={state.photoUri} />
        <View style={{ flex: 1, gap: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Txt style={[type.heading, { flexShrink: 1 }]}>{state.details.fullName}</Txt>
            <VerifiedBadge />
          </View>
          <Txt variant="small" color={colors.muted}>
            {ratingText(state.stats)}
          </Txt>
        </View>
        <Icon name="pencil" size={20} color={colors.muted} />
      </Card>
      <View>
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
      </View>
      <Button title="Log out" variant="text" onPress={leave} />
    </Screen>
  );
}

const s = StyleSheet.create({
  row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 12 },
});
