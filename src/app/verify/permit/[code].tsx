import { useLocalSearchParams, useRouter } from 'expo-router';

import { Screen } from '@/components/screen';
import { Button, Question } from '@/components/ui';
import { Upload } from '@/components/upload';
import { airports } from '@/data/sample';
import { useDriver } from '@/state/provider';

export default function Permit() {
  const router = useRouter();
  const { code } = useLocalSearchParams<{ code: string }>();
  const { state, dispatch } = useDriver();
  const index = state.airports.indexOf(code);
  const next = state.airports[index + 1];
  const permit = state.permits[code];
  const airport = airports.find((a) => a.code === code)?.short ?? code;

  const goOn = () => router.push(next ? `/verify/permit/${next}` : '/verify/nearby');

  return (
    <Screen
      title="Where you work"
      progress={[index + 2, state.airports.length + 3]}
      footer={
        <>
          <Button title="Save and continue" disabled={permit?.status !== 'added'} onPress={goOn} />
          {permit?.status !== 'added' && <Button title="Skip for now" variant="text" onPress={goOn} />}
        </>
      }>
      <Question title="Add your FAAN permit">
        You need it to be listed at {airport} airport. Without it, passengers can still find you nearby.
      </Question>
      <Upload title="FAAN airport permit" doc={permit} onUpload={() => dispatch({ type: 'uploadPermit', code })} />
    </Screen>
  );
}
