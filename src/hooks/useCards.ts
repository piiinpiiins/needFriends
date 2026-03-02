import { useState, useEffect, useCallback } from 'react';
import {
  fetchCards,
  createCard,
  updateCard as updateCardApi,
  deleteCard as deleteCardApi,
  type CardMeta,
} from '../services/cardService';

export function useCards() {
  const [cards, setCards] = useState<CardMeta[]>([]);

  const refresh = useCallback(async () => {
    const data = await fetchCards();
    setCards(data);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function addCard(
    data: {
      name: string;
      title: string;
      company: string;
      phone: string;
      email: string;
      website: string;
      address: string;
      otherInfo: string;
      tags: string[];
    },
    originalImage: Blob,
    croppedImage: Blob,
  ): Promise<string> {
    const card = await createCard(data, originalImage, croppedImage);
    setCards((prev) => [card, ...prev]);
    return card.id;
  }

  async function editCard(
    id: string,
    data: Partial<Omit<CardMeta, 'id' | 'createdAt' | 'updatedAt'>>,
  ): Promise<void> {
    const updated = await updateCardApi(id, data);
    setCards((prev) => prev.map((c) => (c.id === id ? updated : c)));
  }

  async function removeCard(id: string): Promise<void> {
    await deleteCardApi(id);
    setCards((prev) => prev.filter((c) => c.id !== id));
  }

  return { cards, addCard, updateCard: editCard, deleteCard: removeCard, refresh };
}
