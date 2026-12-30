import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { Fact } from '@/components/rows';
import { Screen } from '@/components/screen';
import { Button, Card, Notice, Txt } from '@/components/ui';
import { PhotoStrip } from '@/components/vehicle-photos';
import { relationships } from '@/data/labels';
import { photoCount } from '@/state/driver';
import { useDriver } from '@/state/provider';

/** Not in the Figma file yet: built from the same parts as the other screens. */
export default function VehicleScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useDriver();
  const [sure, setSure] = useState(false);
  const link = state.vehicles.find((v) => v.id === id);

  if (!link) return <Redirect href="/" />;

  const { vehicle, status, photos, relationship } = link;
  const inUse = id === state.currentVehicle;

  const open = (href: '/verify/plate' | '/verify/car' | '/verify/photos') => {
    dispatch({ type: 'openVehicle', id });
    router.push(href);
  };
  const use = () => {
    dispatch({ type: 'useVehicle', id });
    router.back();
  };
  const remove = () => {
    // Leave first, because the screen has nothing to show once the vehicle is gone.
    router.back();
    dispatch({ type: 'removeVehicle', id });
  };

  return (
    <Screen
      title="Vehicle"
      footer={
        <>
          {status === 'adding' && <Button title="Finish adding it" onPress={() => open('/verify/plate')} />}
          {status === 'approved' && !inUse && <Button title="Use this vehicle" onPress={use} />}
          {status === 'approved' && <Button title="Change details" variant="secondary" onPress={() => open('/verify/car')} />}
          {!inUse && <Button title={sure ? 'Yes, remove it' : 'Remove vehicle'} variant="text" onPress={sure ? remove : () => setSure(true)} />}
        </>
      }>
      <Txt variant="title">{vehicle.model || 'New vehicle'}</Txt>
      {status === 'checking' && <Notice icon="clock">Our team is checking this vehicle. You can use it once it’s approved.</Notice>}
      {status === 'adding' && <Notice icon="alert">Add the rest of the details, photos and documents, then we’ll check it.</Notice>}
      {photoCount(photos) > 0 && <PhotoStrip photos={photos} />}
      <Card style={{ flexDirection: 'column', alignItems: 'stretch' }}>
        <Fact label="Plate number" value={vehicle.plate || 'Not added'} />
        <Fact label="Year made" value={vehicle.year || 'Not added'} />
        <Fact label="Colour" value={vehicle.colour || 'Not added'} />
        <Fact label="Passenger seats" value={vehicle.seats} />
        <Fact label="Large bags" value={vehicle.bags} />
        <Fact label="Whose it is" value={relationship ? relationships[relationship] : 'Not added'} />
      </Card>
    </Screen>
  );
}
