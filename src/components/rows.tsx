import { Pressable, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Card, Chevron, CodeTile, Lines, ListRow, SmallButton, Tile, Txt } from '@/components/ui';
import { checkNames } from '@/data/labels';
import { daysUntil, longDate } from '@/lib/dates';
import type { Call, Check, Doc } from '@/models';
import { callPlace } from '@/state/driver';
import { useDriver } from '@/state/provider';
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
  onPress,
  rejected,
}: {
  title: string;
  note: string;
  tone?: Tone;
  /** What sits at the end of the row when there is no button. */
  end?: 'check' | 'clock' | string;
  action?: string;
  onAction?: () => void;
  onPress?: () => void;
  rejected?: boolean;
}) {
  const content = (
    <>
      <Tile color={rejected ? colors.white : colors.fill}>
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
    </>
  );
  if (rejected) return <Card style={{ backgroundColor: colors.badSoft, padding: 14 }}>{content}</Card>;
  return (
    <ListRow onPress={onPress} label={`${title}, ${note}`}>
      {content}
    </ListRow>
  );
}

const SOON_DAYS = 30;

/** "Valid to 30 Sep 2027", or how long is left once it should be replaced. */
function documentNote({ file, expiresOn }: Pick<Doc, 'file' | 'expiresOn'>, onUpload?: () => void) {
  if (!expiresOn) return { note: file ? `${file} added` : 'Added', tone: 'good', end: 'check' } as const;
  const days = daysUntil(expiresOn);
  if (days > SOON_DAYS) return { note: `Valid to ${longDate(expiresOn)}`, tone: 'good', end: 'check' } as const;
  const note = days <= 0 ? 'Expires today' : `Expires in ${days} ${days === 1 ? 'day' : 'days'}`;
  return { note, tone: 'bad', action: 'Upload', onAction: onUpload } as const;
}

/** A document row that follows the upload: upload button, percentage, then a tick. */
export function UploadRow({ title, hint, doc, onUpload }: { title: string; hint: string; doc?: Doc; onUpload?: () => void }) {
  if (doc?.status === 'uploading') return <DocumentRow title={title} note={`Adding ${doc.file}`} end={doc.progress === undefined ? 'clock' : `${doc.progress}%`} />;
  if (doc?.status === 'added') {
    return doc.checking ? (
      <DocumentRow title={title} note="Being checked" end="clock" />
    ) : (
      <DocumentRow title={title} {...documentNote(doc, onUpload)} />
    );
  }
  if (doc?.problem) return <DocumentRow title={title} note={doc.problem} tone="bad" action="Upload" onAction={onUpload} />;
  return <DocumentRow title={title} note={hint} action={onUpload && 'Upload'} onAction={onUpload} />;
}

/** One line of our team's check. Something turned down gets a button to put it right. */
export function CheckRow({ check, action, onAction }: { check: Check; action?: string; onAction?: () => void }) {
  const { airportList } = useDriver().state;
  const airport = check.airport && (airportList.find(({ code }) => code === check.airport)?.short ?? check.airport);
  const title = [checkNames[check.id], airport].filter(Boolean).join(', ');
  if (check.status === 'rejected') {
    return <DocumentRow title={title} note={check.reason ?? 'We couldn’t accept it'} tone="bad" rejected action={action} onAction={onAction} />;
  }
  const approved = check.status === 'approved';
  return <DocumentRow title={title} note={approved ? 'Approved' : 'Being checked'} tone={approved ? 'good' : 'muted'} end={approved ? 'check' : 'clock'} />;
}

/** Someone who called. It opens the report screens, or shows a "Report" link when `onReport` is given. */
export function CallRow({ call, reported, onPress, onReport }: { call: Call; reported?: boolean; onPress?: () => void; onReport?: () => void }) {
  const place = callPlace(call);
  return (
    <Card onPress={onPress} label={onPress && `${call.passenger}, ${place}, ${call.day.toLowerCase()} at ${call.time}`}>
      <CodeTile text={call.time} />
      <View style={{ flex: 1, gap: 4 }}>
        <Lines flat title={call.passenger} note={place} />
        {onReport && <ReportLink title="Report" label={`Report ${call.passenger}`} reported={reported} onPress={onReport} />}
      </View>
      {onPress && <Chevron />}
    </Card>
  );
}

/** Turns into plain text once the report is sent. */
export function ReportLink({ title, label, reported, onPress }: { title: string; label: string; reported?: boolean; onPress: () => void }) {
  if (reported) {
    return (
      <Txt variant="small" color={colors.muted}>
        Reported
      </Txt>
    );
  }
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={12} onPress={onPress} style={{ alignSelf: 'flex-start' }}>
      <Txt variant="small" color={colors.brandDeep}>
        {title}
      </Txt>
    </Pressable>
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
