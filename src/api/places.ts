import { live, openApi } from '@/api/client';
import { cities } from '@/data/sample';
import type { Airport, City } from '@/models';

type List<T> = { items: T[] };

export async function findCities(search: string): Promise<City[]> {
  if (!live) return cities.filter(({ name }) => name.toLowerCase().includes(search.toLowerCase()));
  // There are over 900, so the driver has to type something first.
  if (!search) return [];
  const { items } = await openApi<List<City>>('GET', `/cities?q=${encodeURIComponent(search)}`);
  return items.map(({ id, name, state }) => ({ id, name, state }));
}

export async function getAirports(): Promise<Airport[]> {
  const { items } = await openApi<List<{ code: string; name: string; city: City }>>('GET', '/airports');
  return items.map(({ code, name, city }) => ({ code, name, short: city.name, note: city.state }));
}
