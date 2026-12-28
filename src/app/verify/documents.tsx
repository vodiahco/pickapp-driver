import { UploadRow } from '@/components/rows';
import { Screen } from '@/components/screen';
import { Button, Gap, Notice, Txt } from '@/components/ui';
import { useContinue } from '@/lib/navigation';
import { documentsComplete, type DocId } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

const documents: { id: DocId; title: string; hint: string }[] = [
  { id: 'vehicleLicence', title: 'Vehicle licence', hint: 'Photo or PDF' },
  { id: 'insurance', title: 'Insurance certificate', hint: 'Photo or PDF' },
  { id: 'roadworthiness', title: 'Roadworthiness', hint: 'Photo or PDF' },
  { id: 'ownership', title: 'Proof of ownership', hint: 'Photo or PDF' },
  { id: 'vehiclePhotos', title: 'Photos of the vehicle', hint: 'Front, back and inside' },
];

export default function VehicleDocuments() {
  const { state, dispatch } = useDriver();
  const goOn = useContinue('documents');

  const save = () => {
    dispatch({ type: 'saveDocuments' });
    goOn();
  };

  return (
    <Screen
      title="Vehicle documents"
      footer={<Button title="Save and continue" disabled={!documentsComplete(state)} onPress={save} />}>
      <Txt variant="title">Add documents for {state.vehicle.plate}</Txt>
      <Txt color={colors.muted}>Names and dates must be readable. Photos and PDFs both work.</Txt>
      <Gap />
      {documents.map(({ id, title, hint }) => (
        <UploadRow key={id} title={title} hint={hint} doc={state.docs[id]} onUpload={() => dispatch({ type: 'uploadDoc', id })} />
      ))}
      <Notice icon="shield">Only our checking team sees these files. Passengers just see that you’re verified.</Notice>
    </Screen>
  );
}
