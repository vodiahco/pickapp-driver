import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { IconRow } from '@/components/rows';
import { Screen } from '@/components/screen';
import { Button, Card, Chevron, CodeTile, Gap, Lines, Notice, Tile, Toggle, Txt } from '@/components/ui';
import { sampleStats } from '@/data/sample';
import { listedAirports } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors, type } from '@/theme';

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useDriver();
  const { available } = state;
  const setAvailable = (value: boolean) => dispatch({ type: 'setAvailable', available: value });

  const listed = listedAirports(state);
  const toConfirm = state.pickups.find((p) => !p.confirmed);
  const next = state.pickups.find((p) => p.confirmed);

  const header = (
    <View style={[s.header, { paddingTop: insets.top + 12 }]}>
      <View style={{ flex: 1, gap: 4 }}>
        <Txt accessibilityRole="header" style={type.title} color={available ? colors.brand : colors.white}>
          {available ? 'You’re available' : 'You’re hidden'}
        </Txt>
        <Txt variant="small" color={colors.white}>
          {available ? 'Passengers can see you and call' : 'Nobody can call you from PickApp'}
        </Txt>
      </View>
      <Toggle label="Available for pickups" value={available} onChange={setAvailable} />
    </View>
  );

  const nextPickup = next && (
    <>
      <Txt variant="heading">Next pickup</Txt>
      <IconRow
        icon={next.toAirport ? 'car' : 'plane'}
        tile={colors.brand}
        title={`${next.shortDay}, ${next.time}`}
        note={`${next.passenger}, ${next.trip}`}
        onPress={() => router.push(`/pickup/${next.id}`)}
      />
    </>
  );

  if (!available) {
    const places = [listed[0] && `at ${listed[0].short} airport`, state.nearby && 'to people nearby'].filter(Boolean);
    return (
      <Screen tab header={header} top={20}>
        <Txt variant="heading">Ready for a pickup?</Txt>
        <Txt color={colors.muted}>Turn on availability to appear {places.join(' and ')}.</Txt>
        <Gap />
        <Button title="Go available" onPress={() => setAvailable(true)} />
        <Gap />
        {nextPickup}
        {next && <Notice icon="clock">You still need to do pickups you’ve already confirmed.</Notice>}
      </Screen>
    );
  }

  return (
    <Screen tab header={header} top={20}>
      <Txt variant="heading">You’re listed at</Txt>
      {listed.map((airport) => (
        <Card
          key={airport.code}
          onPress={() => router.push('/verify/work')}
          label={`${airport.listing}. Change where you’re waiting`}
          style={{ padding: 12 }}>
          <CodeTile text={airport.code} />
          <Lines title={airport.listing} note="Change where you’re waiting" />
          <Chevron />
        </Card>
      ))}
      {listed.length === 0 && (
        <IconRow
          icon="car"
          title={state.nearby ? 'Nearby only' : 'Not listed anywhere yet'}
          note="Add an airport permit to be listed there"
          onPress={() => router.push('/verify/work')}
        />
      )}
      {toConfirm && (
        <Card style={{ flexDirection: 'column', alignItems: 'stretch', padding: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Tile color={colors.ink}>
              <Icon name="calendar" color={colors.brand} />
            </Tile>
            <Lines
              title={`${toConfirm.passenger} saved a pickup`}
              note={`${toConfirm.shortDay}, ${toConfirm.time}, ${toConfirm.toAirport ? 'to the airport' : 'international'}`}
            />
          </View>
          <Button title="Check and confirm" onPress={() => router.push(`/pickup/${toConfirm.id}`)} />
        </Card>
      )}
      {nextPickup}
      <Txt variant="heading">This week</Txt>
      <Card style={{ padding: 16, gap: 8 }}>
        {[
          [sampleStats.calls, 'Calls'],
          [sampleStats.pickups, 'Pickups'],
          [sampleStats.rating, 'Rating'],
        ].map(([value, label]) => (
          <View key={label} style={{ flex: 1, alignItems: 'center', gap: 4 }} accessible accessibilityLabel={`${label}, ${value}`}>
            <Txt style={type.heading}>{value}</Txt>
            <Txt variant="small" color={colors.muted}>
              {label}
            </Txt>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const s = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 20,
    backgroundColor: colors.ink,
  },
});
