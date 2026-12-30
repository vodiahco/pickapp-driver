import { useLocalSearchParams, useRouter } from 'expo-router';

import { Screen } from '@/components/screen';
import { Button, Notice, Question } from '@/components/ui';
import { Upload } from '@/components/upload';
import { useFinishStep } from '@/lib/navigation';
import type { DocId } from '@/models';
import { docOrder, openVehicle } from '@/state/driver';
import { useDriver } from '@/state/provider';

const documents: Record<DocId, { question: string; title: string }> = {
  vehicleLicence: { question: 'Add your vehicle licence', title: 'Vehicle licence' },
  insurance: { question: 'Add your insurance certificate', title: 'Insurance certificate' },
  roadworthiness: { question: 'Add your roadworthiness certificate', title: 'Roadworthiness' },
  ownership: { question: 'Add proof of ownership', title: 'Proof of ownership' },
};

export default function VehicleDocument() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const index = Math.max(0, docOrder.indexOf(params.id as DocId));
  const id = docOrder[index];
  const next = docOrder[index + 1];
  const { state, dispatch } = useDriver();
  const finish = useFinishStep('documents');
  const doc = openVehicle(state).docs[id];

  return (
    <Screen
      title="Vehicle documents"
      progress={[index + 1, docOrder.length]}
      footer={
        <Button
          title="Save and continue"
          disabled={doc.status !== 'added'}
          onPress={() => (next ? router.push(`/verify/document/${next}`) : finish())}
        />
      }>
      <Question title={documents[id].question}>Names and dates must be readable.</Question>
      <Upload title={documents[id].title} doc={doc} onUpload={() => dispatch({ type: 'uploadDoc', id })} />
      <Notice icon="shield">Only our checking team sees these files. Passengers just see that you’re verified.</Notice>
    </Screen>
  );
}
