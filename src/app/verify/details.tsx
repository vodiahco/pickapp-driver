import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/art';
import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Button, Field, Txt } from '@/components/ui';
import { useContinue } from '@/lib/navigation';
import { isEmail } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors, radius } from '@/theme';

export default function Details() {
  const { state, dispatch } = useDriver();
  const goOn = useContinue('details');
  const [form, setForm] = useState(state.details);

  const nameOk = form.fullName.trim().length > 1;
  const displayOk = form.displayName.trim().length > 0;
  const emailOk = !form.email.trim() || isEmail(form.email.trim());

  const changePhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.7 });
    if (!result.canceled) dispatch({ type: 'setPhoto', uri: result.assets[0].uri });
  };

  const save = () => {
    dispatch({
      type: 'saveDetails',
      details: { fullName: form.fullName.trim(), displayName: form.displayName.trim(), email: form.email.trim() },
    });
    goOn();
  };

  return (
    <Screen
      title="Your details"
      gap={16}
      footer={<Button title="Save and continue" disabled={!nameOk || !displayOk || !emailOk} onPress={save} />}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <Avatar size={84} uri={state.photoUri} />
        <View style={{ flex: 1, gap: 8, alignItems: 'flex-start' }}>
          <Txt variant="small" color={colors.muted}>
            Passengers use this photo to find you, so show your face clearly.
          </Txt>
          <Pressable accessibilityRole="button" onPress={changePhoto} style={({ pressed }) => [s.photo, pressed && { opacity: 0.7 }]}>
            <Icon name="camera" size={20} />
            <Txt variant="small">Change photo</Txt>
          </Pressable>
        </View>
      </View>
      <Field
        label="Full name, as on your licence"
        value={form.fullName}
        onChangeText={(fullName) => setForm({ ...form, fullName })}
        error={nameOk ? undefined : 'Enter your full name'}
        autoComplete="name"
        autoCapitalize="words"
      />
      <Field
        label="Name passengers see"
        value={form.displayName}
        onChangeText={(displayName) => setForm({ ...form, displayName })}
        error={displayOk ? undefined : 'Enter the name passengers should see'}
        autoCapitalize="words"
      />
      <Field
        label="Email for alerts (optional)"
        value={form.email}
        onChangeText={(email) => setForm({ ...form, email })}
        error={emailOk ? undefined : 'Check the email address, for example name@example.com'}
        autoComplete="email"
        autoCapitalize="none"
        keyboardType="email-address"
      />
    </Screen>
  );
}

const s = StyleSheet.create({
  photo: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.control,
    backgroundColor: colors.white,
  },
});
