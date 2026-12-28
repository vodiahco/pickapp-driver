import { Alert, Linking, Platform } from 'react-native';

/**
 * Opens a WhatsApp chat, where the driver can press call. WhatsApp only documents a link
 * that starts a call straight away (wa.me/call/…) for business numbers.
 */
export async function openWhatsApp(number?: string, message?: string) {
  const web = Platform.OS === 'web';
  const url = number
    ? `https://wa.me/${number.replace(/\D/g, '')}${message ? `?text=${encodeURIComponent(message)}` : ''}`
    : web
      ? 'https://web.whatsapp.com/'
      : 'whatsapp://app';
  try {
    await Linking.openURL(url);
  } catch {
    if (!web) Alert.alert('WhatsApp didn’t open', 'Check that WhatsApp is installed on this phone, then try again.');
  }
}
