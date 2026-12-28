import type { TextStyle } from 'react-native';

/** Colours from the PickApp Figma file. */
export const colors = {
  ink: '#16181d',
  ink2: '#2a2e36',
  brand: '#1da1f2',
  brandSoft: '#e1f2fe',
  white: '#ffffff',
  ground: '#f3f5f7',
  line: '#dde2e8',
  muted: '#5b6270',
  mutedOnInk: '#b4bac5',
  good: '#177245',
  goodSoft: '#e2f4ea',
  bad: '#b9301f',
  badSoft: '#fce9e6',
  whatsapp: '#25d366',
} as const;

export const radius = { tile: 8, control: 12, card: 16 } as const;

export const fonts = {
  regular: 'Barlow_400Regular',
  medium: 'Barlow_500Medium',
  semibold: 'Barlow_600SemiBold',
  condensed: 'BarlowSemiCondensed_600SemiBold',
  condensedBold: 'BarlowSemiCondensed_700Bold',
} as const;

/** Text styles from the Figma file: size, then line height. */
export const type = {
  display: { fontFamily: fonts.condensedBold, fontSize: 38, lineHeight: 40 },
  title: { fontFamily: fonts.condensed, fontSize: 28, lineHeight: 32 },
  code: { fontFamily: fonts.condensedBold, fontSize: 22, lineHeight: 24 },
  heading: { fontFamily: fonts.semibold, fontSize: 20, lineHeight: 24 },
  label: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 23 },
  small: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 19 },
  tab: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16 },
} as const satisfies Record<string, TextStyle>;
