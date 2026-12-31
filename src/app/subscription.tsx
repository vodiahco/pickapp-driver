import { View } from 'react-native';

import { Icon } from '@/components/icon';
import { Fact } from '@/components/rows';
import { Screen } from '@/components/screen';
import { Button, Card, Divider, Txt } from '@/components/ui';
import { SUPPORT_NUMBER } from '@/data/sample';
import { openWhatsApp } from '@/lib/whatsapp';
import type { UserSubscription } from '@/models';
import { hasLivePlan } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

const listed = ['Listed at airports where you have a permit', 'Shown to people nearby', 'Passengers call you on WhatsApp'];

/** The heading, the line under it and the name for the end date. */
function describe({ status, cancelAtPeriodEnd }: UserSubscription): [title: string, text: string, date: string] {
  if (cancelAtPeriodEnd) return ['Your subscription is ending', 'You’re listed until it ends. After that, passengers can’t find you.', 'Ends on'];
  if (status === 'pastDue') return ['Your payment didn’t go through', 'You’re still listed for now. Message our team if you need help.', 'Listed until'];
  if (status === 'trialing') return ['You’re on a free trial', 'Passengers can find you when you’re available.', 'Trial ends on'];
  return ['Your subscription is active', 'Passengers can find you when you’re available.', 'Renews on'];
}

/**
 * Shows the status only. Apple doesn't allow a price, a pay button or a link to pay outside the
 * App Store here, so drivers pay with Paystack on a PickApp web page instead.
 * Not in the Figma file yet: built from the same parts as the other screens.
 */
export default function Subscription() {
  const { state } = useDriver();
  const subscription = hasLivePlan(state) ? state.subscription : null;
  const [title, text, date] = subscription
    ? describe(subscription)
    : ['Your subscription isn’t active', 'Passengers can’t find you until it is.', ''];

  return (
    <Screen
      title="Subscription"
      footer={<Button title="Message our team" variant="secondary" whatsapp onPress={() => openWhatsApp(SUPPORT_NUMBER)} />}>
      <Txt variant="title">{title}</Txt>
      <Txt color={colors.muted}>{text}</Txt>
      <Card style={{ flexDirection: 'column', alignItems: 'stretch' }}>
        {subscription && (
          <>
            <Fact label="Plan" value={subscription.plan} />
            {subscription.currentPeriodEnd && <Fact label={date} value={subscription.currentPeriodEnd} />}
            <Divider />
          </>
        )}
        <Txt variant="label">With an active subscription</Txt>
        {listed.map((line) => (
          <View key={line} style={{ flexDirection: 'row', gap: 8 }}>
            <Icon name="check" color={subscription ? colors.good : colors.muted} />
            <Txt style={{ flex: 1 }}>{line}</Txt>
          </View>
        ))}
      </Card>
    </Screen>
  );
}
