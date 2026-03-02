import Dexie, { type EntityTable } from 'dexie';
import type { BusinessCard } from './types';

const db = new Dexie('BusinessCardDB') as Dexie & {
  cards: EntityTable<BusinessCard, 'id'>;
};

db.version(1).stores({
  cards: 'id, name, company, *tags, createdAt',
});

export { db };
