import { useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';

import { Icon } from '@/components/icon';
import { Fact } from '@/components/rows';
import { Screen } from '@/components/screen';
import { Button, Card, Divider, Gap, Lines, Notice, Tile, Txt } from '@/components/ui';
import { openWhatsApp } from '@/lib/whatsapp';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

export default function PickupScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useDriver();
  const pickup = state.pickups.find((p) => p.id === id);

  if (!pickup) {
    return (
      <Screen title="Pickup">
        <Txt variant="title">We can’t find this pickup</Txt>
        <Button title="See all pickups" onPress={() => router.dismissTo('/pickups')} />
      </Screen>
    );
  }

  const { passenger, phone, confirmed } = pickup;
  const when = `${pickup.shortDay}, ${pickup.time}`;

  const confirm = () => {
    dispatch({ type: 'confirmPickup', id });
    router.dismissTo('/pickups');
  };

  return (
    <Screen
      title={confirmed ? 'Your pickup' : 'Confirm pickup'}
      footer={
        <>
          {!confirmed && <Button title="Confirm pickup" onPress={confirm} />}
          <Button title={`Call ${passenger} on WhatsApp`} whatsapp onPress={() => openWhatsApp(phone)} />
          <Button
            title={confirmed ? 'Something has changed' : 'These details are wrong'}
            variant="text"
            onPress={() => openWhatsApp(phone, `Hi ${passenger}, I need to check the details of your PickApp pickup (${when}).`)}
          />
        </>
      }>
      <Txt variant="title">{confirmed ? `You’re picking up ${passenger}` : `Is this what you agreed with ${passenger}?`}</Txt>
      <Gap />
      <Card style={{ flexDirection: 'column', alignItems: 'stretch' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Tile color={colors.brandSoft}>
            <Icon name={pickup.toAirport ? 'car' : 'plane'} color={colors.brandDeep} />
          </Tile>
          <Lines big title={when} note={pickup.timeNote} />
        </View>
        <Divider />
        <Fact label="Meet at" value={pickup.meetAt} />
        <Fact label="Going to" value={pickup.goingTo} />
        <Fact label="Agreed fare" value={pickup.fare} />
      </Card>
      {!confirmed && <Notice icon="alert">{`${passenger} gets a WhatsApp message when you confirm.`}</Notice>}
    </Screen>
  );
}
