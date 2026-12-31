import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import type { SentCode } from '@/api/live';
import { NumberPad } from '@/components/number-pad';
import { Screen } from '@/components/screen';
import { Button, Gap, Question, Txt } from '@/components/ui';
import { formatPhone, isPhone } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { sendCode } from '@/state/store';
import { colors, radius } from '@/theme';

/** What the code screen needs to know about the code that was sent. */
export const codeParams = ({ resendInSeconds, testCode }: SentCode) => ({ wait: resendInSeconds, ...(testCode && { testCode }) });

/** The WhatsApp number and its number pad. Signing up and logging in each put their own words around it. */
export function PhoneForm({
  title,
  body,
  button,
  onSubmit,
  progress,
  children,
}: {
  title: string;
  body: string;
  button: string;
  /** Runs once the code is on its way. */
  onSubmit: (sent: SentCode) => void;
  progress?: [step: number, total: number];
  children?: ReactNode;
}) {
  const { state, act } = useDriver();
  const { phone } = state;
  const submit = async () => {
    const sent = await sendCode();
    if (sent) onSubmit(sent);
  };

  return (
    <View style={{ flex: 1 }}>
      <Screen open title="" progress={progress}>
        <Question title={title}>{body}</Question>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={s.box}>
            <Txt variant="label">NG +234</Txt>
          </View>
          <View style={[s.box, s.number]} accessible accessibilityLabel={`Phone number, ${formatPhone(phone) || 'empty'}`}>
            <Txt color={phone ? colors.ink : colors.muted}>{formatPhone(phone) || '800 000 0000'}</Txt>
          </View>
        </View>
        {phone.length === 10 && !isPhone(phone) && (
          <Txt variant="small" color={colors.bad}>
            Leave out the first 0. The number should start with 7, 8 or 9.
          </Txt>
        )}
        <Gap />
        <Button title={button} disabled={!isPhone(phone)} onPress={submit} />
        {children}
      </Screen>
      <NumberPad value={phone} max={10} onChange={(next) => act({ type: 'setPhone', phone: next })} />
    </View>
  );
}

const s = StyleSheet.create({
  box: {
    height: 54,
    paddingHorizontal: 14,
    justifyContent: 'center',
    borderRadius: radius.control,
    backgroundColor: colors.fill,
  },
  number: { flex: 1, borderWidth: 2, borderColor: colors.ink, backgroundColor: colors.white, paddingHorizontal: 16 },
});
