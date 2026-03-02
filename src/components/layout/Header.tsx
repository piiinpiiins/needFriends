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
      .catch(() => { });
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
                className={`px-3 py-1.5 text-[12px] font-medium rounded-md transition-colors cursor-pointer ${saved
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

            <a
              href="https://buymeacoffee.com/apinrece"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium rounded-md border border-[#FFDD00] bg-[#FFDD00] text-[#000000] hover:opacity-80 transition-opacity"
            >
              <svg width="14" height="14" viewBox="0 0 884 1279" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M791.109 297.518L790.231 297.002L788.201 296.383C789.018 297.072 790.04 297.472 791.109 297.518Z" fill="#0D0C22" />
                <path d="M803.896 388.891C803.896 388.891 806.413 388.088 808.471 387.14L805.749 387.726C804.333 388.291 803.896 388.891 803.896 388.891Z" fill="#0D0C22" />
                <path d="M791.109 297.518C789.874 297.377 788.652 297.147 787.452 296.828L788.201 296.383C789.018 297.072 790.04 297.472 791.109 297.518Z" fill="#0D0C22" />
                <path d="M884 515.399C884 515.399 871.546 532.258 856.256 543.815C843.502 553.493 830.003 560.63 815.042 564.544L810.072 565.9C756.262 578.211 701.675 573.138 649.052 557.387C602.251 543.558 557.571 523.367 515.001 498.692C462.553 468.804 414.312 432.285 371.27 390.095C364.699 383.524 358.128 376.806 351.557 370.235C351.557 370.235 337.267 387.14 335.53 389.597C322.189 407.792 311.025 427.481 302.236 448.264C296.629 461.373 291.842 474.817 287.909 488.508L286.553 493.624C276.257 530.979 272.3 569.781 274.837 608.417C274.837 608.417 277.646 643.551 283.766 669.4C283.766 669.4 285.268 674.37 286.261 677.097C321.779 796.263 419.667 869.11 437.715 940.617C437.715 940.617 439.363 953.872 440.657 959.696C462.853 1069.37 426.728 1194.06 359.831 1260.96C348.375 1272.41 335.853 1279 335.853 1279H417.434C417.434 1279 455.546 1281.24 489.573 1251.39C553.881 1194.79 585.969 1088.43 585.969 1088.43C598.614 1032.39 600.271 974.525 590.876 918.086C588.994 906.499 585.382 893.612 582.673 882.172C575.108 848.419 562.056 816.267 544.178 787.124C544.178 787.124 534.688 771.708 527.91 763.218C511.071 741.748 491.391 722.569 469.43 706.261C462.86 701.145 456.143 696.321 449.279 691.935C449.279 691.935 483.16 653.527 489.573 625.156C495.254 600.187 494.32 574.085 486.874 549.713C486.874 549.713 485.957 546.694 485.37 545.023L484.783 543.353C491.244 545.618 497.611 548.134 503.876 550.899C566.545 578.87 623.363 618.451 671.378 668.1C693.891 691.3 714.489 716.352 730.606 744.12L731.482 745.644C758.174 793.107 777.474 844.653 788.611 898.228C788.611 898.228 791.109 911.043 793.028 924.004C799.882 968.843 801.06 1014.33 796.536 1059.39C796.536 1059.39 793.028 1100.39 785.816 1138.65C785.816 1138.65 782.308 1153.79 778.654 1168.05C775.146 1180.87 771.054 1193.49 766.385 1205.89C764.694 1210.56 762.712 1215.12 761.021 1219.79C758.076 1227.69 755.046 1235.55 752.101 1243.45C749.593 1250.17 747.231 1256.89 744.135 1263.46C741.185 1269.89 737.65 1275.69 734.705 1279H803.188C803.188 1279 840.153 1268.33 859.84 1239.4C859.84 1239.4 879.527 1210.47 884 1150.92V1150.92C893.461 1044.46 878.795 935.879 840.153 834.905C840.153 834.905 814.896 765.899 778.654 709.869C778.654 709.869 765.07 689.037 752.101 672.132C734.705 648.843 715.298 627.267 694.137 607.57C694.137 607.57 682.721 597.352 672.839 589.715C665.034 583.671 656.833 578.175 648.309 573.27C648.309 573.27 636.601 566.845 629.243 563.338C629.243 563.338 618.973 558.514 612.548 555.86C612.548 555.86 635.163 538.663 649.198 525.84C660.39 515.554 677.003 497.716 688.049 488.508C688.049 488.508 712.282 465.073 730.46 448.264C750.148 430.139 789.39 400.056 808.471 387.14C826.233 374.857 856.694 355.877 878.965 346.523L884 344.279V515.399Z" fill="#0D0C22" />
              </svg>
              ☕ Buy me a coffee
            </a>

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
