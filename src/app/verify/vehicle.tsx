import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Button, Field, Options, Txt } from '@/components/ui';
import { photosRoute } from '@/lib/navigation';
import { digits, formatPlate, isPlate, isYear, type Vehicle } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors, radius } from '@/theme';

export default function VehicleScreen() {
  const { state, dispatch } = useDriver();
  const router = useRouter();
  const [form, setForm] = useState(state.vehicle);
  const set = (key: keyof Vehicle) => (value: string) => setForm({ ...form, [key]: value });

  const plateOk = isPlate(form.plate);
  const yearOk = isYear(form.year);
  const modelOk = form.model.trim().length > 1;
  const colourOk = form.colour.trim().length > 1;

  const save = () => {
    dispatch({ type: 'saveVehicle', vehicle: { ...form, model: form.model.trim(), colour: form.colour.trim() } });
    if (state.stage === 'verified') router.back();
    else router.push(photosRoute);
  };

  return (
    <Screen
      title="Your vehicle"
      gap={16}
      footer={<Button title="Save and continue" disabled={!plateOk || !yearOk || !modelOk || !colourOk} onPress={save} />}>
      <View style={s.preview}>
        <Image
          source={require('@/assets/images/sample/car.webp')}
          style={{ width: '100%', height: '100%' }}
          resizeMode="cover"
          accessibilityLabel="Sample picture of a silver car"
        />
        <View style={s.plate}>
          <Txt variant="code">{form.plate || 'ABC-123DE'}</Txt>
        </View>
      </View>
      <View style={s.row}>
        <Field
          label="Plate number"
          value={form.plate}
          onChangeText={(text) => set('plate')(formatPlate(text))}
          error={plateOk ? undefined : 'Use the format ABC-123DE'}
          autoCapitalize="characters"
          autoCorrect={false}
          style={{ flex: 1 }}
        />
        <Field
          label="Year made"
          value={form.year}
          onChangeText={(text) => set('year')(digits(text).slice(0, 4))}
          error={yearOk ? undefined : 'Enter a year, such as 2016'}
          keyboardType="number-pad"
          style={{ flex: 1 }}
        />
      </View>
      <View style={s.row}>
        <Field
          label="Make and model"
          value={form.model}
          onChangeText={set('model')}
          error={modelOk ? undefined : 'Enter the make and model'}
          style={{ flex: 1 }}
        />
        <Field
          label="Colour"
          value={form.colour}
          onChangeText={set('colour')}
          error={colourOk ? undefined : 'Enter the colour'}
          style={{ flex: 1 }}
        />
      </View>
      <Options label="Passenger seats" options={['4', '5', '6', '7', '8']} value={form.seats} onChange={set('seats')} />
      <Options label="Large bags that fit" options={['1', '2', '3', '4', '5+']} value={form.bags} onChange={set('bags')} />
    </Screen>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12 },
  preview: { aspectRatio: 358 / 172, borderRadius: radius.card, overflow: 'hidden', backgroundColor: colors.fill },
  plate: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: colors.white,
    height: 40,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: radius.control,
  },
});
