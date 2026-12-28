import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/art';
import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Button, Card, Field, Gap, Txt } from '@/components/ui';
import { digits, licenceComplete } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors, radius } from '@/theme';

export default function Identity() {
  const router = useRouter();
  const { state, dispatch } = useDriver();
  const { licence, nin } = state;

  return (
    <Screen
      title="Identity check"
      footer={
        <Button
          title="Continue to selfie"
          disabled={!licenceComplete(licence, nin)}
          onPress={() => router.push('/verify/selfie')}
        />
      }>
      <Txt variant="title">Photograph your driver’s licence</Txt>
      <Txt color={colors.muted}>Put it on a dark surface and keep all four corners in view.</Txt>
      <Gap />
      <LicenceSide title="Front" added={licence.front} onChange={(added) => dispatch({ type: 'setLicence', side: 'front', added })} />
      <LicenceSide title="Back" added={licence.back} onChange={(added) => dispatch({ type: 'setLicence', side: 'back', added })} />
      <Field
        label="National Identification Number (NIN)"
        placeholder="11 digits"
        value={nin}
        onChangeText={(text) => dispatch({ type: 'setNin', nin: digits(text).slice(0, 11) })}
        error={nin.length === 11 ? undefined : `Your NIN has 11 digits. You’ve entered ${nin.length}.`}
        keyboardType="number-pad"
        inputMode="numeric"
      />
    </Screen>
  );
}

function LicenceSide({ title, added, onChange }: { title: string; added: boolean; onChange: (added: boolean) => void }) {
  return (
    <Card style={{ flexDirection: 'column', alignItems: 'stretch', padding: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        {added ? (
          <View style={[s.photo, { backgroundColor: colors.goodSoft }]}>
            {title === 'Front' && <Avatar size={40} />}
            <View style={{ gap: 4 }}>
              {[40, 28, 34].map((width) => (
                <View key={width} style={{ width, height: 5, borderRadius: 2, backgroundColor: colors.muted, opacity: 0.5 }} />
              ))}
            </View>
          </View>
        ) : (
          <View style={[s.photo, s.empty]}>
            <Icon name="camera" color={colors.muted} />
          </View>
        )}
        <View style={{ flex: 1, gap: 4 }}>
          <Txt variant="label">{title}</Txt>
          {added ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Icon name="check" size={18} color={colors.good} />
              <Txt variant="small" color={colors.good}>
                Clear photo
              </Txt>
            </View>
          ) : (
            <Txt variant="small" color={colors.muted}>
              Not added yet
            </Txt>
          )}
        </View>
        {added && (
          <Pressable accessibilityRole="button" accessibilityLabel={`Retake ${title.toLowerCase()} photo`} hitSlop={14} onPress={() => onChange(false)}>
            <Txt variant="small">Retake</Txt>
          </Pressable>
        )}
      </View>
      {!added && (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Button title="Take photo" onPress={() => onChange(true)} style={{ flex: 1 }} />
          <Button title="Upload file" variant="secondary" onPress={() => onChange(true)} style={{ flex: 1 }} />
        </View>
      )}
    </Card>
  );
}

const s = StyleSheet.create({
  photo: { width: 112, height: 72, padding: 8, borderRadius: radius.tile, flexDirection: 'row', alignItems: 'center', gap: 8 },
  empty: { justifyContent: 'center', backgroundColor: colors.ground, borderWidth: 1, borderColor: colors.line },
});
