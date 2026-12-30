import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { Icon } from '@/components/icon';
import { ReportLink } from '@/components/rows';
import { Screen } from '@/components/screen';
import { Card, Txt } from '@/components/ui';
import { sampleReviews, sampleStats } from '@/data/sample';
import { isReported } from '@/state/driver';
import { useDriver } from '@/state/provider';
import { colors } from '@/theme';

export default function Reviews() {
  const router = useRouter();
  const { state } = useDriver();
  return (
    <Screen title="Reviews">
      <Txt variant="title">
        {sampleStats.rating} from {sampleStats.reviews} reviews
      </Txt>
      <Txt color={colors.muted}>Written by passengers who called you.</Txt>
      {sampleReviews.map(({ id, name, when, stars, text }) => (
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
          <Txt>{text}</Txt>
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
