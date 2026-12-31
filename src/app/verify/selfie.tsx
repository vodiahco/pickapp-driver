import { StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/art';
import { CameraScreen } from '@/components/camera-screen';
import { useFinishStep } from '@/lib/navigation';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

export default function Selfie() {
  const { state, act } = useDriver();
  const finish = useFinishStep('identity');

  return (
    <CameraScreen
      title="Identity check"
      heading="Fit your face in the frame"
      hint="We compare this with your licence photo. Passengers never see it."
      caption="Step 4 of 4. Hold still"
      selfie
      onPhoto={async (uri) => {
        if (await act({ type: 'addSelfie', uri })) await finish();
      }}
      onKeep={state.selfie ? finish : undefined}>
      <View style={s.guide}>
        <Avatar size={240} uri={state.selfie?.uri} example />
      </View>
    </CameraScreen>
  );
}

const s = StyleSheet.create({
  guide: {
    alignSelf: 'center',
    width: 250,
    height: 320,
    marginTop: 24,
    borderRadius: 125,
    borderWidth: 4,
    borderColor: colors.brand,
    backgroundColor: colors.ink2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
});
