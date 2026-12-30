import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Button, CodeTile, Lines, Question } from '@/components/ui';
import { airports } from '@/data/sample';
import { useDriver } from '@/state/provider';
import { colors, radius } from '@/theme';

export default function Airports() {
  const router = useRouter();
  const { state, dispatch } = useDriver();
  const selected = state.airports;

  // Kept in the order of the list, because each one gets its own permit screen next.
  const toggle = (code: string) =>
    dispatch({
      type: 'setAirports',
      airports: airports.map((a) => a.code).filter((c) => (c === code ? !selected.includes(c) : selected.includes(c))),
    });

  return (
    <Screen
      title="Where you work"
      progress={[1, selected.length + 3]}
      footer={
        <Button
          title="Save and continue"
          onPress={() => router.push(selected.length ? `/verify/permit/${selected[0]}` : '/verify/nearby')}
        />
      }>
      <Question title="Which airport do you work at?">
        You need that airport’s FAAN permit to be listed there. Without it, passengers can still find you nearby.
      </Question>
      {airports.map(({ code, name, note }) => {
        const checked = selected.includes(code);
        return (
          <Pressable
            key={code}
            accessibilityRole="checkbox"
            accessibilityLabel={name}
            accessibilityState={{ checked }}
            aria-checked={checked}
            onPress={() => toggle(code)}
            style={[s.airport, checked && s.airportChecked]}>
            <CodeTile text={code} color={checked ? colors.brandSoft : colors.white} />
            <Lines title={name} note={note} />
            <View style={[s.box, checked && { backgroundColor: colors.ink }]}>
              {checked && <Icon name="check" size={18} color={colors.brand} />}
            </View>
          </Pressable>
        );
      })}
    </Screen>
  );
}

const s = StyleSheet.create({
  airport: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    borderRadius: radius.card,
    backgroundColor: colors.fill,
  },
  airportChecked: { borderColor: colors.ink, backgroundColor: colors.white },
  box: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.control,
    backgroundColor: colors.line,
  },
});
