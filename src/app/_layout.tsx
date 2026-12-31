import { HankenGrotesk_400Regular } from '@expo-google-fonts/hanken-grotesk/400Regular';
import { HankenGrotesk_500Medium } from '@expo-google-fonts/hanken-grotesk/500Medium';
import { HankenGrotesk_600SemiBold } from '@expo-google-fonts/hanken-grotesk/600SemiBold';
import { HankenGrotesk_700Bold } from '@expo-google-fonts/hanken-grotesk/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { View } from 'react-native';

import { Button, Gap, Txt } from '@/components/ui';
import { DriverProvider, useDriver } from '@/state/provider';
import { logOut, start } from '@/state/store';
import { colors } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    HankenGrotesk_400Regular,
    HankenGrotesk_500Medium,
    HankenGrotesk_600SemiBold,
    HankenGrotesk_700Bold,
  });
  if (!loaded && !error) return null;

  return (
    <DriverProvider>
      {/* Keeps the phone layout in the middle on tablets and in a browser. */}
      <View style={{ flex: 1, alignItems: 'center', backgroundColor: colors.line }}>
        <View style={{ flex: 1, width: '100%', maxWidth: 480 }}>
          <Screens />
        </View>
      </View>
    </DriverProvider>
  );
}

function Screens() {
  const { start: status, problem } = useDriver();
  useEffect(() => {
    if (status !== 'loading') SplashScreen.hide();
  }, [status]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.white }}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.white } }} />
      {status !== 'ready' && (
        // Covers the screens until we know who is logged in.
        <View style={{ position: 'absolute', inset: 0, padding: 24, gap: 12, justifyContent: 'center', backgroundColor: colors.white }}>
          {status === 'failed' && (
            <>
              <Txt variant="title">PickApp didn’t open</Txt>
              <Txt color={colors.muted}>{problem}</Txt>
              <Gap />
              <Button title="Try again" onPress={start} />
              <Button title="Log out" variant="text" onPress={logOut} />
            </>
          )}
        </View>
      )}
    </View>
  );
}
