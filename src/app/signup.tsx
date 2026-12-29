import { useRouter } from 'expo-router';

import { Screen } from '@/components/screen';
import { Button, Lines, ListRow, Question, Tile, Txt } from '@/components/ui';
import { colors } from '@/theme';

const steps = [
  ['Your WhatsApp number', 'Passengers call you on it'],
  ['A 6-digit code', 'We send it on WhatsApp'],
  ['Get verified', 'Your licence, vehicle and documents'],
];

export default function SignUp() {
  const router = useRouter();
  return (
    <Screen
      open
      title=""
      footer={
        <>
          {/* TODO: link the Terms and the Privacy Policy once they are written. */}
          <Txt variant="tab" color={colors.muted} center>
            By signing up you agree to our Terms and Privacy Policy.
          </Txt>
          <Button title="Sign up with WhatsApp" whatsapp onPress={() => router.push('/phone')} />
          <Button title="I already have an account" variant="text" onPress={() => router.replace('/login')} />
        </>
      }>
      <Question title="Create your driver account">You only need WhatsApp. There’s no password to remember.</Question>
      {steps.map(([title, note], index) => (
        <ListRow key={title}>
          <Tile round>
            <Txt variant="code">{index + 1}</Txt>
          </Tile>
          <Lines title={title} note={note} />
        </ListRow>
      ))}
    </Screen>
  );
}
