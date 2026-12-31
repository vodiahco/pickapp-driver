import { useState } from 'react';

import { Screen } from '@/components/screen';
import { Button, Field, Question } from '@/components/ui';
import { useFinishStep } from '@/lib/navigation';
import { isEmail } from '@/state/driver';
import { useDriver } from '@/state/provider';

export default function Email() {
  const { state, act } = useDriver();
  const finish = useFinishStep('details');
  const [email, setEmail] = useState(state.details.email);
  const ok = !email.trim() || isEmail(email.trim());

  const save = async () => {
    if (await act({ type: 'setDetails', details: { email: email.trim() } })) await finish();
  };

  return (
    <Screen
      title="Your details"
      progress={[3, 3]}
      footer={
        <>
          <Button title="Save and continue" disabled={!ok} onPress={save} />
          <Button title="Skip for now" variant="text" onPress={finish} />
        </>
      }>
      <Question title="Add your email">We’ll let you know when a document is about to expire. You can skip this.</Question>
      <Field
        label="Email (optional)"
        value={email}
        onChangeText={setEmail}
        error={ok ? undefined : 'Check the email address, for example name@example.com'}
        autoComplete="email"
        autoCapitalize="none"
        keyboardType="email-address"
        autoFocus
      />
    </Screen>
  );
}
