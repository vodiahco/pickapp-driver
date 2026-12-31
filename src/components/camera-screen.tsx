import { useState, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { live } from '@/api/client';
import { Screen } from '@/components/screen';
import { Button, Txt } from '@/components/ui';
import { choosePhotos, PickError, takePhoto } from '@/lib/pick';
import type { PickedFile } from '@/models';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

type Props = {
  title: string;
  heading: string;
  hint: string;
  caption: string;
  /** The framed example of the photo we need. It is not a live camera picture. */
  children: ReactNode;
  /** Saves the photo and moves on. `uri` is null for the sample picture. */
  onPhoto: (uri: string | null) => Promise<void>;
  /** Offered when there is a photo already, so nobody has to take it twice. */
  onKeep?: () => void;
  /** The selfie has to be taken now, with the front camera. */
  selfie?: boolean;
};

/** The dark screen for taking one photo. */
export function CameraScreen({ title, heading, hint, caption, children, onPhoto, onKeep, selfie }: Props) {
  const { busy } = useDriver();
  const [problem, setProblem] = useState('');
  const pick = async (open: () => Promise<PickedFile | undefined>) => {
    setProblem('');
    try {
      const file = await open();
      if (file) await onPhoto(file.uri);
    } catch (error) {
      if (!(error instanceof PickError)) throw error;
      setProblem(error.message);
    }
  };
  // The sample version in a browser adds the sample picture.
  const takePhotoNow = () => (Platform.OS === 'web' && !live ? onPhoto(null) : pick(() => takePhoto(selfie)));
  const choosePhoto = () => pick(async () => (await choosePhotos())[0]);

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
            disabled={busy}
            onPress={takePhotoNow}
            style={({ pressed }) => [s.shutter, busy && { opacity: 0.4 }, pressed && { backgroundColor: colors.brandSoft }]}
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
        {busy ? 'Sending your photo…' : caption}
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
