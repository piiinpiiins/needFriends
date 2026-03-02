import { useState } from 'react';

interface TagInputProps {
  tags: string[];
  onChange: (tags: string[]) => void;
  suggestions?: string[];
}

export function TagInput({ tags, onChange, suggestions = [] }: TagInputProps) {
  const [input, setInput] = useState('');

  const addTag = (tag: string) => {
    const normalized = tag.trim().toLowerCase();
    if (normalized && !tags.includes(normalized)) {
      onChange([...tags, normalized]);
    }
    setInput('');
  };

  const removeTag = (tagToRemove: string) => {
    onChange(tags.filter((t) => t !== tagToRemove));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(input);
    }
    if (e.key === 'Backspace' && !input && tags.length > 0) {
      removeTag(tags[tags.length - 1]);
    }
  };

  const filteredSuggestions = suggestions.filter(
    (s) => s.includes(input.toLowerCase()) && !tags.includes(s),
  );

  return (
    <div>
      <div className="flex flex-wrap gap-2 p-2 border border-[var(--card-border)] rounded-md min-h-[38px] focus-within:border-[var(--border)] transition-colors">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 px-2 py-0.5 border border-[var(--card-border)] text-[var(--fg)] text-[12px] rounded"
          >
            {tag}
            <button
              onClick={() => removeTag(tag)}
              className="text-[var(--muted2)] hover:text-[var(--fg)] cursor-pointer"
            >
              &times;
            </button>
          </span>
        ))}
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={tags.length === 0 ? '輸入標籤後按 Enter...' : ''}
          className="flex-1 min-w-[120px] outline-none text-[12px] bg-transparent text-[var(--fg)] placeholder:text-[var(--muted2)]"
        />
      </div>

      {input && filteredSuggestions.length > 0 && (
        <div className="mt-1 border border-[var(--card-border)] rounded-md bg-[var(--bg)]">
          {filteredSuggestions.slice(0, 5).map((s) => (
            <button
              key={s}
              onClick={() => addTag(s)}
              className="block w-full text-left px-3 py-1.5 text-[12px] text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--fg)]/5 cursor-pointer transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
