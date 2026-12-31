import { useRouter, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Button, Card, Tile, Txt } from '@/components/ui';
import { homeFor, useStartAt } from '@/lib/navigation';
import type { NotificationType } from '@/models';
import { unreadCount } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

/** The icon for each kind, and the screen it opens. */
const kinds: Record<NotificationType, { icon: IconName; href?: Href }> = {
  newReview: { icon: 'star', href: '/reviews' },
  documentApproved: { icon: 'shield', href: '/vehicles' },
  documentRejected: { icon: 'alert', href: '/documents' },
  documentExpiring: { icon: 'file', href: '/documents' },
  accountWarning: { icon: 'alert' },
  subscriptionActive: { icon: 'card', href: '/subscription' },
  subscriptionEnding: { icon: 'card', href: '/subscription' },
  paymentFailed: { icon: 'card', href: '/subscription' },
  reportClosed: { icon: 'flag', href: '/calls' },
};
const tabs: Href[] = ['/documents', '/calls'];

/** Not in the Figma file yet: built from the same parts as the other screens. */
export default function Notifications() {
  const router = useRouter();
  const startAt = useStartAt();
  const { state, act } = useDriver();
  const unread = unreadCount(state);

  const open = (id: string, href?: Href) => {
    act({ type: 'readNotification', id });
    if (!href) return;
    // Only a verified driver has the tabs.
    if (state.stage !== 'verified') startAt(homeFor(state));
    else if (tabs.includes(href)) router.dismissTo(href);
    else router.push(href);
  };

  return (
    <Screen
      title="Notifications"
      footer={
        <>
          {unread > 0 && <Button title="Mark all as read" variant="text" onPress={() => act({ type: 'readAllNotifications' })} />}
          <Button title="Choose what we send you" variant="secondary" onPress={() => router.push('/notifications/settings')} />
        </>
      }>
      <Txt variant="title">{unread ? `${unread} new` : 'Nothing new'}</Txt>
      {state.notifications.map(({ id, type, title, body, when, read }) => {
        const { icon, href } = kinds[type] ?? { icon: 'bell' };
        return (
          <Card
            key={id}
            label={`${read ? '' : 'New. '}${title}. ${body} ${when}`}
            onPress={() => open(id, href)}
            style={{ alignItems: 'flex-start' }}>
            <Tile color={colors.white}>
              <Icon name={icon} />
            </Tile>
            <View style={{ flex: 1, gap: 4 }}>
              <Txt variant="label">{title}</Txt>
              <Txt variant="small" color={colors.muted}>
                {body}
              </Txt>
              <Txt variant="small" color={colors.muted}>
                {when}
              </Txt>
            </View>
            {!read && <View style={s.dot} />}
          </Card>
        );
      })}
    </Screen>
  );
}

const s = StyleSheet.create({ dot: { width: 10, height: 10, marginTop: 6, borderRadius: 5, backgroundColor: colors.brand } });
