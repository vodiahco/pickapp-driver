import { useRouter, type Href } from 'expo-router';

import { Icon } from '@/components/icon';
import { DocumentRow, UploadRow } from '@/components/rows';
import { Screen } from '@/components/screen';
import { Card, Gap, Lines, Tile, Txt } from '@/components/ui';
import { documentNames } from '@/data/labels';
import type { Doc, DocId } from '@/models';
import { currentVehicle, photoCount } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

export default function Documents() {
  const router = useRouter();
  const { state, act } = useDriver();
  const { id: vehicle, docs, photos, canEdit } = currentVehicle(state);
  const open = async (href: Href) => {
    await act({ type: 'openVehicle', id: vehicle });
    router.push(href);
  };
  const row = (id: DocId) => (
    <UploadRow
      key={id}
      title={documentNames[id]}
      hint="Photo or PDF"
      doc={docs[id]}
      onUpload={canEdit ? () => open({ pathname: '/verify/document/[id]', params: { id } }) : undefined}
    />
  );
  const licence: Doc = { status: 'added', expiresOn: state.licenceExpiresOn ?? undefined };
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
      {row('roadworthiness')}
      <UploadRow title="Driver’s licence" hint="" doc={licence} onUpload={() => open('/verify/licence/front')} />
      {row('insurance')}
      {state.airportList
        .filter(({ code }) => state.airports.includes(code))
        .map(({ code, short }) => {
          const permit = state.permits[code];
          const title = state.airports.length > 1 ? `FAAN permit, ${short}` : 'FAAN airport permit';
          return (
            <UploadRow
              key={code}
              title={title}
              hint={`For ${short} airport`}
              doc={permit}
              onUpload={() => open({ pathname: '/verify/permit/[code]', params: { code, only: 'yes' } })}
            />
          );
        })}
      {row('vehicleLicence')}
      {row('ownership')}
      <DocumentRow
        title="Photos of the vehicle"
        note={`${photoCount(photos)} photos`}
        tone="good"
        end="check"
        onPress={() => open('/verify/photos')}
      />
    </Screen>
  );
}
