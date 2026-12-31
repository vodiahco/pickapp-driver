import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Button, Field, Question, Txt } from '@/components/ui';
import { digits, DRAFT, isYear, openVehicle } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors, radius } from '@/theme';

export default function Car() {
  const router = useRouter();
  const { state, act } = useDriver();
  const { id, vehicle, status } = openVehicle(state);
  const [model, setModel] = useState(vehicle.model);
  const [year, setYear] = useState(vehicle.year);
  const [colour, setColour] = useState(vehicle.colour);

  const modelOk = model.trim().length > 1;
  const yearOk = isYear(year);
  const colourOk = colour.trim().length > 1;

  const save = async () => {
    const changes = { model: model.trim(), year, colour: colour.trim() };
    if (await act({ type: 'setVehicle', vehicle: changes })) router.push('/verify/room');
  };
  const startAgain = async () => {
    if (await act({ type: 'restartVehicle' })) router.replace('/verify/plate');
  };

  return (
    <Screen
      title="Your vehicle"
      progress={status === 'adding' ? [2, 4] : undefined}
      footer={
        <>
          <Button title="Save and continue" disabled={!modelOk || !yearOk || !colourOk} onPress={save} />
          {id !== DRAFT && status === 'adding' && <Button title="Wrong plate number? Start again" variant="text" onPress={startAgain} />}
        </>
      }>
      <Question title="What car do you drive?">
        {status === 'approved' ? 'If you change the model or the year, we check the car again before passengers can find you.' : undefined}
      </Question>
      <View style={s.preview}>
        <Image
          source={require('@/assets/images/sample/car.webp')}
          style={{ width: '100%', height: '100%' }}
          resizeMode="cover"
          accessibilityLabel="Sample picture of a silver car"
        />
        <View style={s.plate}>
          <Txt variant="code">{vehicle.plate}</Txt>
        </View>
      </View>
      <Field
        label="Make and model"
        value={model}
        onChangeText={setModel}
        error={modelOk ? undefined : 'Enter the make and model'}
      />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Field
          label="Year made"
          value={year}
          onChangeText={(text) => setYear(digits(text).slice(0, 4))}
          error={yearOk ? undefined : 'Enter a year, such as 2016'}
          keyboardType="number-pad"
          style={{ flex: 1 }}
        />
        <Field
          label="Colour"
          value={colour}
          onChangeText={setColour}
          error={colourOk ? undefined : 'Enter the colour'}
          style={{ flex: 1 }}
        />
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  preview: { aspectRatio: 358 / 172, borderRadius: radius.card, overflow: 'hidden', backgroundColor: colors.fill },
  plate: {
    position: 'absolute',
    top: 12,
    left: 12,
    height: 40,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: radius.control,
    backgroundColor: colors.white,
  },
});
