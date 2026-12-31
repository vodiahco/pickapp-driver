import { Redirect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { Notice, Txt } from '@/components/ui';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

type Props = {
  children: ReactNode;
  /** Text next to the back button. Leave it out for no top bar; pass '' for only a back button. */
  title?: string;
  /** Pinned under the scrolling content. */
  footer?: ReactNode;
  /** How far through a set of screens this one is: [2, 3] is the second of three. */
  progress?: [step: number, total: number];
  background?: string;
  /** Light text on a dark background. */
  dark?: boolean;
  gap?: number;
  top?: number;
  /** Screens that can be opened before logging in. */
  open?: boolean;
  /** Tab screens already have the tab bar under them. */
  tab?: boolean;
};

export function Screen({
  children,
  title,
  footer,
  progress,
  background = colors.white,
  dark,
  gap = 12,
  top = title === undefined ? 12 : 8,
  open,
  tab,
}: Props) {
  const insets = useSafeAreaInsets();
  const { state } = useDriver();

  if (!open && !state.signedIn) return <Redirect href="/" />;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'web' ? undefined : 'padding'}
      style={{ flex: 1, backgroundColor: background }}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <View style={{ height: insets.top }} />
      {title !== undefined && <TopBar title={title} color={dark ? colors.white : colors.ink} />}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[s.content, { gap, paddingTop: top }]}
        keyboardShouldPersistTaps="handled">
        {progress && <Progress step={progress[0]} total={progress[1]} />}
        {children}
        <Problem />
      </ScrollView>
      {footer ? (
        <View style={[s.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>{footer}</View>
      ) : (
        !tab && <View style={{ height: insets.bottom }} />
      )}
    </KeyboardAvoidingView>
  );
}

/** Says why the last change didn't work. */
export function Problem() {
  const { problem } = useDriver();
  if (!problem) return null;
  return (
    <View accessibilityLiveRegion="polite">
      <Notice icon="alert" bad>
        {problem}
      </Notice>
    </View>
  );
}

function Progress({ step, total }: { step: number; total: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 6 }} accessible accessibilityLabel={`Step ${step} of ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i < step ? colors.brand : colors.line }} />
      ))}
    </View>
  );
}

function TopBar({ title, color }: { title: string; color: string }) {
  const router = useRouter();
  return (
    <View style={s.topBar}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        style={s.back}>
        <Icon name="left" color={color} />
      </Pressable>
      <Txt variant="heading" color={color} style={{ flex: 1 }}>
        {title}
      </Txt>
    </View>
  );
}

const s = StyleSheet.create({
  content: { flexGrow: 1, paddingHorizontal: 16, paddingBottom: 16 },
  footer: { gap: 8, paddingTop: 12, paddingHorizontal: 16 },
  topBar: { height: 56, flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: 6, paddingRight: 16 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
