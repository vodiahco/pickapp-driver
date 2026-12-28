import { useEffect } from 'react';

import { Icon } from '@/components/icon';
import { DocumentRow } from '@/components/rows';
import { Screen } from '@/components/screen';
import { Button, Gap, Tile, Txt } from '@/components/ui';
import { SUPPORT_NUMBER } from '@/data/sample';
import { useStartAt } from '@/lib/navigation';
import { openWhatsApp } from '@/lib/whatsapp';
import type { ReviewId } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

const items: { id: ReviewId; title: string }[] = [
  { id: 'licence', title: 'Driver’s licence' },
  { id: 'selfie', title: 'Selfie' },
  { id: 'vehicleLicence', title: 'Vehicle licence' },
  { id: 'insurance', title: 'Insurance certificate' },
  { id: 'roadworthiness', title: 'Roadworthiness' },
];

export default function Checking() {
  const { state } = useDriver();
  const startAt = useStartAt();
  const rejected = state.stage === 'fix';

  useEffect(() => {
    if (rejected) startAt('/status/fix');
    // Only the result of the check should move the driver on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rejected]);

  return (
    <Screen
      top={24}
      footer={<Button title="Message our team" variant="secondary" onPress={() => openWhatsApp(SUPPORT_NUMBER)} />}>
      <Tile color={colors.ink} width={64}>
        <Icon name="clock" color={colors.brand} />
      </Tile>
      <Txt variant="title">We’re checking your documents</Txt>
      <Txt color={colors.muted}>
        Most checks finish within one working day. We’ll message you on WhatsApp, so you can close the app.
      </Txt>
      <Gap />
      {items.map(({ id, title }) => {
        const approved = state.review[id] === 'approved';
        return (
          <DocumentRow
            key={id}
            title={title}
            note={approved ? 'Approved' : 'Being checked'}
            tone={approved ? 'good' : 'muted'}
            end={approved ? 'check' : 'clock'}
          />
        );
      })}
    </Screen>
  );
}
