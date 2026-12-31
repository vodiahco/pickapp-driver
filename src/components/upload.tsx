import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { live } from '@/api/client';
import { Icon } from '@/components/icon';
import { UploadRow } from '@/components/rows';
import { Button, Txt } from '@/components/ui';
import { chooseDocument, PickError, takePhoto } from '@/lib/pick';
import type { Doc, PickedFile } from '@/models';
import { colors, radius } from '@/theme';

/** One document on its own screen: how the upload is going, and the two ways to add it. */
export function Upload({
  title,
  doc,
  onUpload,
}: {
  title: string;
  doc?: Doc;
  /** `file` is left out in the sample version, which adds a pretend one. */
  onUpload: (file?: PickedFile) => unknown;
}) {
  const [problem, setProblem] = useState('');
  const pick = async (open: () => Promise<PickedFile | undefined>) => {
    setProblem('');
    if (!live) return onUpload();
    try {
      const file = await open();
      if (file) await onUpload(file);
    } catch (error) {
      if (!(error instanceof PickError)) throw error;
      setProblem(error.message);
    }
  };
  const done = doc?.status === 'added';
  return (
    <>
      {doc && (doc.status !== 'missing' || doc.problem) && <UploadRow title={title} hint="" doc={doc} />}
      <View style={s.area}>
        <Icon name="upload" size={32} />
        <Txt variant="label">{done ? 'Need to replace it?' : 'Photo or PDF'}</Txt>
        <View style={s.buttons}>
          <Button title="Take photo" variant="secondary" onPress={() => pick(() => takePhoto())} style={s.button} />
          <Button title="Upload file" variant="secondary" onPress={() => pick(chooseDocument)} style={s.button} />
        </View>
        {!!problem && (
          <Txt variant="small" color={colors.bad} center accessibilityLiveRegion="polite">
            {problem}
          </Txt>
        )}
      </View>
    </>
  );
}

const s = StyleSheet.create({
  area: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 36,
    paddingHorizontal: 16,
    borderRadius: radius.card,
    backgroundColor: colors.fill,
  },
  buttons: { alignSelf: 'stretch', flexDirection: 'row', gap: 8 },
  button: { flex: 1, minHeight: 52, backgroundColor: colors.white },
});
