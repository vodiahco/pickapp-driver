import { View } from 'react-native';

import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Card, Txt } from '@/components/ui';
import { sampleReviews, sampleStats } from '@/data/sample';
import { colors } from '@/theme';

/** Not in the Figma file yet: a simple version built from the same parts. */
export default function Reviews() {
  return (
    <Screen title="Reviews">
      <Txt variant="title">
        {sampleStats.rating} from {sampleStats.reviews} reviews
      </Txt>
      {sampleReviews.map(({ id, name, when, stars, text }) => (
        <Card key={id} style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8, padding: 16 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Txt variant="label">{name}</Txt>
            <Txt variant="small" color={colors.muted}>
              {when}
            </Txt>
          </View>
          <View style={{ flexDirection: 'row', gap: 4 }} accessible accessibilityLabel={`${stars} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Icon key={n} name="star" filled size={18} color={n <= stars ? colors.ink : colors.line} />
            ))}
          </View>
          <Txt>{text}</Txt>
        </Card>
      ))}
    </Screen>
  );
}
