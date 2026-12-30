import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { Icon } from '@/components/icon';
import { Fact } from '@/components/rows';
import { Screen } from '@/components/screen';
import { Button, Card, Divider, Notice, Txt } from '@/components/ui';
import { plans } from '@/data/sample';
import type { SubscriptionPlan } from '@/models';
import { hasLivePlan } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

const price = ({ priceNaira, interval }: SubscriptionPlan) =>
  priceNaira === null ? 'To be confirmed' : `NGN ${priceNaira.toLocaleString('en-NG')} a ${interval}`;

const trial = ({ trialDays }: SubscriptionPlan) => (trialDays === null ? 'Length to be confirmed' : `${trialDays} days`);

/** Not in the Figma file yet: built from the same parts as the other screens. No payment is taken. */
export default function Subscription() {
  const router = useRouter();
  const { state, dispatch } = useDriver();
  const { subscription } = state;
  const live = hasLivePlan(state);
  const cancelled = !!subscription?.cancelAtPeriodEnd;
  const plan = plans.find((p) => p.code === subscription?.plan) ?? plans[0];
  const ends = subscription?.currentPeriodEnd;
  const period = subscription?.status === 'trialing' ? 'free trial' : 'paid time';

  const footer = !live ? (
    <Button
      title="Start free trial"
      onPress={() => {
        dispatch({ type: 'startSubscription', plan: plan.code });
        router.back();
      }}
    />
  ) : cancelled ? (
    <Button title="Keep my plan" onPress={() => dispatch({ type: 'setCancelAtPeriodEnd', cancel: false })} />
  ) : (
    <Button title="Cancel plan" variant="text" onPress={() => dispatch({ type: 'setCancelAtPeriodEnd', cancel: true })} />
  );

  return (
    <Screen title="Subscription" footer={footer}>
      <Txt variant="title">{!live ? 'Get found by passengers' : cancelled ? 'Your plan is cancelled' : 'You’re on the free trial'}</Txt>
      <Txt color={colors.muted}>
        {!live
          ? 'Passengers can only find drivers who have a plan.'
          : cancelled
            ? `You’re listed until your ${period} ends${ends ? ` on ${ends}` : ''}. After that, passengers can’t find you.`
            : 'Passengers can find you when you’re available.'}
      </Txt>
      <Card style={{ flexDirection: 'column', alignItems: 'stretch' }}>
        <Txt variant="heading">{plan.name}</Txt>
        <Fact label="Price" value={price(plan)} />
        <Fact label="Free trial" value={trial(plan)} />
        <Divider />
        {plan.features.map((feature) => (
          <View key={feature} style={{ flexDirection: 'row', gap: 8 }}>
            <Icon name="check" color={colors.good} />
            <Txt style={{ flex: 1 }}>{feature}</Txt>
          </View>
        ))}
      </Card>
      <Notice icon="alert">Sample version: the price isn’t set yet, and nothing is charged.</Notice>
    </Screen>
  );
}
