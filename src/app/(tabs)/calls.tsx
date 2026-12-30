import { useRouter } from 'expo-router';
import { Fragment } from 'react';

import { CallRow } from '@/components/rows';
import { Screen } from '@/components/screen';
import { Gap, Txt } from '@/components/ui';
import { isReported } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

export default function Calls() {
  const router = useRouter();
  const { state } = useDriver();
  const days = [...new Set(state.calls.map((call) => call.day))];

  return (
    <Screen tab>
      <Txt variant="title">Calls</Txt>
      {!days.length && <Txt color={colors.muted}>Passengers who call you from PickApp show up here.</Txt>}
      {days.map((day, index) => (
        <Fragment key={day}>
          {index > 0 && <Gap />}
          <Txt variant="heading">{day}</Txt>
          {state.calls
            .filter((call) => call.day === day)
            .map((call) => (
              <CallRow
                key={call.id}
                call={call}
                reported={isReported(state, 'passenger', call.id)}
                onReport={() => router.push({ pathname: '/report/[call]', params: { call: call.id } })}
              />
            ))}
        </Fragment>
      ))}
    </Screen>
  );
}
