import { useState, useEffect, useCallback } from 'react';

interface HeaderProps {
  onSearch: (query: string) => void;
  searchQuery: string;
  onUploadClick: () => void;
}

export function Header({ onSearch, searchQuery, onUploadClick }: HeaderProps) {
  const [apiKey, setApiKey] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [hasKey, setHasKey] = useState(false);

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((data) => {
        if (data.hasApiKey) {
          setApiKey(data.openaiApiKey);
          setHasKey(true);
        }
      })
      .catch(() => {});
  }, []);

  const handleSave = useCallback(async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ openaiApiKey: apiKey }),
      });
      if (res.ok) {
        setSaved(true);
        setHasKey(!!apiKey.trim());
        setTimeout(() => setSaved(false), 2000);
      }
    } catch { /* ignore */ }
    setSaving(false);
  }, [apiKey]);

  return (
    <header className="border-b border-[var(--card-border)] bg-[var(--bg)]">
      <div className="max-w-5xl mx-auto px-5">
        <div className="flex items-center justify-between h-14">
          <h1 className="text-[15px] font-semibold tracking-wide text-[var(--fg)]">
            need friends!
          </h1>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <input
                type="password"
                placeholder={hasKey ? 'API Key 已設定' : 'OpenAI API Key'}
                value={apiKey}
                onChange={(e) => { setApiKey(e.target.value); setSaved(false); }}
                onFocus={(e) => {
                  if (hasKey && apiKey.includes('...')) {
                    setApiKey('');
                  }
                  e.target.type = 'text';
                }}
                onBlur={(e) => { e.target.type = 'password'; }}
                className="w-48 px-3 py-1.5 border border-[var(--card-border)] rounded-md text-[12px] bg-transparent text-[var(--fg)] focus:outline-none focus:border-[var(--border)] transition-colors"
              />
              <button
                onClick={handleSave}
                disabled={saving}
                className={`px-3 py-1.5 text-[12px] font-medium rounded-md transition-colors cursor-pointer ${
                  saved
                    ? 'bg-[var(--fg)] text-[var(--bg)]'
                    : 'border border-[var(--card-border)] text-[var(--muted)] hover:border-[var(--border)] hover:text-[var(--fg)]'
                }`}
              >
                {saving ? '...' : saved ? '已儲存' : 'Save'}
              </button>
            </div>

            <input
              type="text"
              placeholder="搜尋名片..."
              value={searchQuery}
              onChange={(e) => onSearch(e.target.value)}
              className="w-52 px-3 py-1.5 border border-[var(--card-border)] rounded-md text-[12px] bg-transparent text-[var(--fg)] focus:outline-none focus:border-[var(--border)] transition-colors"
            />

            <button
              onClick={onUploadClick}
              className="px-3 py-1.5 bg-[var(--fg)] text-[var(--bg)] text-[12px] font-medium rounded-md hover:opacity-80 transition-opacity cursor-pointer"
            >
              上傳名片
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
