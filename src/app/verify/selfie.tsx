import { Pressable, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/art';
import { Screen } from '@/components/screen';
import { Gap, Txt } from '@/components/ui';
import { useContinue } from '@/lib/navigation';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

export default function Selfie() {
  const { state, dispatch } = useDriver();
  const goOn = useContinue('identity');

  const take = () => {
    dispatch({ type: 'takeSelfie' });
    goOn();
  };

  return (
    <Screen
      title="Identity check"
      background={colors.ink}
      dark
      gap={16}
      top={16}
      footer={
        <View style={{ alignItems: 'center', paddingBottom: 22 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Take selfie"
            onPress={take}
            style={({ pressed }) => [s.shutter, pressed && { backgroundColor: colors.brandSoft }]}
          />
        </View>
      }>
      <Txt variant="title" color={colors.white} center>
        Fit your face in the frame
      </Txt>
      <Txt color={colors.mutedOnInk} center style={{ paddingHorizontal: 8 }}>
        We compare this with your licence photo. Passengers never see it.
      </Txt>
      <Gap size={8} />
      <View style={s.guide}>
        {/* TODO: replace the picture with the front camera. */}
        <Avatar size={240} uri={state.photoUri} />
      </View>
      <Txt variant="heading" accessibilityRole="text" color={colors.white} center>
        Hold still
      </Txt>
    </Screen>
  );
}

const s = StyleSheet.create({
  guide: {
    alignSelf: 'center',
    width: 250,
    height: 320,
    borderRadius: 125,
    borderWidth: 4,
    borderColor: colors.brand,
    backgroundColor: colors.ink2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  shutter: { width: 76, height: 76, borderRadius: 38, borderWidth: 6, borderColor: colors.brand, backgroundColor: colors.white },
});
