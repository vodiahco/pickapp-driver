import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { live } from '@/api/client';
import { Avatar } from '@/components/art';
import { Screen } from '@/components/screen';
import { Button, Question, Txt } from '@/components/ui';
import { choosePhotos, PickError } from '@/lib/pick';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

export default function ProfilePhoto() {
  const router = useRouter();
  const { state, act } = useDriver();
  const [problem, setProblem] = useState('');

  const changePhoto = async () => {
    setProblem('');
    try {
      const [file] = await choosePhotos({ allowsEditing: true, aspect: [1, 1] });
      if (file) await act({ type: 'setPhoto', uri: file.uri });
    } catch (error) {
      if (!(error instanceof PickError)) throw error;
      setProblem(error.message);
    }
  };

  return (
    <Screen
      title="Your details"
      progress={[2, 3]}
      footer={
        <>
          <Button title="Save and continue" onPress={() => router.push('/verify/email')} />
          <Button title={live && !state.photoUri ? 'Choose a photo' : 'Change photo'} variant="secondary" onPress={changePhoto} />
        </>
      }>
      <Question title="Add a photo of yourself">Passengers use it to find you, so show your face clearly.</Question>
      <View style={{ alignItems: 'center', paddingTop: 24 }}>
        <Avatar size={220} uri={state.photoUri} />
      </View>
      {!!problem && (
        <Txt variant="small" color={colors.bad} center accessibilityLiveRegion="polite">
          {problem}
        </Txt>
      )}
    </Screen>
  );
}
