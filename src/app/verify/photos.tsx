import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { Screen } from '@/components/screen';
import { Button, Txt } from '@/components/ui';
import { PhotoCell, viewLabels } from '@/components/vehicle-photos';
import { useContinue } from '@/lib/navigation';
import { missingViews, photoCount, photoViews, type Photo } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

const MAX_EXTRAS = 5;

export default function VehiclePhotosScreen() {
  const router = useRouter();
  const { state, dispatch } = useDriver();
  const goOn = useContinue('vehicle');
  const { photos } = state;
  const missing = missingViews(photos).length;
  const needed = photoViews.length;

  const cells: { view: string; label: string; photo?: Photo | null }[] = [
    ...photoViews.map((view) => ({ view, label: viewLabels[view], photo: photos.views[view] })),
    ...photos.extras.map((extra) => ({ view: extra.id, label: extra.label, photo: extra })),
  ];
  if (photos.extras.length < MAX_EXTRAS) cells.push({ view: 'extra', label: 'More photos' });
  const rows = Array.from({ length: Math.ceil(cells.length / 2) }, (_, i) => cells.slice(i * 2, i * 2 + 2));

  const save = () => {
    dispatch({ type: 'savePhotos' });
    goOn();
  };

  return (
    <Screen title="Vehicle photos" footer={<Button title="Save and continue" disabled={missing > 0} onPress={save} />}>
      <Txt variant="title">{missing ? 'Add photos of your vehicle' : `${photoCount(photos)} photos added`}</Txt>
      {missing > 0 && <Txt color={colors.muted}>We need all five views. Passengers see them on your driver profile.</Txt>}
      {rows.map((row) => (
        <View key={row[0].view} style={{ flexDirection: 'row', gap: 12 }}>
          {row.map(({ view, label, photo }) => (
            <PhotoCell
              key={view}
              view={view}
              label={label}
              photo={photo}
              onPress={() => router.push({ pathname: '/verify/take-photo', params: { view } })}
            />
          ))}
          {row.length === 1 && <View style={{ flex: 1 }} />}
        </View>
      ))}
      {missing > 0 && (
        <Txt variant="small" color={colors.muted}>
          {needed - missing} of {needed} needed photos added
        </Txt>
      )}
    </Screen>
  );
}
