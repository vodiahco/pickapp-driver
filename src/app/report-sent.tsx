import { View } from 'react-native';

import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Button, Tile, Txt } from '@/components/ui';
import { useStartAt } from '@/lib/navigation';
import { colors } from '@/theme';

export default function ReportSent() {
  const startAt = useStartAt();
  return (
    <Screen footer={<Button title="Done" onPress={() => startAt('/home')} />}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        <Tile round width={72} color={colors.ink}>
          <Icon name="check" size={32} color={colors.white} />
        </Tile>
        <Txt variant="title" center>
          Report sent
        </Txt>
        <Txt color={colors.muted} center>
          Our team reads every report. We’ll message you on WhatsApp if we need more, and when we’ve decided what to do.
        </Txt>
      </View>
    </Screen>
  );
}
