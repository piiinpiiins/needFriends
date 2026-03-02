import { useMemo } from 'react';
import type { CardMeta } from '../services/cardService';

export function useTags(cards: CardMeta[]) {
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    cards.forEach((card) => card.tags.forEach((tag) => tagSet.add(tag)));
    return Array.from(tagSet).sort();
  }, [cards]);

  return { allTags };
}
