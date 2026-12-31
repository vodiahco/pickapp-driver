import { Image, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { live } from '@/api/client';
import { Icon } from '@/components/icon';
import { Tile } from '@/components/ui';
import { colors } from '@/theme';

/**
 * The driver's own photo. Without one, the sample version shows the portrait from the designs.
 * `example` always shows the sample portrait, on screens that explain which photo we need.
 */
export function Avatar({ size, uri, example }: { size: number; uri?: string | null; example?: boolean }) {
  if (!uri && !example && live) {
    return (
      <Tile round width={size} color={colors.line}>
        <Icon name="user" size={size / 2} color={colors.muted} />
      </Tile>
    );
  }
  return (
    <Image
      source={uri ? { uri } : require('@/assets/images/sample/avatar.webp')}
      style={{ width: size, height: size, borderRadius: size / 2 }}
      accessibilityLabel={uri || !example ? 'Driver photo' : 'Example photo'}
    />
  );
}

/** The blue badge next to a verified driver's name. */
export function VerifiedBadge({ size = 20 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 80 80" fill="none" accessibilityLabel="Verified">
      <Path
        fill={colors.brand}
        d="M12.8334 28.7333C12.3468 26.5417 12.4215 24.2628 13.0506 22.1078C13.6796 19.9528 14.8425 17.9915 16.4316 16.4057C18.0207 14.82 19.9844 13.6611 22.1407 13.0366C24.297 12.4121 26.5761 12.3422 28.7667 12.8333C29.9724 10.9477 31.6334 9.39586 33.5965 8.32095C35.5597 7.24604 37.7619 6.68262 40 6.68262C42.2382 6.68262 44.4404 7.24604 46.4035 8.32095C48.3667 9.39586 50.0277 10.9477 51.2334 12.8333C53.4273 12.3401 55.7103 12.4097 57.87 13.0357C60.0298 13.6617 61.9961 14.8238 63.5862 16.4138C65.1762 18.0039 66.3383 19.9702 66.9643 22.13C67.5903 24.2898 67.66 26.5728 67.1667 28.7667C69.0524 29.9724 70.6042 31.6333 71.6791 33.5965C72.754 35.5597 73.3174 37.7618 73.3174 40C73.3174 42.2382 72.754 44.4403 71.6791 46.4035C70.6042 48.3666 69.0524 50.0276 67.1667 51.2333C67.6578 53.4239 67.5879 55.703 66.9634 57.8593C66.3389 60.0156 65.18 61.9794 63.5943 63.5684C62.0085 65.1575 60.0472 66.3205 57.8922 66.9495C55.7372 67.5785 53.4583 67.6532 51.2667 67.1667C50.0626 69.0595 48.4003 70.618 46.4338 71.6977C44.4673 72.7774 42.2601 73.3435 40.0167 73.3435C37.7733 73.3435 35.5661 72.7774 33.5996 71.6977C31.6331 70.618 29.9708 69.0595 28.7667 67.1667C26.5761 67.6578 24.297 67.5878 22.1407 66.9633C19.9844 66.3388 18.0207 65.18 16.4316 63.5943C14.8425 62.0085 13.6796 60.0472 13.0506 57.8922C12.4215 55.7372 12.3468 53.4582 12.8334 51.2667C10.9332 50.0641 9.36808 48.4006 8.28353 46.4307C7.19898 44.4608 6.63025 42.2487 6.63025 40C6.63025 37.7513 7.19898 35.5391 8.28353 33.5693C9.36808 31.5994 10.9332 29.9359 12.8334 28.7333Z"
      />
      <Path d="M29 40.6667L36.6667 48.3334L51.3333 32.6667" stroke={colors.white} strokeWidth={6.66667} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

const roads: [width: number, paths: string[]][] = [
  [18, ['M-10 250C90 230 160 280 250 250C340 220 360 200 400 210', 'M150 -10C160 120 140 200 170 300C200 400 210 520 190 860']],
  [9, ['M-10 90L400 50', 'M-10 160L220 140L400 300', 'M60 -10L50 520', 'M300 -10L320 520', 'M-10 440L400 400', 'M170 340L400 350', 'M-10 740L400 720', 'M80 660L90 860', 'M300 640L310 860']],
  [5, ['M110 -10L105 240', 'M230 60L240 250', 'M110 300L115 540', 'M250 260V510', 'M-10 500L190 480', 'M-10 375L170 365', 'M200 460L400 455', 'M355 40L370 500']],
];

/** TODO: replace the drawing with a real map (react-native-maps) once locations are real. */
export function MapDrawing({ faded }: { faded?: boolean }) {
  return (
    <View
      style={[StyleSheet.absoluteFill, faded && { opacity: 0.55 }]}
      importantForAccessibility="no-hide-descendants"
      aria-hidden>
      <Svg width="100%" height="100%" viewBox="0 0 390 844" preserveAspectRatio="xMidYMin slice" fill="none">
        <Path d="M400 -10H-10V854H400V-10Z" fill="#ECEFF2" />
        <Path d="M-10 560C80 520 120 600 210 570C300 540 340 500 400 530V640C330 610 290 660 210 680C130 700 70 640 -10 670V560Z" fill="#CDE5F4" />
        <Path d="M230 90H350V200H250L230 90Z" fill="#DCEDDD" />
        <Path d="M20 330H110V410H30L20 330Z" fill="#DCEDDD" />
        {roads.map(([width, paths]) =>
          paths.map((d) => <Path key={d} d={d} stroke={colors.white} strokeWidth={width} strokeLinecap="round" />),
        )}
      </Svg>
    </View>
  );
}
