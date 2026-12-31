import { useRouter } from 'expo-router';

import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Button, Tile, Txt } from '@/components/ui';
import { SUPPORT_NUMBER } from '@/data/sample';
import { openWhatsApp } from '@/lib/whatsapp';
import { logOut } from '@/state/store';
import { colors } from '@/theme';

/** Not in the Figma file yet: built from the same parts as the other screens. */
export default function Suspended() {
  const router = useRouter();
  return (
    <Screen
      top={24}
      footer={
        <>
          <Button title="Message our team" whatsapp onPress={() => openWhatsApp(SUPPORT_NUMBER)} />
          <Button title="See your notifications" variant="secondary" onPress={() => router.push('/notifications')} />
          <Button title="Log out" variant="text" onPress={logOut} />
        </>
      }>
      <Tile color={colors.badSoft} width={64}>
        <Icon name="alert" color={colors.bad} />
      </Tile>
      <Txt variant="title">Your account is on hold</Txt>
      <Txt color={colors.muted}>Our team has stopped your driver account, so passengers can’t find or call you. Message us to sort it out.</Txt>
    </Screen>
  );
}
