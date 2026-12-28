import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { NumberPad } from '@/components/number-pad';
import { Screen } from '@/components/screen';
import { Button, Gap, Txt } from '@/components/ui';
import { existingDriver } from '@/data/sample';
import { useStartAt } from '@/lib/navigation';
import { openWhatsApp } from '@/lib/whatsapp';
import { formatPhone } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors, radius } from '@/theme';

const LENGTH = 6;

export default function Code() {
  const { account } = useLocalSearchParams<{ account?: string }>();
  const startAt = useStartAt();
  const { state, dispatch } = useDriver();
  const [code, setCode] = useState('');
  const [seconds, setSeconds] = useState(24);

  useEffect(() => {
    if (seconds === 0) return;
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  const change = (next: string) => {
    setCode(next);
    if (next.length < LENGTH) return;
    // Sample version: every code is accepted. The real check belongs on the server.
    if (account === 'existing') {
      dispatch({ type: 'load', state: { ...existingDriver, phone: state.phone } });
      startAt('/home');
    } else {
      dispatch({ type: 'signIn' });
      startAt('/verify');
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <Screen open title="">
        <Txt variant="title">Enter the 6-digit code</Txt>
        <Txt color={colors.muted}>Sent on WhatsApp to +234 {formatPhone(state.phone)}.</Txt>
        <Gap />
        <View style={{ flexDirection: 'row', gap: 8 }} accessible accessibilityLabel={`Code, ${code.length} of ${LENGTH} digits entered`}>
          {Array.from({ length: LENGTH }, (_, i) => (
            <View key={i} style={[s.digit, i === code.length && { borderWidth: 2, borderColor: colors.ink }]}>
              <Txt variant="title" accessibilityRole="text">
                {code[i] ?? ''}
              </Txt>
            </View>
          ))}
        </View>
        <Gap />
        <Button title="Open WhatsApp" variant="secondary" onPress={() => openWhatsApp()} />
        {seconds > 0 ? (
          <View style={s.resend}>
            <Txt variant="small" color={colors.muted}>
              Send a new code in 0:{String(seconds).padStart(2, '0')}
            </Txt>
          </View>
        ) : (
          <Button title="Send a new code" variant="text" onPress={() => setSeconds(24)} />
        )}
        <Txt variant="small" color={colors.muted} center>
          Sample version: any 6 digits work.
        </Txt>
      </Screen>
      <NumberPad value={code} max={LENGTH} onChange={change} />
    </View>
  );
}

const s = StyleSheet.create({
  digit: {
    flex: 1,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.control,
    backgroundColor: colors.white,
  },
  resend: { minHeight: 40, alignItems: 'center', justifyContent: 'center' },
});
