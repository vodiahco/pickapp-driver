import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { ApiError } from '@/api/client';
import { findCities } from '@/api/places';
import { Choices } from '@/components/choices';
import { Field, Txt } from '@/components/ui';
import type { City } from '@/models';
import { colors } from '@/theme';

const SHOWN = 8;
const WAIT = 300;

/** Searches as the driver types, and always shows the city they chose. */
export function CityPicker({ label, value, onChange }: { label: string; value: City | null; onChange: (city: City) => void }) {
  const [search, setSearch] = useState('');
  const [found, setFound] = useState<City[]>([]);
  const [note, setNote] = useState('');

  useEffect(() => {
    let old = false;
    const words = search.trim();
    const timer = setTimeout(async () => {
      try {
        const cities = await findCities(words);
        if (old) return;
        setFound(cities.slice(0, SHOWN));
        setNote(words && !cities.length ? 'We can’t find that city. Check the spelling, or try a bigger one nearby.' : '');
      } catch (error) {
        if (!old) setNote(error instanceof ApiError ? error.message : 'Something went wrong. Please try again.');
      }
    }, WAIT);
    return () => {
      old = true;
      clearTimeout(timer);
    };
  }, [search]);

  const cities = value && !found.some(({ id }) => id === value.id) ? [value, ...found] : found;
  const choose = (id: string) => {
    const city = cities.find((c) => c.id === id);
    if (city) onChange(city);
  };

  return (
    <View style={{ gap: 12 }}>
      <Field label={label} placeholder="Type a city" value={search} onChangeText={setSearch} autoCorrect={false} />
      {!!note && (
        <Txt variant="small" color={colors.muted} accessibilityLiveRegion="polite">
          {note}
        </Txt>
      )}
      <Choices
        label={label}
        options={Object.fromEntries(cities.map(({ id, name, state }) => [id, `${name}, ${state}`]))}
        value={value?.id ?? null}
        onChange={choose}
      />
    </View>
  );
}
