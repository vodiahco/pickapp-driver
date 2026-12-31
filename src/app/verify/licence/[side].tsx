import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/art';
import { CameraScreen, frame } from '@/components/camera-screen';
import { homeFor, useStartAt } from '@/lib/navigation';
import { useDriver } from '@/state/provider';
import { getState } from '@/state/store';
import { colors } from '@/theme';

export default function Licence() {
  const router = useRouter();
  const startAt = useStartAt();
  const side = useLocalSearchParams<{ side: string }>().side === 'back' ? 'back' : 'front';
  const { state, act } = useDriver();
  const photo = state.licence[side];

  const goOn = () => {
    const { stage, licence } = getState();
    // A driver fixing one side, or renewing both, is done after that.
    if (side === 'front' && (stage !== 'fix' || !licence.back)) router.push('/verify/licence/back');
    else if (stage === 'signup') router.push('/verify/nin');
    else startAt(homeFor({ stage }));
  };

  return (
    <CameraScreen
      title="Identity check"
      heading={side === 'front' ? 'Front of your licence' : 'Back of your licence'}
      hint="Put it on a dark surface and keep all four corners in view."
      caption={side === 'front' ? 'Step 1 of 4' : 'Step 2 of 4'}
      onPhoto={async (uri) => {
        if (await act({ type: 'addLicence', side, uri })) goOn();
      }}
      onKeep={photo ? goOn : undefined}>
      <View style={[frame, s.frame]}>
        {photo?.uri ? (
          <Image source={{ uri: photo.uri }} style={{ width: '100%', height: '100%' }} resizeMode="contain" accessibilityLabel="Your photo" />
        ) : (
          <View style={s.card} accessible accessibilityLabel="Example of the photo we need">
            {side === 'front' && <Avatar size={104} example />}
            <View style={{ gap: 10 }}>
              {[104, 73, 88].map((width) => (
                <View key={width} style={[s.line, { width }]} />
              ))}
            </View>
          </View>
        )}
      </View>
    </CameraScreen>
  );
}

const s = StyleSheet.create({
  frame: { height: 260, alignItems: 'center', justifyContent: 'center' },
  card: {
    width: 291,
    maxWidth: '88%',
    height: 187,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 21,
    padding: 21,
    borderRadius: 26,
    backgroundColor: colors.goodSoft,
    overflow: 'hidden',
  },
  line: { height: 13, borderRadius: 5, backgroundColor: colors.muted, opacity: 0.5 },
});
