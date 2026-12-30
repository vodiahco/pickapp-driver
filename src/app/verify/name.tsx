import { useRouter } from 'expo-router';
import { useState } from 'react';

import { Screen } from '@/components/screen';
import { Button, Field, Question } from '@/components/ui';
import { useDriver } from '@/state/provider';

export default function Name() {
  const router = useRouter();
  const { state, dispatch } = useDriver();
  const [fullName, setFullName] = useState(state.details.fullName);
  const [displayName, setDisplayName] = useState(state.details.displayName);

  const nameOk = fullName.trim().length > 1;
  const displayOk = displayName.trim().length > 0;

  const save = () => {
    dispatch({ type: 'setDetails', details: { fullName: fullName.trim(), displayName: displayName.trim() } });
    router.push('/verify/profile-photo');
  };

  return (
    <Screen
      title="Your details"
      progress={[1, 3]}
      footer={<Button title="Save and continue" disabled={!nameOk || !displayOk} onPress={save} />}>
      <Question title="What’s your name?">
        We check your full name against your licence. Passengers only see the short one.
      </Question>
      <Field
        label="Full name, as on your licence"
        value={fullName}
        onChangeText={setFullName}
        error={nameOk ? undefined : 'Enter your full name'}
        autoComplete="name"
        autoCapitalize="words"
        autoFocus
      />
      <Field
        label="Name passengers see"
        value={displayName}
        onChangeText={setDisplayName}
        error={displayOk ? undefined : 'Enter the name passengers should see'}
        autoCapitalize="words"
      />
    </Screen>
  );
}
