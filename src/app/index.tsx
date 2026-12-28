import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { Button, Gap, Tile, Txt } from '@/components/ui';
import { colors, radius, type } from '@/theme';

export default function Welcome() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.white }} contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
      <StatusBar style="light" />
      <View style={s.top}>
        <View style={s.posts}>
          <View style={s.post} />
          <View style={s.post} />
        </View>
        <View style={s.sign}>
          <View style={s.row}>
            <Tile color={colors.ink}>
              <Icon name="car" color={colors.brand} />
            </Tile>
            <Txt style={[type.title, { flex: 1 }]}>Drivers</Txt>
          </View>
          <View style={s.row}>
            <Tile color={colors.ink}>
              <Icon name="phone" color={colors.brand} />
            </Tile>
            <Txt style={[type.title, { flex: 1 }]}>Calls to you</Txt>
            <Icon name="down" size={30} />
          </View>
        </View>
        <View style={{ flex: 1 }} />
      </View>
      <View style={[s.panel, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Txt variant="display">Get pickup calls on WhatsApp</Txt>
        <Txt color={colors.muted}>
          Passengers find you at the airport or nearby and call you. You agree the fare and keep all of it.
        </Txt>
        <Gap />
        <Button title="Start driving" onPress={() => router.push('/phone')} />
        <Button
          title="I already have an account"
          variant="text"
          onPress={() => router.push({ pathname: '/phone', params: { account: 'existing' } })}
        />
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  top: { flex: 1, minHeight: 330, backgroundColor: colors.ink, alignItems: 'center' },
  posts: { flex: 1.4, width: 170, flexDirection: 'row', justifyContent: 'space-between' },
  post: { width: 8, backgroundColor: colors.brand },
  sign: { width: 294, padding: 8, borderRadius: radius.control, backgroundColor: colors.brand },
  row: { height: 64, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12 },
  panel: { backgroundColor: colors.white, paddingTop: 28, paddingHorizontal: 16, gap: 12 },
});
