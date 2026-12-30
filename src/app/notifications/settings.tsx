import { useRouter } from 'expo-router';

import { Screen } from '@/components/screen';
import { Card, Gap, Lines, SmallButton, Toggle, Txt } from '@/components/ui';
import type { Channel } from '@/models';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

const channels: { id: Channel; title: string; note: string }[] = [
  { id: 'push', title: 'On this phone', note: 'Shows on your lock screen' },
  { id: 'whatsapp', title: 'WhatsApp', note: 'To the number you log in with' },
  { id: 'email', title: 'Email', note: '' },
];

/** Not in the Figma file yet: built from the same parts as the other screens. */
export default function NotificationSettings() {
  const router = useRouter();
  const { state, dispatch } = useDriver();
  const { preferences, details } = state;

  const row = (title: string, note: string, value: boolean, onChange: (on: boolean) => void) => (
    <Card key={title} style={{ padding: 14 }}>
      <Lines title={title} note={note} />
      <Toggle label={title} value={value} onChange={onChange} />
    </Card>
  );

  return (
    <Screen title="Notifications">
      <Txt variant="title">What should we send you?</Txt>
      {row('New reviews', 'When a passenger reviews you', preferences.notifications.newReviews, (on) => dispatch({ type: 'setNewReviews', on }))}
      <Txt variant="small" color={colors.muted}>
        We always tell you about your documents, your subscription and your reports.
      </Txt>
      <Gap />
      <Txt variant="heading">How should we send it?</Txt>
      {channels.map(({ id, title, note }) =>
        id === 'email' && !details.email ? (
          <Card key={id} style={{ padding: 14 }}>
            <Lines title={title} note="You haven’t added an address" />
            <SmallButton title="Add" label="Add an email address" onPress={() => router.push('/verify/email')} />
          </Card>
        ) : (
          row(title, note || details.email, preferences.channels[id], (on) => dispatch({ type: 'setChannel', channel: id, on }))
        ),
      )}
      <Txt variant="small" color={colors.muted}>
        Login codes always come on WhatsApp.
      </Txt>
    </Screen>
  );
}
