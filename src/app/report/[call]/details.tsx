import * as ImagePicker from 'expo-image-picker';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Button, Card, Field, Txt } from '@/components/ui';
import type { PassengerReason } from '@/models';
import { useDriver } from '@/state/provider';
import { colors, radius } from '@/theme';

const MAX_PHOTOS = 3;
const MAX_TEXT = 1000;

export default function ReportDetails() {
  const router = useRouter();
  const { call: id, reason } = useLocalSearchParams<{ call: string; reason: PassengerReason }>();
  const { state, dispatch } = useDriver();
  const [text, setText] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [problem, setProblem] = useState(false);
  const call = state.calls.find((c) => c.id === id);

  if (!call || !reason) return <Redirect href="/" />;

  const addPhoto = async () => {
    setProblem(false);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        selectionLimit: MAX_PHOTOS - photos.length,
        quality: 0.7,
      });
      if (!result.canceled) setPhotos([...photos, ...result.assets.map(({ uri }) => uri)].slice(0, MAX_PHOTOS));
    } catch {
      setProblem(true);
    }
  };

  const send = () => {
    dispatch({ type: 'sendReport', report: { about: 'passenger', call: id, reason, text: text.trim(), photos } });
    router.dismissAll();
    router.push('/report-sent');
  };

  return (
    <Screen
      title="Report a passenger"
      progress={[2, 2]}
      footer={<Button title="Send report" disabled={!text.trim()} onPress={send} />}>
      <Txt variant="title">Tell us more</Txt>
      <Txt color={colors.muted}>Say what happened and when. We won’t tell {call.passenger} who sent this.</Txt>
      <Field label="What happened" hideLabel multiline autoFocus maxLength={MAX_TEXT} value={text} onChangeText={setText} />
      <Txt variant="small">Photos or screenshots (optional)</Txt>
      {photos.length > 0 && (
        <View style={{ flexDirection: 'row', gap: 12 }}>
          {photos.map((uri, index) => (
            <View key={uri} style={s.photo}>
              <Image source={{ uri }} style={s.fill} resizeMode="cover" accessibilityLabel={`Photo ${index + 1}`} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remove photo ${index + 1}`}
                hitSlop={8}
                onPress={() => setPhotos(photos.filter((photo) => photo !== uri))}
                style={s.remove}>
                <Icon name="close" size={16} color={colors.white} />
              </Pressable>
            </View>
          ))}
        </View>
      )}
      {photos.length < MAX_PHOTOS && (
        <Card onPress={addPhoto} label="Add photo" style={{ minHeight: 72, justifyContent: 'center', gap: 10 }}>
          <Icon name="camera" />
          <Txt variant="label">Add photo</Txt>
        </Card>
      )}
      {problem && (
        <Txt variant="small" color={colors.bad} accessibilityLiveRegion="polite">
          Your photos didn’t open. Please try again.
        </Txt>
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  photo: { width: 96, height: 96, borderRadius: radius.card, overflow: 'hidden', backgroundColor: colors.fill },
  fill: { position: 'absolute', width: '100%', height: '100%' },
  remove: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.ink,
  },
});
