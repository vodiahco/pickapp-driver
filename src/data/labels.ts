import type { ExtraService, Relationship } from '@/models';

export const relationships: Record<Relationship, string> = {
  owner: 'It’s mine',
  hired: 'I hire it',
  employed: 'It belongs to the company I work for',
};

/** TODO: check these meanings, and whether a hired car comes with its driver. */
export const services: Record<ExtraService, { title: string; note: string }> = {
  carHire: { title: 'Car hire', note: 'People can call you to hire your car' },
  privateDriver: { title: 'Private driver', note: 'People can call you to drive them for a day or longer' },
};
