import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { Icon } from '@/components/icon';
import { ReportLink } from '@/components/rows';
import { Screen } from '@/components/screen';
import { Card, Txt } from '@/components/ui';
import { isReported } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

export default function Reviews() {
  const router = useRouter();
  const { state } = useDriver();
  const { rating, reviews } = state.stats;
  return (
    <Screen title="Reviews">
      <Txt variant="title">
        {reviews ? `${rating.toFixed(1)} from ${reviews} ${reviews === 1 ? 'review' : 'reviews'}` : 'No reviews yet'}
      </Txt>
      <Txt color={colors.muted}>{reviews ? 'Written by passengers who called you.' : 'Passengers can review you after they call you.'}</Txt>
      {state.reviews.map(({ id, name, when, stars, text }) => (
        <Card key={id} style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Txt variant="label">{name}</Txt>
            <Txt variant="small" color={colors.muted}>
              {when}
            </Txt>
          </View>
          <View style={{ flexDirection: 'row', gap: 2 }} accessible accessibilityLabel={`${stars} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Icon key={n} name="star" filled size={16} color={n <= stars ? colors.brand : colors.line} />
            ))}
          </View>
          {!!text && <Txt>{text}</Txt>}
          <ReportLink
            title="Report this review"
            label={`Report ${name}’s review`}
            reported={isReported(state, 'review', id)}
            onPress={() => router.push({ pathname: '/reviews/[id]', params: { id } })}
          />
        </Card>
      ))}
    </Screen>
  );
}
