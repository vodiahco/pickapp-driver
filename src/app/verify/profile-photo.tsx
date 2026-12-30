import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Avatar } from '@/components/art';
import { Screen } from '@/components/screen';
import { Button, Question, Txt } from '@/components/ui';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

export default function ProfilePhoto() {
  const router = useRouter();
  const { state, dispatch } = useDriver();
  const [problem, setProblem] = useState(false);

  const changePhoto = async () => {
    setProblem(false);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.7 });
      if (!result.canceled) dispatch({ type: 'setPhoto', uri: result.assets[0].uri });
    } catch {
      setProblem(true);
    }
  };

  return (
    <Screen
      title="Your details"
      progress={[2, 3]}
      footer={
        <>
          <Button title="Save and continue" onPress={() => router.push('/verify/email')} />
          <Button title="Change photo" variant="secondary" onPress={changePhoto} />
        </>
      }>
      <Question title="Add a photo of yourself">Passengers use it to find you, so show your face clearly.</Question>
      <View style={{ alignItems: 'center', paddingTop: 24 }}>
        <Avatar size={220} uri={state.photoUri} />
      </View>
      {problem && (
        <Txt variant="small" color={colors.bad} center accessibilityLiveRegion="polite">
          Your photos didn’t open. Please try again.
        </Txt>
      )}
    </Screen>
  );
}
