import { useEffect } from 'react';

import { Icon } from '@/components/icon';
import { CheckRow } from '@/components/rows';
import { Screen } from '@/components/screen';
import { Button, Gap, Tile, Txt } from '@/components/ui';
import { SUPPORT_NUMBER } from '@/data/sample';
import { homeFor, useStartAt } from '@/lib/navigation';
import { openWhatsApp } from '@/lib/whatsapp';
import { useDriver } from '@/state/provider';
import { logOut } from '@/state/store';
import { colors } from '@/theme';

export default function Checking() {
  const { state } = useDriver();
  const startAt = useStartAt();
  const { stage } = state;

  useEffect(() => {
    // Only the result of the check should move the driver on.
    if (stage === 'verified') startAt('/status/approved');
    else if (stage !== 'checking' && state.signedIn) startAt(homeFor({ stage }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  return (
    <Screen
      top={24}
      footer={
        <>
          <Button title="Message our team" variant="secondary" onPress={() => openWhatsApp(SUPPORT_NUMBER)} />
          <Button title="Log out" variant="text" onPress={logOut} />
        </>
      }>
      <Tile width={64}>
        <Icon name="clock" />
      </Tile>
      <Txt variant="title">We’re checking your documents</Txt>
      <Txt color={colors.muted}>
        Most checks finish within one working day. We’ll message you on WhatsApp, so you can close the app.
      </Txt>
      <Gap />
      {state.checks.map((check) => (
        <CheckRow key={check.id + check.airport} check={check} />
      ))}
    </Screen>
  );
}
