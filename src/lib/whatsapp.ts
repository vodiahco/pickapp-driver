import { Alert, Linking, Platform } from 'react-native';

/** Opens WhatsApp, on the chat with `number` when there is one. */
export async function openWhatsApp(number?: string) {
  const web = Platform.OS === 'web';
  const url = number
    ? `https://wa.me/${number.replace(/\D/g, '')}`
    : web
      ? 'https://web.whatsapp.com/'
      : 'whatsapp://app';
  try {
    await Linking.openURL(url);
  } catch {
    if (!web) Alert.alert('WhatsApp didn’t open', 'Check that WhatsApp is installed on this phone, then try again.');
  }
}
