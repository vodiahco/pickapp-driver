import { Redirect } from 'expo-router';
import { Tabs, type BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icon';
import { Tile, Txt } from '@/components/ui';
import { homeFor } from '@/lib/navigation';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

const tabs: { name: string; title: string; icon: IconName }[] = [
  { name: 'home', title: 'Home', icon: 'home' },
  { name: 'calls', title: 'Calls', icon: 'phone' },
  { name: 'documents', title: 'Documents', icon: 'file' },
  { name: 'account', title: 'Account', icon: 'user' },
];

export default function TabsLayout() {
  const { state } = useDriver();
  if (!state.signedIn) return <Redirect href="/" />;
  // A document can expire while the driver is using the app.
  if (state.stage !== 'verified') return <Redirect href={homeFor(state)} />;

  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.white } }}
      tabBar={(props) => <TabBar {...props} />}>
      {tabs.map(({ name, title }) => (
        <Tabs.Screen key={name} name={name} options={{ title }} />
      ))}
    </Tabs>
  );
}

function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const current = state.routes[state.index]?.name;
  return (
    <View style={[s.bar, { paddingBottom: Math.max(insets.bottom, 8) }]} accessibilityRole="tablist">
      {tabs.map(({ name, title, icon }) => {
        const selected = name === current;
        const route = state.routes.find((r) => r.name === name);
        return (
          <Pressable
            key={name}
            accessibilityRole="tab"
            accessibilityLabel={title}
            accessibilityState={{ selected }}
            aria-selected={selected}
            onPress={() => route && !selected && navigateToTab(route.key)}
            style={s.tab}>
            <Tile width={56} height={32} color={selected ? colors.ink : 'transparent'}>
              <Icon name={icon} color={selected ? colors.white : colors.muted} />
            </Tile>
            <Txt variant="tab" color={selected ? colors.ink : colors.muted}>
              {title}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    paddingTop: 8,
    paddingHorizontal: 12,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.white,
  },
  tab: { flex: 1, alignItems: 'center', gap: 4 },
});
