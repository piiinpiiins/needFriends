import { useState, useCallback } from 'react';
import { Layout } from './components/layout/Layout';
import { Modal } from './components/ui/Modal';
import { UploadFlow } from './components/upload/UploadFlow';
import { CardGrid } from './components/cards/CardGrid';
import { CardDetail } from './components/cards/CardDetail';
import { TagFilter } from './components/tags/TagFilter';
import { useCards } from './hooks/useCards';
import { useSearch } from './hooks/useSearch';
import { useTags } from './hooks/useTags';
import type { OCRResult } from './services/ocrService';

function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showUpload, setShowUpload] = useState(false);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);

  const { addCard, updateCard, deleteCard, cards: allCards } = useCards();
  const { allTags } = useTags(allCards);
  const filteredCards = useSearch(allCards, { query: searchQuery, tags: selectedTags });

  const selectedCard = selectedCardId
    ? allCards.find((c) => c.id === selectedCardId)
    : undefined;

  const handleToggleTag = useCallback((tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  }, []);

  const handleSave = useCallback(
    async (data: OCRResult & { tags: string[] }, originalFile: File, croppedBlob: Blob) => {
      await addCard(data, originalFile, croppedBlob);
      setShowUpload(false);
    },
    [addCard],
  );

  const handleUpdate = useCallback(
    async (id: string, data: Partial<import('./services/cardService').CardMeta>) => {
      await updateCard(id, data);
    },
    [updateCard],
  );

  const handleDelete = useCallback(
    async (id: string) => {
      await deleteCard(id);
      setSelectedCardId(null);
    },
    [deleteCard],
  );

  return (
    <Layout
      searchQuery={searchQuery}
      onSearch={setSearchQuery}
      onUploadClick={() => setShowUpload(true)}
    >
      {allTags.length > 0 && (
        <div className="mb-6">
          <TagFilter
            allTags={allTags}
            selectedTags={selectedTags}
            onToggleTag={handleToggleTag}
          />
        </div>
      )}

      {filteredCards.length > 0 ? (
        <CardGrid cards={filteredCards} onCardClick={setSelectedCardId} />
      ) : (
        <div className="text-center py-20 text-gray-400">
          {allCards.length === 0 ? (
            <>
              <svg className="mx-auto w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              <p className="text-lg">尚無名片</p>
              <p className="mt-2 text-sm">點擊「上傳名片」開始新增</p>
            </>
          ) : (
            <p className="text-lg">找不到符合條件的名片</p>
          )}
        </div>
      )}

      <Modal
        isOpen={showUpload}
        onClose={() => setShowUpload(false)}
        title="上傳名片"
      >
        <UploadFlow
          onSave={handleSave}
          onCancel={() => setShowUpload(false)}
          existingTags={allTags}
        />
      </Modal>

      {selectedCard && (
        <Modal
          isOpen={!!selectedCard}
          onClose={() => setSelectedCardId(null)}
          title={selectedCard.name || '名片詳情'}
        >
          <CardDetail
            card={selectedCard}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
            onClose={() => setSelectedCardId(null)}
            existingTags={allTags}
          />
        </Modal>
      )}
    </Layout>
  );
}

export default App;
