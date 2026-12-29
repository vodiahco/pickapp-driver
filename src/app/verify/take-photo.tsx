import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, Platform, Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Button, Txt } from '@/components/ui';
import { samplePhoto } from '@/components/vehicle-photos';
import { missingViews, photoViews, type PhotoView } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

const outside = 'Stand back until the whole car fits in the frame. Daylight works best.';
const guides: Record<PhotoView | 'extra', { title: string; hint: string }> = {
  front: { title: 'Photograph the front', hint: outside },
  back: { title: 'Photograph the back', hint: outside },
  left: { title: 'Photograph the left side', hint: outside },
  right: { title: 'Photograph the right side', hint: outside },
  interior: { title: 'Photograph the interior', hint: 'Show the seats and the dashboard. Daylight works best.' },
  extra: { title: 'Add another photo', hint: 'For example the boot, so passengers can see the space for bags.' },
};

export default function TakePhoto() {
  const router = useRouter();
  const { view = 'extra' } = useLocalSearchParams<{ view?: string }>();
  const { state, dispatch } = useDriver();
  const [problem, setProblem] = useState('');

  const number = photoViews.indexOf(view as PhotoView) + 1;
  const { title, hint } = guides[number ? (view as PhotoView) : 'extra'];

  const add = (uri: string | null) => {
    const missing = missingViews(state.photos);
    const next = missing.includes(view as PhotoView) ? missing.find((other) => other !== view) : undefined;
    dispatch({ type: 'addPhoto', target: view, uri });
    setProblem('');
    // Go straight on to the next needed photo. A retake or an extra goes back to the grid.
    if (next) router.setParams({ view: next });
    else router.dismissTo('/verify/photos');
  };

  const takePhoto = async () => {
    // Browsers have no camera screen to open, so the web version adds the sample picture.
    if (Platform.OS === 'web') return add(null);
    try {
      const { granted } = await ImagePicker.requestCameraPermissionsAsync();
      if (!granted) return setProblem('PickApp can’t use the camera. Allow it in your phone’s settings, or choose a photo.');
      const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.7 });
      if (!result.canceled) add(result.assets[0].uri);
    } catch {
      setProblem('The camera didn’t open. Choose a photo from your phone instead.');
    }
  };

  const choosePhoto = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
      if (!result.canceled) add(result.assets[0].uri);
    } catch {
      setProblem('Your photos didn’t open. Please try again.');
    }
  };

  return (
    <Screen
      title="Vehicle photos"
      background={colors.ink}
      dark
      gap={16}
      top={16}
      footer={
        <View style={{ alignItems: 'center', paddingBottom: 22 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Take photo"
            onPress={takePhoto}
            style={({ pressed }) => [s.shutter, pressed && { backgroundColor: colors.brandSoft }]}
          />
        </View>
      }>
      <Txt variant="title" color={colors.white} center>
        {title}
      </Txt>
      <Txt color={colors.mutedOnInk} center style={{ paddingHorizontal: 8 }}>
        {hint}
      </Txt>
      <View style={s.frame}>
        {/* An example of the angle we need, not a live camera picture. */}
        <Image
          source={view === 'left' || view === 'right' ? require('@/assets/images/sample/viewfinder.webp') : samplePhoto(view)}
          style={[s.example, view === 'right' && { transform: [{ scaleX: -1 }] }]}
          resizeMode="cover"
          accessibilityLabel="Example of the photo we need"
        />
      </View>
      <Txt variant="heading" accessibilityRole="text" color={colors.white} center>
        {number ? `Photo ${number} of ${photoViews.length}` : 'Extra photo'}
      </Txt>
      {!!problem && (
        <Txt variant="small" color={colors.white} center accessibilityLiveRegion="polite">
          {problem}
        </Txt>
      )}
      <Button title="Choose from your phone" variant="text" light onPress={choosePhoto} style={{ minHeight: 44 }} />
    </Screen>
  );
}

const s = StyleSheet.create({
  frame: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 342,
    aspectRatio: 1,
    borderWidth: 3,
    borderColor: colors.brand,
    borderRadius: 20,
    overflow: 'hidden',
  },
  example: { width: '100%', height: '100%' },
  shutter: { width: 76, height: 76, borderRadius: 38, borderWidth: 6, borderColor: colors.brand, backgroundColor: colors.white },
});
