import { useRouter } from 'expo-router';
import { useState } from 'react';

import { Screen } from '@/components/screen';
import { Button, Field, Question } from '@/components/ui';
import { digits, isNin } from '@/state/driver';
import { useDriver } from '@/state/provider';

export default function Nin() {
  const router = useRouter();
  const { state, dispatch } = useDriver();
  const [nin, setNin] = useState(state.nin);

  const save = () => {
    dispatch({ type: 'setNin', nin });
    router.push('/verify/selfie');
  };

  return (
    <Screen
      title="Identity check"
      progress={[3, 4]}
      footer={<Button title="Save and continue" disabled={!isNin(nin)} onPress={save} />}>
      <Question title="Enter your NIN">
        Your National Identification Number has 11 digits. Dial *346# from your registered line if you don’t know it.
      </Question>
      <Field
        label="National Identification Number"
        placeholder="11 digits"
        value={nin}
        onChangeText={(text) => setNin(digits(text).slice(0, 11))}
        error={isNin(nin) ? undefined : `Your NIN has 11 digits. You’ve entered ${nin.length}.`}
        keyboardType="number-pad"
        inputMode="numeric"
        autoFocus
      />
    </Screen>
  );
}
