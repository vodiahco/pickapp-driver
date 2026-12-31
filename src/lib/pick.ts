import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

import type { PickedFile } from '@/models';

type Photos = Omit<ImagePicker.ImagePickerOptions, 'mediaTypes' | 'quality'>;

/** The message is written for the driver. */
export class PickError extends Error {}

const toFile = ({ uri, fileName, mimeType }: ImagePicker.ImagePickerAsset): PickedFile => ({
  uri,
  name: fileName ?? 'Photo',
  mimeType: mimeType ?? 'image/jpeg',
});

export async function choosePhotos(options: Photos = {}): Promise<PickedFile[]> {
  try {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8, ...options });
    return result.canceled ? [] : result.assets.map(toFile);
  } catch {
    throw new PickError('Your photos didn’t open. Please try again.');
  }
}

/** Opens the camera. Browsers have no camera screen to open, so there it asks for a photo instead. */
export async function takePhoto(front = false): Promise<PickedFile | undefined> {
  if (Platform.OS === 'web') return (await choosePhotos())[0];
  let granted: boolean;
  try {
    ({ granted } = await ImagePicker.requestCameraPermissionsAsync());
    if (granted) {
      const cameraType = front ? ImagePicker.CameraType.front : ImagePicker.CameraType.back;
      const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8, cameraType });
      return result.canceled ? undefined : toFile(result.assets[0]);
    }
  } catch {
    throw new PickError('The camera didn’t open. Please try again.');
  }
  throw new PickError('PickApp can’t use the camera. Allow it in your phone’s settings, then try again.');
}

export async function chooseDocument(): Promise<PickedFile | undefined> {
  try {
    const result = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/*'], base64: false });
    if (result.canceled) return undefined;
    const [{ uri, name, mimeType }] = result.assets;
    return { uri, name, mimeType: mimeType ?? (/\.pdf$/i.test(name) ? 'application/pdf' : 'image/jpeg') };
  } catch {
    throw new PickError('Your files didn’t open. Please try again.');
  }
}
