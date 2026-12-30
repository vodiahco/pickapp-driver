import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Txt } from '@/components/ui';
import { colors, radius } from '@/theme';

/** A list of answers where the driver picks one. */
export function Choices<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Record<T, string>;
  value: T | null;
  onChange: (value: T) => void;
}) {
  return (
    <View style={{ gap: 8 }} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {(Object.keys(options) as T[]).map((id) => {
        const checked = id === value;
        return (
          <Pressable
            key={id}
            accessibilityRole="radio"
            accessibilityLabel={options[id]}
            accessibilityState={{ checked }}
            aria-checked={checked}
            onPress={() => onChange(id)}
            style={[s.option, checked && s.checked]}>
            <Txt variant="label" style={{ flex: 1 }}>
              {options[id]}
            </Txt>
            <View style={[s.dot, checked && { backgroundColor: colors.ink }]}>
              {checked && <Icon name="check" size={14} color={colors.white} />}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  // The border is always there, so nothing moves when an answer is picked.
  option: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderWidth: 2,
    borderColor: colors.fill,
    borderRadius: radius.card,
    backgroundColor: colors.fill,
  },
  checked: { borderColor: colors.ink, backgroundColor: colors.white },
  dot: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.line },
});
