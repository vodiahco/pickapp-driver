import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { Choices } from '@/components/choices';
import { Screen } from '@/components/screen';
import { Button, Notice, Txt } from '@/components/ui';
import type { PassengerReason } from '@/models';
import { useDriver } from '@/state/provider';

const reasons: Record<PassengerReason, string> = {
  abuse: 'Threats, harassment or abuse',
  unsafe: 'Unsafe behaviour',
  didNotPay: 'Didn’t pay what we agreed',
  noShow: 'Didn’t show up',
  prankCalls: 'Fake or prank calls',
  other: 'Something else',
};

export default function WhatHappened() {
  const router = useRouter();
  const { call: id } = useLocalSearchParams<{ call: string }>();
  const call = useDriver().state.calls.find((c) => c.id === id);
  const [reason, setReason] = useState<PassengerReason | null>(null);

  if (!call) return <Redirect href="/" />;

  return (
    <Screen
      title="Report a passenger"
      progress={[1, 2]}
      footer={
        <Button
          title="Continue"
          disabled={!reason}
          onPress={() => reason && router.push({ pathname: '/report/[call]/details', params: { call: id, reason } })}
        />
      }>
      <Txt variant="title">What happened with {call.passenger}?</Txt>
      <Choices label="What happened" options={reasons} value={reason} onChange={setReason} />
      <Notice icon="alert" bad>
        If you’re in danger now, call 112 first.
      </Notice>
    </Screen>
  );
}
