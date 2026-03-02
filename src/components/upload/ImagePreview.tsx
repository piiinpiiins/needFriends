interface ImagePreviewProps {
  imageUrl: string;
  onCrop: () => void;
  onSkipCrop: () => void;
}

export function ImagePreview({ imageUrl, onCrop, onSkipCrop }: ImagePreviewProps) {
  return (
    <div className="space-y-4">
      <div className="border border-[var(--card-border)] rounded-md overflow-hidden">
        <img
          src={imageUrl}
          alt="名片預覽"
          className="w-full h-auto max-h-[400px] object-contain"
        />
      </div>

      <div className="flex gap-3 justify-end">
        <button
          onClick={onSkipCrop}
          className="px-4 py-1.5 text-[12px] text-[var(--muted)] border border-[var(--card-border)] rounded-md hover:border-[var(--border)] hover:text-[var(--fg)] transition-colors cursor-pointer"
        >
          跳過裁切
        </button>
        <button
          onClick={onCrop}
          className="px-4 py-1.5 text-[12px] bg-[var(--fg)] text-[var(--bg)] rounded-md hover:opacity-80 transition-opacity cursor-pointer"
        >
          裁切圖片
        </button>
      </div>
    </div>
  );
}
