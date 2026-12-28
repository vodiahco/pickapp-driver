import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { NumberPad } from '@/components/number-pad';
import { Screen } from '@/components/screen';
import { Button, Gap, Txt } from '@/components/ui';
import { formatPhone, isPhone } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors, radius } from '@/theme';

export default function Phone() {
  const router = useRouter();
  const { account } = useLocalSearchParams<{ account?: string }>();
  const { state, dispatch } = useDriver();
  const complete = state.phone.length === 10;

  return (
    <View style={{ flex: 1 }}>
      <Screen open title="">
        <Txt variant="title">Your WhatsApp number</Txt>
        <Txt color={colors.muted}>Passengers will call you on this number, so use the one you answer.</Txt>
        <Gap />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={s.box}>
            <Txt variant="label">NG +234</Txt>
          </View>
          <View style={[s.box, s.number]} accessible accessibilityLabel={`Phone number, ${formatPhone(state.phone) || 'empty'}`}>
            <Txt color={state.phone ? colors.ink : colors.muted}>{formatPhone(state.phone) || '800 000 0000'}</Txt>
          </View>
        </View>
        {complete && !isPhone(state.phone) && (
          <Txt variant="small" color={colors.bad}>
            Leave out the first 0. The number should start with 7, 8 or 9.
          </Txt>
        )}
        <Gap />
        <Button
          title="Send code on WhatsApp"
          disabled={!isPhone(state.phone)}
          onPress={() => router.push({ pathname: '/code', params: { account } })}
        />
      </Screen>
      <NumberPad value={state.phone} max={10} onChange={(phone) => dispatch({ type: 'setPhone', phone })} />
    </View>
  );
}

const s = StyleSheet.create({
  box: {
    height: 54,
    paddingHorizontal: 14,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.control,
    backgroundColor: colors.white,
  },
  number: { flex: 1, borderWidth: 2, borderColor: colors.ink, paddingHorizontal: 16 },
});
