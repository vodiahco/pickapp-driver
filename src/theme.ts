import type { TextStyle } from 'react-native';

/** Colours from the PickApp Figma file. Blue is for accents only: buttons and tabs are ink. */
export const colors = {
  ink: '#101114',
  ink2: '#24262b',
  brand: '#1da1f2',
  brandSoft: '#e8f4fd',
  brandDeep: '#0a73b7',
  white: '#ffffff',
  /** The grey behind cards, fields and second-choice buttons. */
  fill: '#f3f4f6',
  line: '#e6e8eb',
  muted: '#5c626b',
  mutedOnInk: '#b4bac5',
  good: '#177245',
  goodSoft: '#e2f4ea',
  bad: '#b9301f',
  badSoft: '#fce9e6',
  whatsapp: '#25d366',
} as const;

export const radius = { control: 10, card: 14, pill: 20, sheet: 20 } as const;

export const shadow = { boxShadow: '0px 4px 16px rgba(15, 18, 23, 0.14)' } as const;

export const fonts = {
  regular: 'HankenGrotesk_400Regular',
  medium: 'HankenGrotesk_500Medium',
  semibold: 'HankenGrotesk_600SemiBold',
  bold: 'HankenGrotesk_700Bold',
} as const;

/** Text styles from the Figma file. */
export const type = {
  display: { fontFamily: fonts.bold, fontSize: 34, lineHeight: 40, letterSpacing: -0.85 },
  title: { fontFamily: fonts.bold, fontSize: 26, lineHeight: 32, letterSpacing: -0.52 },
  code: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 22 },
  heading: { fontFamily: fonts.semibold, fontSize: 18, lineHeight: 24, letterSpacing: -0.18 },
  label: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22, letterSpacing: -0.08 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24, letterSpacing: -0.08 },
  smallStrong: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 20 },
  small: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20 },
  tab: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16 },
} as const satisfies Record<string, TextStyle>;
