import { Fragment, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { UploadRow } from '@/components/rows';
import { Screen } from '@/components/screen';
import { Button, Card, CodeTile, Gap, Lines, Toggle, Txt } from '@/components/ui';
import { airports } from '@/data/sample';
import { useContinue } from '@/lib/navigation';
import { useDriver } from '@/state/provider';
import { colors, radius } from '@/theme';

export default function Work() {
  const { state, dispatch } = useDriver();
  const goOn = useContinue('work');
  const [selected, setSelected] = useState(state.airports);
  const [nearby, setNearby] = useState(state.nearby);

  // Without a permit, the driver can only be found nearby, so one of the two is needed.
  const hasPermit = selected.some((code) => state.permits[code]?.status === 'added');
  const listed = nearby || hasPermit;

  const toggle = (code: string) =>
    setSelected(selected.includes(code) ? selected.filter((c) => c !== code) : [...selected, code]);

  const save = () => {
    dispatch({ type: 'saveWork', airports: selected, nearby });
    goOn();
  };

  return (
    <Screen title="Where you work" footer={<Button title="Save and continue" disabled={!listed} onPress={save} />}>
      <Txt variant="title">Which airport do you work at?</Txt>
      <Txt color={colors.muted}>
        You need that airport’s FAAN permit to be listed there. Without it, passengers can still find you nearby.
      </Txt>
      <Gap />
      {airports.map(({ code, name, short, note }) => {
        const checked = selected.includes(code);
        return (
          <Fragment key={code}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityLabel={name}
              accessibilityState={{ checked }}
              aria-checked={checked}
              onPress={() => toggle(code)}
              style={[s.airport, checked && s.airportChecked]}>
              <CodeTile text={code} color={checked ? colors.brand : colors.ground} />
              <Lines title={name} note={note} />
              <View style={[s.box, checked && { backgroundColor: colors.ink, borderColor: colors.ink }]}>
                {checked && <Icon name="check" size={18} color={colors.brand} />}
              </View>
            </Pressable>
            {checked && (
              <UploadRow
                title="FAAN airport permit"
                hint={`For ${short} airport`}
                doc={state.permits[code]}
                onUpload={() => dispatch({ type: 'uploadPermit', code })}
              />
            )}
          </Fragment>
        );
      })}
      <Gap />
      <Card>
        <Lines title="Show me to people nearby" note="Uses your location while you’re available" />
        <Toggle label="Show me to people nearby" value={nearby} onChange={setNearby} />
      </Card>
      {!listed && (
        <Txt variant="small" color={colors.bad} accessibilityLiveRegion="polite">
          Add an airport permit or turn on nearby, so passengers can find you.
        </Txt>
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  airport: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.card,
    backgroundColor: colors.white,
  },
  airportChecked: { borderWidth: 2, borderColor: colors.ink, padding: 11 },
  box: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.line,
    borderRadius: radius.tile,
    backgroundColor: colors.white,
  },
});
