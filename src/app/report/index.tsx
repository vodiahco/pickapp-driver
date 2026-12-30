import { useRouter } from 'expo-router';

import { CallRow } from '@/components/rows';
import { Screen } from '@/components/screen';
import { Txt } from '@/components/ui';
import { isReported } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

export default function ChooseWho() {
  const router = useRouter();
  const { state } = useDriver();
  const calls = state.calls.filter((call) => !isReported(state, 'passenger', call.id));

  return (
    <Screen title="Report a passenger">
      <Txt variant="title">Who do you want to report?</Txt>
      <Txt color={colors.muted}>{calls.length ? 'Passengers who called you from PickApp.' : 'There’s nobody left to report.'}</Txt>
      {calls.map((call) => (
        <CallRow key={call.id} call={call} onPress={() => router.push({ pathname: '/report/[call]', params: { call: call.id } })} />
      ))}
    </Screen>
  );
}
