import { useRouter } from 'expo-router';
import { useState } from 'react';

import { Screen } from '@/components/screen';
import { Button, Field, Question, Txt } from '@/components/ui';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

export default function Name() {
  const router = useRouter();
  const { state, act } = useDriver();
  const [fullName, setFullName] = useState(state.details.fullName);
  const [displayName, setDisplayName] = useState(state.details.displayName);

  const nameOk = fullName.trim().length > 1;
  const displayOk = displayName.trim().length > 1;

  // We have checked the full name against the licence, so it stays as it is after that.
  const locked = state.stage !== 'signup' && state.stage !== 'fix';
  const save = async () => {
    const details = { displayName: displayName.trim(), ...(!locked && { fullName: fullName.trim() }) };
    if (await act({ type: 'setDetails', details })) router.push('/verify/profile-photo');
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
        autoFocus={!locked}
        editable={!locked}
      />
      {locked && (
        <Txt variant="small" color={colors.muted}>
          Message our team if your full name needs to change.
        </Txt>
      )}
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
