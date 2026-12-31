import type { ImageSourcePropType } from 'react-native';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Txt } from '@/components/ui';
import type { Photo, PhotoView, VehiclePhotos } from '@/models';
import { photoViews } from '@/state/driver';
import { colors, radius } from '@/theme';

export const viewLabels: Record<PhotoView, string> = {
  front: 'Front',
  back: 'Back',
  left: 'Left side',
  right: 'Right side',
  interior: 'Interior',
};

const samples: Record<PhotoView | 'extra', ImageSourcePropType> = {
  front: require('@/assets/images/sample/front.webp'),
  back: require('@/assets/images/sample/back.webp'),
  left: require('@/assets/images/sample/left.webp'),
  right: require('@/assets/images/sample/right.webp'),
  interior: require('@/assets/images/sample/interior.webp'),
  extra: require('@/assets/images/sample/boot.webp'),
};

const source = (photo: Photo, view: string) => (photo.uri ? { uri: photo.uri } : (samples[view as PhotoView] ?? samples.extra));

/** One square of the photo grid: a photo with a retake link, or an empty space to fill. */
export function PhotoCell({
  label,
  view,
  photo,
  onPress,
}: {
  label: string;
  view: string;
  photo?: Photo | null;
  /** Left out when the driver can't change the photos. */
  onPress?: () => void;
}) {
  const optional = view === 'extra';
  const note = photo ? (onPress ? 'Retake' : '') : optional ? 'Optional' : 'Needed';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={photo ? `${label}, added. ${note}` : `Add ${label.toLowerCase()}, ${note.toLowerCase()}`}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [{ flex: 1, gap: 8 }, pressed && { opacity: 0.7 }]}>
      <View style={s.photo}>
        {photo ? (
          <Image source={source(photo, view)} style={s.fill} resizeMode="cover" />
        ) : (
          <Icon name={optional ? 'plus' : 'camera'} />
        )}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        {photo && <Icon name="check" size={16} color={colors.good} />}
        <Txt variant="smallStrong" style={{ flex: 1 }}>
          {label}
        </Txt>
        <Txt variant="small" color={photo ? colors.ink : colors.muted}>
          {note}
        </Txt>
      </View>
    </Pressable>
  );
}

/** All the photos in one row that scrolls sideways. */
export function PhotoStrip({ photos }: { photos: VehiclePhotos }) {
  const items = [
    ...photoViews.map((view) => ({ id: view as string, label: viewLabels[view], photo: photos.views[view] })),
    ...photos.extras.map((extra) => ({ id: extra.id, label: extra.label, photo: extra })),
  ];
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.strip} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
      {items.map(
        ({ id, label, photo }) =>
          photo && <Image key={id} source={source(photo, id)} style={s.thumb} resizeMode="cover" accessibilityLabel={`Vehicle, ${label}`} />,
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  photo: {
    aspectRatio: 173 / 108,
    borderRadius: radius.card,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: colors.fill,
  },
  fill: { position: 'absolute', width: '100%', height: '100%' },
  strip: { flexGrow: 0, marginHorizontal: -16 },
  thumb: { width: 144, height: 90, borderRadius: radius.control },
});
