import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { Choices } from '@/components/choices';
import { Screen } from '@/components/screen';
import { Button, Txt } from '@/components/ui';
import type { ReviewReason } from '@/models';
import { useDriver } from '@/state/provider';

const reasons: Record<ReviewReason, string> = {
  abuse: 'Abusive or threatening',
  untrue: 'Not true',
  privateDetails: 'Shares private details',
  scam: 'Spam or a scam',
  other: 'Something else',
};

export default function ReportReview() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, act } = useDriver();
  const [reason, setReason] = useState<ReviewReason | null>(null);

  if (!state.reviews.some((review) => review.id === id)) return <Redirect href="/" />;

  const send = async () => {
    if (!reason || !(await act({ type: 'sendReport', report: { about: 'review', review: id, reason } }))) return;
    router.dismissAll();
    router.push('/report-sent');
  };

  return (
    <Screen title="Report a review" footer={<Button title="Send report" disabled={!reason} onPress={send} />}>
      <Txt variant="title">What’s wrong with it?</Txt>
      <Choices label="What’s wrong with it" options={reasons} value={reason} onChange={setReason} />
    </Screen>
  );
}
