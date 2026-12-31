import { useState, type ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type ViewStyle,
} from 'react-native';

import { Icon, WhatsAppIcon, type IconName } from '@/components/icon';
import { useDriver } from '@/state/provider';
import { colors, radius, type } from '@/theme';

export function Txt({
  variant = 'body',
  color = colors.ink,
  center,
  style,
  ...rest
}: TextProps & { variant?: keyof typeof type; color?: string; center?: boolean }) {
  const heading = variant === 'display' || variant === 'title' || variant === 'heading';
  return (
    <Text
      accessibilityRole={heading ? 'header' : undefined}
      {...rest}
      style={[type[variant], { color }, center && { textAlign: 'center' }, style]}
    />
  );
}

export const Gap = ({ size = 4 }: { size?: number }) => <View style={{ height: size }} />;

/** The question at the top of a screen, with a line of help under it. */
export const Question = ({ title, children }: { title: string; children?: ReactNode }) => (
  <>
    <Txt variant="title">{title}</Txt>
    {!!children && <Txt color={colors.muted}>{children}</Txt>}
    <Gap />
  </>
);

type ButtonProps = {
  title: string;
  onPress: () => unknown;
  variant?: 'primary' | 'secondary' | 'text';
  whatsapp?: boolean;
  /** White text, for a text button on a dark screen. */
  light?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({ title, onPress, variant = 'primary', whatsapp, light, disabled: off, style }: ButtonProps) {
  // Nothing can be sent twice, or left behind, while something is on its way.
  const disabled = useDriver().busy || off;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        variant === 'primary' && { backgroundColor: colors.ink },
        variant === 'secondary' && { backgroundColor: colors.fill },
        disabled ? { opacity: 0.4 } : pressed && { opacity: 0.8 },
        style,
      ]}>
      {whatsapp && <WhatsAppIcon />}
      <Txt variant="label" color={light || variant === 'primary' ? colors.white : colors.ink}>
        {title}
      </Txt>
    </Pressable>
  );
}

/** The small black button on document rows. */
export function SmallButton({ title, label, onPress }: { title: string; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      onPress={onPress}
      style={({ pressed }) => [s.small, pressed && { opacity: 0.8 }]}>
      <Txt variant="small" color={colors.white}>
        {title}
      </Txt>
    </Pressable>
  );
}

export function Card({
  children,
  onPress,
  label,
  style,
}: {
  children: ReactNode;
  onPress?: () => void;
  label?: string;
  style?: StyleProp<ViewStyle>;
}) {
  if (!onPress) return <View style={[s.card, style]}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [s.card, style, pressed && { backgroundColor: colors.line }]}>
      {children}
    </Pressable>
  );
}

/** A row in a plain list, with a line under it. */
export function ListRow({ children, onPress, label }: { children: ReactNode; onPress?: () => void; label?: string }) {
  if (!onPress) return <View style={s.listRow}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [s.listRow, pressed && { opacity: 0.6 }]}>
      {children}
    </Pressable>
  );
}

export function Tile({
  children,
  color = colors.fill,
  width = 44,
  height = width,
  round,
}: {
  children: ReactNode;
  color?: string;
  width?: number;
  height?: number;
  round?: boolean;
}) {
  return <View style={[s.tile, { backgroundColor: color, width, height }, round && { borderRadius: width / 2 }]}>{children}</View>;
}

/** A code or time in a coloured tile, such as LOS or 18:20. */
export const CodeTile = ({ text, color = colors.white }: { text: string; color?: string }) => (
  <Tile width={64} height={52} color={color}>
    <Txt variant="code">{text}</Txt>
  </Tile>
);

/** The two lines of text used on almost every row. */
export function Lines({
  title,
  note,
  noteColor = colors.muted,
  titleColor,
  big,
  flat,
}: {
  title: string;
  titleColor?: string;
  note: string;
  noteColor?: string;
  big?: boolean;
  /** Takes its own height, for use above other lines. */
  flat?: boolean;
}) {
  return (
    <View style={flat ? { gap: 4 } : s.lines}>
      <Txt variant={big ? 'heading' : 'label'} color={titleColor} accessibilityRole="text">
        {title}
      </Txt>
      <Txt variant="small" color={noteColor}>
        {note}
      </Txt>
    </View>
  );
}

export const Chevron = () => <Icon name="right" size={20} color={colors.muted} />;

export const Divider = () => <View style={{ height: 1, backgroundColor: colors.line }} />;

export function Notice({ icon, bad, children }: { icon: IconName; bad?: boolean; children: string }) {
  return (
    <View style={[s.notice, bad && { backgroundColor: colors.badSoft }]}>
      <Icon name={icon} color={bad ? colors.bad : colors.ink} />
      <Txt variant="small" style={{ flex: 1 }}>
        {children}
      </Txt>
    </View>
  );
}

export function Field({
  label,
  error,
  style,
  onBlur,
  hideLabel,
  ...input
}: TextInputProps & { label: string; hideLabel?: boolean; error?: string; style?: StyleProp<ViewStyle> }) {
  const [focused, setFocused] = useState(false);
  const [touched, setTouched] = useState(false);
  const shown = touched && !focused ? error : undefined;
  return (
    <View style={[{ gap: 8 }, style]}>
      {!hideLabel && <Txt variant="small">{label}</Txt>}
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        selectionColor={colors.brand}
        {...input}
        onFocus={() => setFocused(true)}
        onBlur={(event) => {
          setFocused(false);
          setTouched(true);
          onBlur?.(event);
        }}
        style={[s.input, input.multiline && s.area, focused && s.inputFocused, !!shown && { borderColor: colors.bad }]}
      />
      {shown && (
        <Txt variant="small" color={colors.bad} accessibilityLiveRegion="polite">
          {shown}
        </Txt>
      )}
    </View>
  );
}

export function Options({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <View style={{ gap: 8 }}>
      <Txt variant="small">{label}</Txt>
      <View style={s.options} accessibilityRole="radiogroup" accessibilityLabel={label}>
        {options.map((option) => {
          const checked = option === value;
          return (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityLabel={option}
              accessibilityState={{ checked }}
              aria-checked={checked}
              hitSlop={4}
              onPress={() => onChange(option)}
              style={[s.option, checked && { backgroundColor: colors.ink }]}>
              <Txt variant="small" color={checked ? colors.white : colors.ink}>
                {option}
              </Txt>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function Toggle({ value, onChange, label }: { value: boolean; onChange: (value: boolean) => void; label: string }) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      aria-checked={value}
      hitSlop={8}
      onPress={() => onChange(!value)}
      style={[s.toggle, { backgroundColor: value ? colors.brand : colors.muted, alignItems: value ? 'flex-end' : 'flex-start' }]}>
      <View style={s.knob} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  button: {
    minHeight: 54,
    borderRadius: radius.control,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  small: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: colors.fill,
    borderRadius: radius.card,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 4,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  tile: { borderRadius: radius.control, alignItems: 'center', justifyContent: 'center' },
  lines: { flex: 1, gap: 4 },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: radius.control,
    backgroundColor: colors.brandSoft,
  },
  input: {
    ...type.body,
    lineHeight: undefined,
    minHeight: 54,
    // The border is always there, so the text doesn't move when it shows.
    paddingHorizontal: 14,
    paddingVertical: 0,
    borderWidth: 2,
    borderColor: colors.fill,
    borderRadius: radius.control,
    backgroundColor: colors.fill,
    color: colors.ink,
    outlineWidth: 0,
  },
  inputFocused: { borderColor: colors.ink, backgroundColor: colors.white },
  area: { minHeight: 150, lineHeight: 24, paddingVertical: 14, textAlignVertical: 'top' },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    backgroundColor: colors.fill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggle: { width: 56, height: 34, borderRadius: 17, padding: 4, justifyContent: 'center' },
  knob: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.white },
});
