import { Redirect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Problem } from '@/components/screen';
import { Button, Gap, Txt } from '@/components/ui';
import { homeFor } from '@/lib/navigation';
import { useDriver } from '@/state/provider';
import { colors, fonts, radius } from '@/theme';

export default function Welcome() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { state } = useDriver();
  if (state.signedIn) return <Redirect href={homeFor(state)} />;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.white }} contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
      <StatusBar style="dark" />
      <View style={s.top}>
        <Image
          source={require('@/assets/images/hero.webp')}
          style={s.hero}
          resizeMode="cover"
          accessibilityLabel="A driver leaning on a silver car, holding a phone"
        />
        <View style={[s.logo, { top: insets.top + 12 }]} accessible accessibilityLabel="PickApp Driver">
          <Txt style={s.logoText}>PickApp</Txt>
          <Txt style={s.logoText} color={colors.muted}>
            Driver
          </Txt>
        </View>
      </View>
      <View style={[s.panel, { paddingBottom: Math.max(insets.bottom, 16) + 2 }]}>
        <Txt variant="display">Drive with PickApp</Txt>
        <Txt color={colors.muted}>Passengers call you on WhatsApp. You agree the fare and keep all of it.</Txt>
        <Problem />
        <Gap />
        <Button title="Sign up" onPress={() => router.push('/signup')} style={s.button} />
        <Button title="Log in" variant="secondary" onPress={() => router.push('/login')} style={s.button} />
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  top: { flex: 1, minHeight: 320 },
  hero: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  logo: { position: 'absolute', left: 24, flexDirection: 'row', gap: 8 },
  logoText: { fontFamily: fonts.bold, fontSize: 26, lineHeight: 32, letterSpacing: -0.52 },
  panel: {
    marginTop: -radius.sheet,
    paddingTop: 28,
    paddingHorizontal: 24,
    gap: 12,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    backgroundColor: colors.white,
  },
  button: { minHeight: 52 },
});
