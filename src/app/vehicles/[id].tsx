import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { Fact } from '@/components/rows';
import { Screen } from '@/components/screen';
import { Button, Card, Notice, Txt } from '@/components/ui';
import { PhotoStrip } from '@/components/vehicle-photos';
import { relationships } from '@/data/labels';
import { DRAFT, photoCount } from '@/state/driver';
import { useDriver } from '@/state/provider';

/** Not in the Figma file yet: built from the same parts as the other screens. */
export default function VehicleScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, act } = useDriver();
  const [sure, setSure] = useState(false);
  const link = state.vehicles.find((v) => v.id === id);

  if (!link) return <Redirect href="/" />;

  const { vehicle, status, photos, relationship, canEdit } = link;
  const inUse = id === state.currentVehicle;

  const open = async (href: '/verify/plate' | '/verify/car') => {
    await act({ type: 'openVehicle', id });
    router.push(href);
  };
  const use = async () => {
    if (await act({ type: 'useVehicle', id })) router.back();
  };
  // A car we turned down has to be added again.
  const addAgain = async () => {
    await act({ type: 'openVehicle', id });
    if (await act({ type: 'restartVehicle' })) router.replace('/verify/plate');
  };
  const remove = async () => {
    // Leave first, because the screen has nothing to show once the vehicle is gone.
    router.back();
    await act({ type: 'removeVehicle', id });
  };

  return (
    <Screen
      title="Vehicle"
      footer={
        <>
          {status === 'adding' && <Button title="Finish adding it" onPress={() => open(id === DRAFT ? '/verify/plate' : '/verify/car')} />}
          {status === 'rejected' && <Button title="Add it again" onPress={addAgain} />}
          {status === 'approved' && !inUse && <Button title="Use this vehicle" onPress={use} />}
          {status === 'approved' && canEdit && <Button title="Change details" variant="secondary" onPress={() => open('/verify/car')} />}
          {!inUse && <Button title={sure ? 'Yes, remove it' : 'Remove vehicle'} variant="text" onPress={sure ? remove : () => setSure(true)} />}
        </>
      }>
      <Txt variant="title">{vehicle.model || 'New vehicle'}</Txt>
      {status === 'checking' && <Notice icon="clock">Our team is checking this vehicle. You can use it once it’s approved.</Notice>}
      {status === 'adding' && <Notice icon="alert">Add the rest of the details, photos and documents, then we’ll check it.</Notice>}
      {status === 'rejected' && (
        <Notice icon="alert" bad>
          {link.problem ? `We couldn’t approve this vehicle: ${link.problem}` : 'We couldn’t approve this vehicle. Message our team if you want to know why.'}
        </Notice>
      )}
      {!canEdit && <Notice icon="car">Another driver added this car first, so only they can change its details, photos and documents.</Notice>}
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
