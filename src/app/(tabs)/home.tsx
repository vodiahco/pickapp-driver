import { Redirect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MapDrawing } from '@/components/art';
import { Icon } from '@/components/icon';
import { Problem } from '@/components/screen';
import { Button, Divider, Tile, Toggle, Txt } from '@/components/ui';
import type { LocationStatus } from '@/lib/location';
import type { Call } from '@/models';
import { callPlace, hasLivePlan, listedAirports } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors, radius, shadow, type } from '@/theme';

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { state, act, location } = useDriver();
  const { available, stats } = state;
  const planned = hasLivePlan(state);

  const setAvailable = (value: boolean) => {
    if (!planned) return router.push('/subscription');
    act({ type: 'setAvailable', available: value });
    if (value && state.nearby) location.turnOn();
  };

  if (!state.signedIn) return <Redirect href="/" />;

  const listed = listedAirports(state).map((airport) => airport.short);
  const latest = state.calls[0];

  const where =
    listed.length === 1
      ? `${listed[0]} airport`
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
          <Problem />
          {available ? (
            <>
              {latest && (
                <>
                  <Txt variant="heading">Latest call</Txt>
                  <View style={s.row}>
                    <Tile round>
                      <Txt variant="label">{latest.passenger[0]}</Txt>
                    </Tile>
                    <TwoLines
                      title={latest.passenger}
                      note={`Called ${latest.day.toLowerCase()} at ${latest.time} ${callText(latest)}`}
                    />
                  </View>
                  <Button title="See all calls" variant="secondary" style={s.button} onPress={() => router.navigate('/calls')} />
                  <Divider />
                </>
              )}
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {[
                  [stats.calls, 'Calls this week'],
                  [stats.reviews, 'Reviews'],
                  [stats.reviews ? stats.rating.toFixed(1) : 'New', 'Rating'],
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
              <Txt variant="title">{planned ? 'Ready for calls?' : 'Not listed yet'}</Txt>
              <Txt color={colors.muted}>
                {planned ? `Go available to appear ${places}.` : `You can appear ${places} once your subscription is active.`}
              </Txt>
              <Button title={planned ? 'Go available' : 'See your subscription'} style={s.button} onPress={() => setAvailable(true)} />
            </>
          )}
        </View>
      </ScrollView>
      <View style={[s.status, { top: insets.top + 8 }]}>
        <TwoLines
          title={available ? 'You’re available' : planned ? 'You’re hidden' : 'You’re not listed'}
          note={available ? where : 'Passengers can’t see or call you'}
        />
        <Toggle label="Available for calls" value={available} onChange={setAvailable} />
      </View>
      <LocationPill top={insets.top + 86} {...location} />
    </View>
  );
}

/** "from Lagos airport", "near you, Ikeja" or "about car hire". */
function callText(call: Call) {
  const place = callPlace(call);
  if (call.service === 'rides' && call.airport) return `from ${place}`;
  const text = place[0].toLowerCase() + place.slice(1);
  return call.service === 'rides' ? text : `about ${text}`;
}

const TwoLines = ({ title, note }: { title: string; note: string }) => (
  <View style={{ flex: 1 }}>
    <Txt variant="label">{title}</Txt>
    <Txt variant="small" color={colors.muted}>
      {note}
    </Txt>
  </View>
);

const pillText: Record<Exclude<LocationStatus, 'off' | 'on'>, string> = {
  ask: 'Turn on location to be found nearby',
  blocked: 'Allow location to be found nearby',
  finding: 'Finding where you are',
  failed: 'We can’t find where you are. Try again',
};

/** Not in the Figma file yet: tells the driver whether people nearby can find them. */
function LocationPill({ top, status, location, turnOn }: { top: number } & ReturnType<typeof useDriver>['location']) {
  if (status === 'off') return null;
  const time = location?.recordedAt.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const text = status === 'on' ? `Location updated at ${time}` : pillText[status];
  const waiting = status === 'on' || status === 'finding';
  return (
    <View style={[s.pillRow, { top }]} pointerEvents="box-none">
      <Pressable
        accessibilityRole={waiting ? 'text' : 'button'}
        disabled={waiting}
        onPress={turnOn}
        style={({ pressed }) => [s.pill, !waiting && { backgroundColor: colors.ink }, pressed && { opacity: 0.8 }]}>
        <Icon name="pin" size={16} color={waiting ? colors.brandDeep : colors.white} />
        <Txt variant="small" color={waiting ? colors.ink : colors.white} style={{ flexShrink: 1 }}>
          {text}
        </Txt>
      </Pressable>
    </View>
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
  pillRow: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
  pill: {
    ...shadow,
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
  },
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
