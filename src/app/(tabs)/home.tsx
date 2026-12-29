import { Redirect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MapDrawing } from '@/components/art';
import { Icon } from '@/components/icon';
import { Button, Chevron, Divider, Tile, Toggle, Txt } from '@/components/ui';
import { sampleStats } from '@/data/sample';
import { listedAirports, type Pickup } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors, radius, shadow, type } from '@/theme';

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useDriver();
  const { available } = state;
  const setAvailable = (value: boolean) => dispatch({ type: 'setAvailable', available: value });

  if (!state.signedIn) return <Redirect href="/" />;

  const listed = listedAirports(state).map((airport) => airport.short);
  const toConfirm = state.pickups.find((p) => !p.confirmed);
  const next = state.pickups.find((p) => p.confirmed);

  const where =
    listed.length === 1
      ? `${listed[0]} airport, international`
      : listed.length
        ? `${listed.join(', ')} airports`
        : state.nearby
          ? 'People nearby can find you'
          : 'Add an airport permit to be listed';
  const places = [listed.length && `at ${listed[0]} airport`, state.nearby && 'to people nearby'].filter(Boolean).join(' and ');

  return (
    <View style={{ flex: 1, backgroundColor: colors.white }}>
      <StatusBar style="dark" />
      <MapDrawing faded={!available} />
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} bounces={false} showsVerticalScrollIndicator={false}>
        <View style={[s.map, { minHeight: insets.top + 230 }]}>
          <View style={[s.pin, { top: insets.top + 157, backgroundColor: available ? colors.brand : colors.ink }]}>
            <Icon name="car" color={colors.white} />
          </View>
        </View>
        <View style={s.panel}>
          {available ? (
            <>
              {toConfirm && (
                <>
                  <Txt variant="heading">Confirm this pickup</Txt>
                  <View style={s.row}>
                    <Tile round>
                      <Txt variant="label">{toConfirm.passenger[0]}</Txt>
                    </Tile>
                    <PickupLines
                      title={`${toConfirm.passenger}, ${toConfirm.shortDay} at ${toConfirm.time}`}
                      note={`${toConfirm.trip.split(',')[0]}, going to ${toConfirm.goingTo}`}
                    />
                    <Txt variant="label">{toConfirm.fare}</Txt>
                  </View>
                  <Button title="Check and confirm" style={s.button} onPress={() => router.push(`/pickup/${toConfirm.id}`)} />
                  <Divider />
                </>
              )}
              {next && (
                <>
                  <NextPickup pickup={next} onPress={() => router.push(`/pickup/${next.id}`)} />
                  <Divider />
                </>
              )}
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {[
                  [sampleStats.calls, 'Calls this week'],
                  [sampleStats.pickups, 'Pickups'],
                  [sampleStats.rating, 'Rating'],
                ].map(([value, label]) => (
                  <View key={label} style={{ flex: 1 }} accessible accessibilityLabel={`${label}, ${value}`}>
                    <Txt style={type.title}>{value}</Txt>
                    <Txt variant="small" color={colors.muted}>
                      {label}
                    </Txt>
                  </View>
                ))}
              </View>
            </>
          ) : (
            <>
              <Txt variant="title">Ready for a pickup?</Txt>
              <Txt color={colors.muted}>Go available to appear {places}.</Txt>
              <Button title="Go available" style={s.button} onPress={() => setAvailable(true)} />
              {next && (
                <>
                  <Divider />
                  <NextPickup pickup={next} onPress={() => router.push(`/pickup/${next.id}`)} />
                  <Txt variant="small" color={colors.muted}>
                    You still need to do pickups you’ve confirmed.
                  </Txt>
                </>
              )}
            </>
          )}
        </View>
      </ScrollView>
      <View style={[s.status, { top: insets.top + 8 }]}>
        <PickupLines
          title={available ? 'You’re available' : 'You’re hidden'}
          note={available ? where : 'Passengers can’t see or call you'}
        />
        <Toggle label="Available for pickups" value={available} onChange={setAvailable} />
      </View>
    </View>
  );
}

const PickupLines = ({ title, note }: { title: string; note: string }) => (
  <View style={{ flex: 1 }}>
    <Txt variant="label">{title}</Txt>
    <Txt variant="small" color={colors.muted}>
      {note}
    </Txt>
  </View>
);

function NextPickup({ pickup, onPress }: { pickup: Pickup; onPress: () => void }) {
  const day = pickup.shortDay === 'Today' ? 'today' : pickup.shortDay;
  const title = `${pickup.passenger}, ${day} at ${pickup.time}`;
  const note = pickup.toAirport ? pickup.trip : `${pickup.trip} terminal`;
  return (
    <>
      <Txt variant="heading">Next pickup</Txt>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title}, ${note}`}
        onPress={onPress}
        style={({ pressed }) => [s.row, pressed && { opacity: 0.6 }]}>
        <Tile round color={colors.brandSoft}>
          <Icon name={pickup.toAirport ? 'car' : 'plane'} size={22} color={colors.brandDeep} />
        </Tile>
        <PickupLines title={title} note={note} />
        <Chevron />
      </Pressable>
    </>
  );
}

const s = StyleSheet.create({
  map: { flex: 1, alignItems: 'center' },
  pin: {
    position: 'absolute',
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.white,
    borderRadius: 22,
  },
  panel: {
    ...shadow,
    gap: 14,
    paddingTop: 20,
    paddingBottom: 18,
    paddingHorizontal: 16,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    backgroundColor: colors.white,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  button: { minHeight: 52 },
  status: {
    ...shadow,
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingLeft: 16,
    paddingRight: 14,
    borderRadius: radius.card,
    backgroundColor: colors.white,
  },
});
