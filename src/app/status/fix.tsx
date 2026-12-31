import { useRouter } from 'expo-router';

import { live } from '@/api/client';
import { Icon } from '@/components/icon';
import { CheckRow } from '@/components/rows';
import { Screen } from '@/components/screen';
import { Button, Gap, Tile, Txt } from '@/components/ui';
import { SUPPORT_NUMBER } from '@/data/sample';
import { useStartAt } from '@/lib/navigation';
import { openWhatsApp } from '@/lib/whatsapp';
import type { Check } from '@/models';
import { currentVehicle, DRAFT } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { logOut } from '@/state/store';
import { colors } from '@/theme';

export default function Fix() {
  const router = useRouter();
  const { state, act } = useDriver();
  const startAt = useStartAt();
  const wrong = state.checks.filter(({ status }) => status === 'rejected');
  const others = state.checks.filter(({ status }) => status !== 'rejected');
  const vehicle = currentVehicle(state);

  const fix = async ({ id, airport }: Check) => {
    if (!live) {
      // The sample version skips the second check.
      await act({ type: 'replaceRejected' });
      return startAt('/status/approved');
    }
    if (id === 'licenceFront') return router.push('/verify/licence/front');
    if (id === 'licenceBack') return router.push('/verify/licence/back');
    if (id === 'selfie') return router.push('/verify/nin');
    if (id === 'faanPermit') return router.push({ pathname: '/verify/permit/[code]', params: { code: airport ?? '', only: 'yes' } });
    await act({ type: 'openVehicle', id: vehicle.id });
    if (id !== 'vehicle') return router.push({ pathname: '/verify/document/[id]', params: { id } });
    // A vehicle we turned down has to be added again.
    if (vehicle.id === DRAFT || (await act({ type: 'restartVehicle' }))) router.push('/verify/plate');
  };

  return (
    <Screen
      top={24}
      footer={
        <>
          {wrong[0] && <Button title="Fix it now" onPress={() => fix(wrong[0])} />}
          <Button title="Message our team" variant="text" onPress={() => openWhatsApp(SUPPORT_NUMBER)} />
        </>
      }>
      <Tile color={colors.badSoft} width={64}>
        <Icon name="alert" color={colors.bad} />
      </Tile>
      <Txt variant="title">{wrong.length > 1 ? `${wrong.length} things need your attention` : 'One thing needs your attention'}</Txt>
      <Txt color={colors.muted}>Passengers can’t find you until this is done. Replace what’s below and we’ll check it again.</Txt>
      <Gap />
      {wrong.map((check) => (
        <CheckRow key={check.id + check.airport} check={check} action={check.id === 'vehicle' ? 'Add again' : 'Replace'} onAction={() => fix(check)} />
      ))}
      {others.length > 0 && (
        <>
          <Gap />
          <Txt variant="heading">Everything else</Txt>
          {others.map((check) => (
            <CheckRow key={check.id + check.airport} check={check} />
          ))}
        </>
      )}
      <Button title="Log out" variant="text" onPress={logOut} />
    </Screen>
  );
}
