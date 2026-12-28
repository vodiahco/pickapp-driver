import { View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { Card, Chevron, CodeTile, Lines, SmallButton, Tile, Txt } from '@/components/ui';
import type { Doc, Pickup } from '@/state/driver';
import { colors } from '@/theme';

type Tone = 'good' | 'bad' | 'muted';
const tones: Record<Tone, string> = { good: colors.good, bad: colors.bad, muted: colors.muted };

export function DocumentRow({
  title,
  note,
  tone = 'muted',
  end,
  action,
  onAction,
  rejected,
}: {
  title: string;
  note: string;
  tone?: Tone;
  /** What sits at the end of the row when there is no button. */
  end?: 'check' | 'clock' | string;
  action?: string;
  onAction?: () => void;
  rejected?: boolean;
}) {
  return (
    <Card style={rejected && { borderColor: colors.bad }}>
      <Tile color={rejected ? colors.badSoft : colors.ground}>
        <Icon name="file" />
      </Tile>
      <Lines title={title} note={note} noteColor={tones[tone]} />
      {action && onAction ? (
        <SmallButton title={action} label={`${action} ${title}`} onPress={onAction} />
      ) : end === 'check' || end === 'clock' ? (
        <Icon name={end} color={end === 'check' ? colors.good : colors.muted} />
      ) : (
        end && <Txt variant="small">{end}</Txt>
      )}
    </Card>
  );
}

/** A document row that follows the upload: upload button, percentage, then a tick. */
export function UploadRow({ title, hint, doc, onUpload }: { title: string; hint: string; doc?: Doc; onUpload: () => void }) {
  if (doc?.status === 'uploading') return <DocumentRow title={title} note={`Adding ${doc.file}`} end={`${doc.progress}%`} />;
  if (doc?.status === 'added') {
    return doc.checking ? (
      <DocumentRow title={title} note="Being checked" end="clock" />
    ) : (
      <DocumentRow title={title} note={`${doc.file} added`} tone="good" end="check" />
    );
  }
  return <DocumentRow title={title} note={hint} action="Upload" onAction={onUpload} />;
}

export function IconRow({
  icon,
  tile,
  iconColor,
  title,
  note,
  onPress,
}: {
  icon: IconName;
  tile?: string;
  iconColor?: string;
  title: string;
  note: string;
  onPress: () => void;
}) {
  return (
    <Card onPress={onPress} label={`${title}, ${note}`} style={{ padding: 16 }}>
      <Tile color={tile}>
        <Icon name={icon} color={iconColor} />
      </Tile>
      <Lines title={title} note={note} />
      <Chevron />
    </Card>
  );
}

export function PickupRow({ pickup, onPress }: { pickup: Pickup; onPress: () => void }) {
  const status = pickup.confirmed ? 'Confirmed' : 'To confirm';
  return (
    <Card onPress={onPress} label={`${pickup.time}, ${pickup.passenger}, ${pickup.trip}, ${status}`} style={{ padding: 16 }}>
      <CodeTile text={pickup.time} />
      <Lines title={pickup.passenger} note={pickup.trip} />
      <Txt variant="small" color={pickup.confirmed ? colors.good : colors.bad}>
        {status}
      </Txt>
    </Card>
  );
}

/** Label on the left, value on the right. */
export const Fact = ({ label, value }: { label: string; value: string }) => (
  <View style={{ flexDirection: 'row', gap: 16 }}>
    <Txt color={colors.muted}>{label}</Txt>
    <Txt variant="label" style={{ flex: 1, textAlign: 'right' }}>
      {value}
    </Txt>
  </View>
);
