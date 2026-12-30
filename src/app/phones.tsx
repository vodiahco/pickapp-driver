import { Platform } from 'react-native';

import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Card, Lines, SmallButton, Tile, Txt } from '@/components/ui';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

const thisPhone = Platform.select({ ios: 'iPhone', android: 'Android phone', default: 'Web browser' });

/** Not in the Figma file yet: built from the same parts as the other screens. */
export default function Phones() {
  const { state, dispatch } = useDriver();
  const tile = (
    <Tile color={colors.white}>
      <Icon name="mobile" />
    </Tile>
  );
  return (
    <Screen title="Your phones">
      <Txt variant="title">Where you’re logged in</Txt>
      <Txt color={colors.muted}>If you don’t know one of these, log it out.</Txt>
      <Card>
        {tile}
        <Lines title={thisPhone} note="This phone" noteColor={colors.good} />
      </Card>
      {state.otherDevices.map(({ installId, name, lastSeen }) => (
        <Card key={installId}>
          {tile}
          <Lines title={name} note={lastSeen} />
          <SmallButton title="Log out" label={`Log out ${name}`} onPress={() => dispatch({ type: 'removeDevice', installId })} />
        </Card>
      ))}
    </Screen>
  );
}
