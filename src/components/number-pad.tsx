import { useEffect, useEffectEvent } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { Txt } from '@/components/ui';
import { colors, radius } from '@/theme';

const rows = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['', '0', 'delete']];

export function NumberPad({ value, onChange, max }: { value: string; onChange: (value: string) => void; max: number }) {
  const insets = useSafeAreaInsets();
  const press = (key: string) => {
    if (key === 'delete') onChange(value.slice(0, -1));
    else if (value.length < max) onChange(value + key);
  };

  // In a browser, the computer's own number keys work too.
  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (/^\d$/.test(event.key)) press(event.key);
    if (event.key === 'Backspace') press('delete');
  });
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const listener = (event: KeyboardEvent) => onKey(event);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  return (
    <View style={[s.pad, { paddingBottom: insets.bottom + 8 }]}>
      {rows.map((row) => (
        <View key={row.join()} style={s.row}>
          {row.map((key) =>
            key ? (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityLabel={key === 'delete' ? 'Delete' : key}
                onPress={() => press(key)}
                style={({ pressed }) => [
                  s.key,
                  key !== 'delete' && { backgroundColor: colors.white },
                  pressed && { backgroundColor: colors.line },
                ]}>
                {key === 'delete' ? (
                  <Icon name="delete" />
                ) : (
                  <Txt variant="heading" accessibilityRole="text">
                    {key}
                  </Txt>
                )}
              </Pressable>
            ) : (
              <View key="blank" style={s.key} />
            ),
          )}
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  pad: { backgroundColor: colors.fill, padding: 8, gap: 8 },
  row: { flexDirection: 'row', gap: 8 },
  key: { flex: 1, height: 48, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center' },
});
