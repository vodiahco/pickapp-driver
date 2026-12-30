import { useRouter } from 'expo-router';

import { Icon } from '@/components/icon';
import { DocumentRow, UploadRow } from '@/components/rows';
import { Screen } from '@/components/screen';
import { Card, Gap, Lines, Tile, Txt } from '@/components/ui';
import { airports } from '@/data/sample';
import type { Doc, DocId } from '@/models';
import { currentVehicle, photoCount } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

/** Sample expiry dates. The real ones come from the checking team. */
const valid = {
  licence: 'Valid to 12 Aug 2031',
  insurance: 'Valid to 30 Sep 2027',
  permit: 'Valid to 30 Jun 2027',
  vehicleLicence: 'Valid to 4 May 2027',
};

export default function Documents() {
  const router = useRouter();
  const { state, dispatch } = useDriver();
  const { id: vehicle, docs, photos } = currentVehicle(state);
  const roadworthiness = docs.roadworthiness;

  const row = (title: string, note: string, doc: Doc, id: DocId) =>
    doc.status === 'added' && !doc.checking ? (
      <DocumentRow title={title} note={note} tone="good" end="check" />
    ) : (
      <UploadRow title={title} hint="Photo or PDF" doc={doc} onUpload={() => dispatch({ type: 'uploadDoc', id, vehicle })} />
    );

  return (
    <Screen tab>
      <Txt variant="title">Documents</Txt>
      <Card style={{ backgroundColor: colors.ink }}>
        <Tile color={colors.brandSoft}>
          <Icon name="shield" color={colors.brandDeep} />
        </Tile>
        <Lines
          big
          title="You’re verified"
          titleColor={colors.white}
          note="Keep these up to date to stay listed"
          noteColor={colors.white}
        />
      </Card>
      <Gap />
      {roadworthiness.status === 'added' && !roadworthiness.checking ? (
        <DocumentRow
          title="Roadworthiness"
          note="Expires in 21 days"
          tone="bad"
          action="Upload"
          onAction={() => dispatch({ type: 'uploadDoc', id: 'roadworthiness', vehicle })}
        />
      ) : (
        row('Roadworthiness', '', roadworthiness, 'roadworthiness')
      )}
      <DocumentRow title="Driver’s licence" note={valid.licence} tone="good" end="check" />
      {row('Insurance certificate', valid.insurance, docs.insurance, 'insurance')}
      {airports
        .filter(({ code }) => state.airports.includes(code))
        .map(({ code, short }) => {
          const permit = state.permits[code];
          const title = state.airports.length > 1 ? `FAAN permit, ${short}` : 'FAAN airport permit';
          return permit?.status === 'added' && !permit.checking ? (
            <DocumentRow key={code} title={title} note={valid.permit} tone="good" end="check" />
          ) : (
            <UploadRow
              key={code}
              title={title}
              hint={`For ${short} airport`}
              doc={permit}
              onUpload={() => dispatch({ type: 'uploadPermit', code })}
            />
          );
        })}
      {row('Vehicle licence', valid.vehicleLicence, docs.vehicleLicence, 'vehicleLicence')}
      <DocumentRow
        title="Photos of the vehicle"
        note={`${photoCount(photos)} photos`}
        tone="good"
        end="check"
        onPress={() => {
          dispatch({ type: 'openVehicle', id: vehicle });
          router.push('/verify/photos');
        }}
      />
    </Screen>
  );
}
