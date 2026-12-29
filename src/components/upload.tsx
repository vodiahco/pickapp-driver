import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { UploadRow } from '@/components/rows';
import { Button, Txt } from '@/components/ui';
import type { Doc } from '@/state/driver';
import { colors, radius } from '@/theme';

/** One document on its own screen: how the upload is going, and the two ways to add it. */
export function Upload({ title, doc, onUpload }: { title: string; doc?: Doc; onUpload: () => void }) {
  return (
    <>
      {doc && doc.status !== 'missing' && <UploadRow title={title} hint="" doc={doc} onUpload={onUpload} />}
      <View style={s.area}>
        <Icon name="upload" size={32} />
        <Txt variant="label">{doc?.status === 'added' ? 'Need to replace it?' : 'Photo or PDF'}</Txt>
        <View style={s.buttons}>
          {['Take photo', 'Upload file'].map((name) => (
            <Button key={name} title={name} variant="secondary" onPress={onUpload} style={s.button} />
          ))}
        </View>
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
