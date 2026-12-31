import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image, View, type ImageSourcePropType } from 'react-native';

import { CameraScreen, frame } from '@/components/camera-screen';
import type { PhotoView } from '@/models';
import { missingViews, openVehicle, photoViews } from '@/state/driver';
import { useDriver } from '@/state/provider';

const wholeCar = 'Stand back until the whole car fits in the frame.';
const guides: Record<PhotoView | 'extra', { heading: string; hint: string; example: ImageSourcePropType }> = {
  front: {
    heading: 'Photograph the front',
    hint: 'Get the whole front and the number plate in the frame.',
    example: require('@/assets/images/sample/view-front.webp'),
  },
  back: {
    heading: 'Photograph the back',
    hint: 'Get the whole back and the number plate in the frame.',
    example: require('@/assets/images/sample/view-back.webp'),
  },
  left: { heading: 'Photograph the left side', hint: wholeCar, example: require('@/assets/images/sample/view-left.webp') },
  right: { heading: 'Photograph the right side', hint: wholeCar, example: require('@/assets/images/sample/view-right.webp') },
  interior: {
    heading: 'Photograph the interior',
    hint: 'Take it from the back seat so the front seats are in view.',
    example: require('@/assets/images/sample/view-interior.webp'),
  },
  extra: {
    heading: 'Add another photo',
    hint: 'Show anything useful, such as how much fits in the boot.',
    example: require('@/assets/images/sample/view-boot.webp'),
  },
};

export default function TakePhoto() {
  const router = useRouter();
  const { view = 'extra' } = useLocalSearchParams<{ view?: string }>();
  const { state, act } = useDriver();

  const number = photoViews.indexOf(view as PhotoView) + 1;
  const { example, ...guide } = guides[number ? (view as PhotoView) : 'extra'];

  const add = async (uri: string | null) => {
    const missing = missingViews(openVehicle(state).photos);
    // Go straight on to the next needed photo. A retake or an extra goes back to the grid.
    const others = missing.includes(view as PhotoView) ? missing.filter((other) => other !== view) : [];
    const next = others.find((other) => photoViews.indexOf(other) >= number) ?? others[0];
    if (!(await act({ type: 'addPhoto', target: view, uri }))) return;
    if (next) router.push({ pathname: '/verify/take-photo', params: { view: next } });
    else router.dismissTo('/verify/photos');
  };

  return (
    <CameraScreen
      title="Vehicle photos"
      {...guide}
      caption={number ? `Photo ${number} of ${photoViews.length}` : 'Optional photo'}
      onPhoto={add}>
      <View style={[frame, { aspectRatio: 1 }]}>
        <Image source={example} style={{ width: '100%', height: '100%' }} resizeMode="cover" accessibilityLabel="Example of the photo we need" />
      </View>
    </CameraScreen>
  );
}
