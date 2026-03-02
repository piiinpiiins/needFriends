import { useState } from 'react';
import type { OCRResult } from '../../services/ocrService';
import { TagInput } from '../tags/TagInput';

interface CardFormProps {
  initialData: OCRResult;
  onSave: (data: OCRResult & { tags: string[] }) => void;
  onCancel: () => void;
  existingTags?: string[];
}

const FIELDS: { key: keyof OCRResult; label: string }[] = [
  { key: 'name', label: '姓名' },
  { key: 'title', label: '職稱' },
  { key: 'company', label: '公司' },
  { key: 'phone', label: '電話' },
  { key: 'email', label: 'Email' },
  { key: 'website', label: '網站' },
  { key: 'address', label: '地址' },
  { key: 'otherInfo', label: '其他資訊' },
];

export function CardForm({ initialData, onSave, onCancel, existingTags = [] }: CardFormProps) {
  const [formData, setFormData] = useState<OCRResult>(initialData);
  const [tags, setTags] = useState<string[]>([]);

  const handleChange = (key: keyof OCRResult, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...formData, tags });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {FIELDS.map(({ key, label }) => (
        <div key={key}>
          <label className="block text-[12px] font-medium text-[var(--muted)] mb-1">
            {label}
          </label>
          {key === 'otherInfo' || key === 'address' ? (
            <textarea
              value={formData[key]}
              onChange={(e) => handleChange(key, e.target.value)}
              rows={2}
              className="w-full px-3 py-1.5 border border-[var(--card-border)] rounded-md text-[13px] bg-transparent text-[var(--fg)] focus:outline-none focus:border-[var(--border)] transition-colors"
            />
          ) : (
            <input
              type="text"
              value={formData[key]}
              onChange={(e) => handleChange(key, e.target.value)}
              className="w-full px-3 py-1.5 border border-[var(--card-border)] rounded-md text-[13px] bg-transparent text-[var(--fg)] focus:outline-none focus:border-[var(--border)] transition-colors"
            />
          )}
        </div>
      ))}

      <div>
        <label className="block text-[12px] font-medium text-[var(--muted)] mb-1">
          標籤
        </label>
        <TagInput tags={tags} onChange={setTags} suggestions={existingTags} />
      </div>

      <div className="flex gap-3 justify-end pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-1.5 text-[12px] text-[var(--muted)] border border-[var(--card-border)] rounded-md hover:border-[var(--border)] hover:text-[var(--fg)] transition-colors cursor-pointer"
        >
          取消
        </button>
        <button
          type="submit"
          className="px-4 py-1.5 text-[12px] bg-[var(--fg)] text-[var(--bg)] rounded-md hover:opacity-80 transition-opacity cursor-pointer"
        >
          儲存名片
        </button>
      </div>
    </form>
  );
}
