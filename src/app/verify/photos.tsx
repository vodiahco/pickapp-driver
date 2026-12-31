import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { Screen } from '@/components/screen';
import { Button, Txt } from '@/components/ui';
import { SharedCar } from '@/components/shared-car';
import { PhotoCell, viewLabels } from '@/components/vehicle-photos';
import { useFinishStep } from '@/lib/navigation';
import type { Photo } from '@/models';
import { missingViews, openVehicle, photoCount, photoViews } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

const MAX_EXTRAS = 5;

export default function VehiclePhotosScreen() {
  const router = useRouter();
  const { state } = useDriver();
  const finish = useFinishStep('vehicle');
  const { photos, canEdit } = openVehicle(state);
  const missing = missingViews(photos).length;
  const next = missingViews(photos)[0];
  const needed = photoViews.length;
  const take = (view: string) => router.push({ pathname: '/verify/take-photo', params: { view } });

  const cells: { view: string; label: string; photo?: Photo | null }[] = [
    ...photoViews.map((view) => ({ view, label: viewLabels[view], photo: photos.views[view] })),
    ...photos.extras.map((extra) => ({ view: extra.id, label: extra.label, photo: extra })),
  ];
  if (canEdit && photos.extras.length < MAX_EXTRAS) cells.push({ view: 'extra', label: 'More photos' });
  const rows = Array.from({ length: Math.ceil(cells.length / 2) }, (_, i) => cells.slice(i * 2, i * 2 + 2));

  return (
    <Screen
      title="Vehicle photos"
      footer={
        next && canEdit ? (
          <Button
            title={`${missing === needed ? 'Start' : 'Continue'} with the ${viewLabels[next].toLowerCase()}`}
            onPress={() => take(next)}
          />
        ) : (
          <Button title={openVehicle(state).status === 'adding' ? 'Save and continue' : 'Done'} onPress={finish} />
        )
      }>
      <Txt variant="title">{missing ? canEdit ? 'Add photos of your vehicle' : 'Photos of the vehicle' : `${photoCount(photos)} photos added`}</Txt>
      {!canEdit && <SharedCar />}
      {canEdit && missing > 0 && <Txt color={colors.muted}>We need all five views. Passengers see them on your driver profile.</Txt>}
      {rows.map((row) => (
        <View key={row[0].view} style={{ flexDirection: 'row', gap: 12 }}>
          {row.map(({ view, label, photo }) => (
            <PhotoCell
              key={view}
              view={view}
              label={label}
              photo={photo}
              onPress={canEdit ? () => take(view) : undefined}
            />
          ))}
          {row.length === 1 && <View style={{ flex: 1 }} />}
        </View>
      ))}
      {canEdit && missing > 0 && (
        <Txt variant="small" color={colors.muted}>
          {missing === needed ? 'We’ll take you through them one at a time.' : `${needed - missing} of ${needed} needed photos added`}
        </Txt>
      )}
    </Screen>
  );
}
