import { useLocalSearchParams, useRouter } from 'expo-router';

import { Screen } from '@/components/screen';
import { Button, Notice, Question } from '@/components/ui';
import { UploadRow } from '@/components/rows';
import { SharedCar } from '@/components/shared-car';
import { Upload } from '@/components/upload';
import { documentNames } from '@/data/labels';
import { useFinishStep } from '@/lib/navigation';
import type { DocId } from '@/models';
import { docOrder, openVehicle } from '@/state/driver';
import { useDriver } from '@/state/provider';

const questions: Record<DocId, string> = {
  vehicleLicence: 'Add your vehicle licence',
  insurance: 'Add your insurance certificate',
  roadworthiness: 'Add your roadworthiness certificate',
  ownership: 'Add proof of ownership',
};

export default function VehicleDocument() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const index = Math.max(0, docOrder.indexOf(params.id as DocId));
  const id = docOrder[index];
  const { state, act } = useDriver();
  const finish = useFinishStep('documents');
  const { docs, status, canEdit } = openVehicle(state);
  const doc = docs[id];
  const signup = state.stage === 'signup';
  // After sign-up, only the documents that still need something are asked for.
  const next = docOrder.slice(index + 1).find((other) => signup || (status === 'adding' && docs[other].status !== 'added'));

  return (
    <Screen
      title="Vehicle documents"
      progress={signup || status === 'adding' ? [index + 1, docOrder.length] : undefined}
      footer={
        <Button
          title={signup || next ? 'Save and continue' : 'Done'}
          disabled={doc.status !== 'added'}
          onPress={() => (next ? router.push(`/verify/document/${next}`) : finish())}
        />
      }>
      <Question title={questions[id]}>Names and dates must be readable.</Question>
      {canEdit ? (
        <Upload title={documentNames[id]} doc={doc} onUpload={(file) => act({ type: 'uploadDoc', id, file })} />
      ) : (
        <>
          <UploadRow title={documentNames[id]} hint="Not added yet" doc={doc} />
          <SharedCar />
        </>
      )}
      <Notice icon="shield">Only our checking team sees these files. Passengers just see that you’re verified.</Notice>
    </Screen>
  );
}
