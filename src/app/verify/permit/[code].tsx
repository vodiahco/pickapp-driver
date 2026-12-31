import { useLocalSearchParams, useRouter } from 'expo-router';

import { Screen } from '@/components/screen';
import { Button, Question } from '@/components/ui';
import { Upload } from '@/components/upload';
import { homeFor, useStartAt } from '@/lib/navigation';
import { useDriver } from '@/state/provider';

export default function Permit() {
  const router = useRouter();
  const startAt = useStartAt();
  const { code } = useLocalSearchParams<{ code: string }>();
  const { state, act } = useDriver();
  const index = state.airports.indexOf(code);
  const next = state.airports[index + 1];
  const permit = state.permits[code];
  const airport = state.airportList.find((a) => a.code === code)?.short ?? code;

  // Opened on its own from the Documents tab, or to fix one we turned down.
  const { only } = useLocalSearchParams<{ only?: string }>();
  const goOn = () => {
    if (only) startAt(homeFor(state));
    else router.push(next ? `/verify/permit/${next}` : '/verify/nearby');
  };

  return (
    <Screen
      title="Where you work"
      progress={only ? undefined : [index + 2, state.airports.length + 3]}
      footer={
        <>
          <Button title={only ? 'Done' : 'Save and continue'} disabled={permit?.status !== 'added'} onPress={goOn} />
          {!only && permit?.status !== 'added' && <Button title="Skip for now" variant="text" onPress={goOn} />}
        </>
      }>
      <Question title="Add your FAAN permit">
        You need it to be listed at {airport} airport. Without it, passengers can still find you nearby.
      </Question>
      <Upload title="FAAN airport permit" doc={permit} onUpload={(file) => act({ type: 'uploadPermit', code, file })} />
    </Screen>
  );
}
