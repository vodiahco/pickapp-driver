import { Icon } from '@/components/icon';
import { DocumentRow } from '@/components/rows';
import { Screen } from '@/components/screen';
import { Button, Gap, Tile, Txt } from '@/components/ui';
import { useStartAt } from '@/lib/navigation';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

export default function Fix() {
  const { dispatch } = useDriver();
  const startAt = useStartAt();

  const replace = () => {
    dispatch({ type: 'replaceRejected' });
    startAt('/status/approved');
  };

  return (
    <Screen top={24} footer={<Button title="Take a new photo" onPress={replace} />}>
      <Tile color={colors.badSoft} width={64}>
        <Icon name="alert" color={colors.bad} />
      </Tile>
      <Txt variant="title">One document needs a new photo</Txt>
      <Txt color={colors.muted}>Everything else is approved. Replace this and we’ll check it again.</Txt>
      <Gap />
      <DocumentRow title="Insurance certificate" note="Expiry date is cut off" tone="bad" rejected action="Replace" onAction={replace} />
      <Gap />
      <Txt variant="heading">Approved</Txt>
      <DocumentRow title="Driver’s licence and selfie" note="Approved" tone="good" end="check" />
      <DocumentRow title="Vehicle licence" note="Approved" tone="good" end="check" />
      <DocumentRow title="Roadworthiness" note="Approved" tone="good" end="check" />
    </Screen>
  );
}
