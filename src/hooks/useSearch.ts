import { useMemo } from 'react';
import type { CardMeta } from '../services/cardService';

interface SearchFilters {
  query: string;
  tags: string[];
}

export function useSearch(cards: CardMeta[], filters: SearchFilters) {
  return useMemo(() => {
    let result = cards;

    if (filters.tags.length > 0) {
      result = result.filter((card) =>
        filters.tags.every((tag) => card.tags.includes(tag)),
      );
    }

    if (filters.query.trim()) {
      const q = filters.query.toLowerCase().trim();
      result = result.filter(
        (card) =>
          card.name.toLowerCase().includes(q) ||
          card.company.toLowerCase().includes(q) ||
          card.email.toLowerCase().includes(q) ||
          card.title.toLowerCase().includes(q) ||
          card.phone.includes(q),
      );
    }

    return result;
  }, [cards, filters.query, filters.tags]);
}
