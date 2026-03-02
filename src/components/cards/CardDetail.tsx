import { useState } from 'react';
import type { CardMeta } from '../../services/cardService';
import { getCardImageUrl } from '../../services/cardService';
import { TagInput } from '../tags/TagInput';

interface CardDetailProps {
  card: CardMeta;
  onUpdate: (id: string, data: Partial<CardMeta>) => Promise<void>;
  onDelete: (id: string) => void;
  onClose: () => void;
  existingTags?: string[];
}

const INFO_FIELDS: { key: keyof CardMeta; label: string }[] = [
  { key: 'name', label: '姓名' },
  { key: 'title', label: '職稱' },
  { key: 'company', label: '公司' },
  { key: 'phone', label: '電話' },
  { key: 'email', label: 'Email' },
  { key: 'website', label: '網站' },
  { key: 'address', label: '地址' },
  { key: 'otherInfo', label: '其他' },
];

export function CardDetail({ card, onUpdate, onDelete, onClose, existingTags = [] }: CardDetailProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(() => ({
    name: card.name,
    title: card.title,
    company: card.company,
    phone: card.phone,
    email: card.email,
    website: card.website,
    address: card.address,
    otherInfo: card.otherInfo,
    tags: [...card.tags],
  }));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = () => {
    if (window.confirm('確定要刪除這張名片嗎？')) {
      onDelete(card.id);
    }
  };

  const handleEdit = () => {
    setEditData({
      name: card.name,
      title: card.title,
      company: card.company,
      phone: card.phone,
      email: card.email,
      website: card.website,
      address: card.address,
      otherInfo: card.otherInfo,
      tags: [...card.tags],
    });
    setIsEditing(true);
    setError(null);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    try {
      await onUpdate(card.id, editData);
      setIsEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : '儲存失敗');
    } finally {
      setIsSaving(false);
    }
  };

  const handleFieldChange = (key: string, value: string) => {
    setEditData((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-4">
      <div className="border border-[var(--card-border)] rounded-md overflow-hidden">
        <img
          src={getCardImageUrl(card.id)}
          alt={card.name || '名片'}
          className="w-full h-auto max-h-[300px] object-contain"
        />
      </div>

      {error && (
        <p className="text-red-500 text-[12px]">{error}</p>
      )}

      {isEditing ? (
        /* --- Edit mode --- */
        <div className="space-y-3">
          {INFO_FIELDS.map(({ key, label }) => (
            <div key={key}>
              <label className="text-[11px] uppercase tracking-[1px] text-[var(--muted2)] block mb-1">{label}</label>
              <input
                type="text"
                value={(editData as unknown as Record<string, string>)[key] || ''}
                onChange={(e) => handleFieldChange(key, e.target.value)}
                className="w-full px-3 py-1.5 text-[13px] border border-[var(--card-border)] rounded-md bg-transparent text-[var(--fg)] focus:outline-none focus:border-[var(--border)] transition-colors"
              />
            </div>
          ))}

          <div>
            <label className="text-[11px] uppercase tracking-[1px] text-[var(--muted2)] block mb-1">標籤</label>
            <TagInput
              tags={editData.tags}
              onChange={(tags) => setEditData((prev) => ({ ...prev, tags }))}
              suggestions={existingTags}
            />
          </div>

          <div className="flex gap-3 justify-end pt-3 border-t border-[var(--card-border)]">
            <button
              onClick={() => setIsEditing(false)}
              disabled={isSaving}
              className="px-4 py-1.5 text-[12px] text-[var(--muted)] border border-[var(--card-border)] rounded-md hover:border-[var(--border)] hover:text-[var(--fg)] transition-colors cursor-pointer disabled:opacity-50"
            >
              取消
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="px-4 py-1.5 text-[12px] bg-[var(--fg)] text-[var(--bg)] rounded-md hover:opacity-80 transition-opacity cursor-pointer disabled:opacity-50"
            >
              {isSaving ? '儲存中...' : '儲存'}
            </button>
          </div>
        </div>
      ) : (
        /* --- View mode --- */
        <>
          <div className="space-y-3">
            {INFO_FIELDS.map(({ key, label }) => {
              const value = card[key];
              if (!value || typeof value !== 'string') return null;
              return (
                <div key={key}>
                  <dt className="text-[11px] uppercase tracking-[1px] text-[var(--muted2)]">{label}</dt>
                  <dd className="text-[13px] text-[var(--fg)] mt-0.5">{value}</dd>
                </div>
              );
            })}
          </div>

          {card.tags.length > 0 && (
            <div>
              <dt className="text-[11px] uppercase tracking-[1px] text-[var(--muted2)] mb-1">標籤</dt>
              <div className="flex flex-wrap gap-1">
                {card.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 text-[11px] border border-[var(--card-border)] text-[var(--muted)] rounded"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-between pt-3 border-t border-[var(--card-border)]">
            <button
              onClick={handleDelete}
              className="px-4 py-1.5 text-[12px] text-[var(--muted2)] hover:text-red-500 rounded-md transition-colors cursor-pointer"
            >
              刪除
            </button>
            <div className="flex gap-2">
              <button
                onClick={handleEdit}
                className="px-4 py-1.5 text-[12px] text-[var(--fg)] border border-[var(--border)] rounded-md hover:bg-[var(--fg)] hover:text-[var(--bg)] transition-colors cursor-pointer"
              >
                編輯
              </button>
              <button
                onClick={onClose}
                className="px-4 py-1.5 text-[12px] text-[var(--muted)] border border-[var(--card-border)] rounded-md hover:border-[var(--border)] hover:text-[var(--fg)] transition-colors cursor-pointer"
              >
                關閉
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
