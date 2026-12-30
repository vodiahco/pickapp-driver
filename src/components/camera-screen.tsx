import * as ImagePicker from 'expo-image-picker';
import { useState, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Button, Txt } from '@/components/ui';
import { colors } from '@/theme';

type Props = {
  title: string;
  heading: string;
  hint: string;
  caption: string;
  /** The framed example of the photo we need. It is not a live camera picture. */
  children: ReactNode;
  /** `uri` is null in a browser, where the sample picture is used. */
  onPhoto: (uri: string | null) => void;
  /** Offered when there is a photo already, so nobody has to take it twice. */
  onKeep?: () => void;
  /** The selfie has to be taken now, with the front camera. */
  selfie?: boolean;
};

/** The dark screen for taking one photo. */
export function CameraScreen({ title, heading, hint, caption, children, onPhoto, onKeep, selfie }: Props) {
  const [problem, setProblem] = useState('');

  const done = (uri: string | null) => {
    setProblem('');
    onPhoto(uri);
  };

  const takePhoto = async () => {
    // Browsers have no camera screen to open, so the web version adds the sample picture.
    if (Platform.OS === 'web') return done(null);
    try {
      const { granted } = await ImagePicker.requestCameraPermissionsAsync();
      if (!granted) return setProblem('PickApp can’t use the camera. Allow it in your phone’s settings, then try again.');
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.7,
        cameraType: selfie ? ImagePicker.CameraType.front : ImagePicker.CameraType.back,
      });
      if (!result.canceled) done(result.assets[0].uri);
    } catch {
      setProblem('The camera didn’t open. Please try again.');
    }
  };

  const choosePhoto = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
      if (!result.canceled) done(result.assets[0].uri);
    } catch {
      setProblem('Your photos didn’t open. Please try again.');
    }
  };

  return (
    <Screen
      title={title}
      background={colors.ink}
      dark
      gap={16}
      top={16}
      footer={
        <View style={{ alignItems: 'center', paddingBottom: 22 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={selfie ? 'Take selfie' : 'Take photo'}
            onPress={takePhoto}
            style={({ pressed }) => [s.shutter, pressed && { backgroundColor: colors.brandSoft }]}
          />
        </View>
      }>
      <Txt variant="title" color={colors.white} center>
        {heading}
      </Txt>
      <Txt color={colors.mutedOnInk} center style={{ paddingHorizontal: 8 }}>
        {hint}
      </Txt>
      {children}
      <Txt variant="heading" accessibilityRole="text" color={colors.white} center>
        {caption}
      </Txt>
      {!!problem && (
        <Txt variant="small" color={colors.white} center accessibilityLiveRegion="polite">
          {problem}
        </Txt>
      )}
      <View>
        {!selfie && <Button title="Choose from your phone" variant="text" light onPress={choosePhoto} style={{ minHeight: 44 }} />}
        {onKeep && <Button title="Keep the photo I added" variant="text" light onPress={onKeep} style={{ minHeight: 44 }} />}
      </View>
    </Screen>
  );
}

export const frame = {
  alignSelf: 'center',
  marginTop: 24,
  width: '100%',
  maxWidth: 342,
  borderWidth: 3,
  borderColor: colors.brand,
  borderRadius: 20,
  backgroundColor: colors.ink2,
  overflow: 'hidden',
} as const;

const s = StyleSheet.create({
  shutter: { width: 76, height: 76, borderRadius: 38, borderWidth: 6, borderColor: colors.brand, backgroundColor: colors.white },
});
