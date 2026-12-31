import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { live } from '@/api/client';
import { NumberPad } from '@/components/number-pad';
import { Screen } from '@/components/screen';
import { Button, Gap, Question, Txt } from '@/components/ui';
import { homeFor, useStartAt } from '@/lib/navigation';
import { openWhatsApp } from '@/lib/whatsapp';
import { formatPhone } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { getState, sendCode, signIn } from '@/state/store';
import { colors, radius } from '@/theme';

const LENGTH = 6;

export default function Code() {
  const params = useLocalSearchParams<{ account?: string; wait?: string; testCode?: string }>();
  const existing = params.account === 'existing';
  const startAt = useStartAt();
  const { state } = useDriver();
  const [code, setCode] = useState('');
  const [seconds, setSeconds] = useState(Number(params.wait) || 0);
  const [testCode, setTestCode] = useState(params.testCode);
  useEffect(() => {
    if (seconds === 0) return;
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  const change = async (next: string) => {
    if (code.length === LENGTH) return;
    setCode(next);
    if (next.length < LENGTH) return;
    if (await signIn(next, existing)) startAt(homeFor(getState()));
    else setCode('');
  };
  const sendAgain = async () => {
    const sent = await sendCode();
    if (!sent) return;
    setCode('');
    setSeconds(sent.resendInSeconds);
    setTestCode(sent.testCode);
  };
  return (
    <View style={{ flex: 1 }}>
      <Screen open title="" progress={existing ? undefined : [2, 2]}>
        <Question title="Enter the 6-digit code">Sent on WhatsApp to +234 {formatPhone(state.phone)}.</Question>
        <View style={{ flexDirection: 'row', gap: 8 }} accessible accessibilityLabel={`Code, ${code.length} of ${LENGTH} digits entered`}>
          {Array.from({ length: LENGTH }, (_, i) => (
            <View key={i} style={[s.digit, i === code.length && s.active]}>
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
              Send a new code in {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
            </Txt>
          </View>
        ) : (
          <Button title="Send a new code" variant="text" onPress={sendAgain} />
        )}
        {(!live || !!testCode) && (
          <Txt variant="small" color={colors.muted} center>
            {testCode ? `Test mode: your code is ${testCode}.` : 'Sample version: any 6 digits work.'}
          </Txt>
        )}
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
    borderRadius: radius.control,
    backgroundColor: colors.fill,
  },
  active: { borderWidth: 2, borderColor: colors.ink, backgroundColor: colors.white },
  resend: { minHeight: 40, alignItems: 'center', justifyContent: 'center' },
});
