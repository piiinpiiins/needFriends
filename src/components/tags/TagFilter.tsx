interface TagFilterProps {
  allTags: string[];
  selectedTags: string[];
  onToggleTag: (tag: string) => void;
}

export function TagFilter({ allTags, selectedTags, onToggleTag }: TagFilterProps) {
  if (allTags.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {allTags.map((tag) => {
        const isSelected = selectedTags.includes(tag);
        return (
          <button
            key={tag}
            onClick={() => onToggleTag(tag)}
            className={`px-3 py-1 text-[12px] rounded-full transition-colors cursor-pointer ${
              isSelected
                ? 'bg-[var(--fg)] text-[var(--bg)]'
                : 'border border-[var(--card-border)] text-[var(--muted)] hover:border-[var(--border)] hover:text-[var(--fg)]'
            }`}
          >
            {tag}
          </button>
        );
      })}
    </div>
  );
}
