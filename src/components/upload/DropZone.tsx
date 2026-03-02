import { useState, useRef, useCallback } from 'react';

interface DropZoneProps {
  onImageSelected: (file: File) => void;
}

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 8 * 1024 * 1024; // 8MB

export function DropZone({ onImageSelected }: DropZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateAndSelect = useCallback((file: File) => {
    setError(null);

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('只支援 JPG、PNG、WebP 格式');
      return;
    }
    if (file.size > MAX_SIZE) {
      setError('檔案大小不能超過 8MB');
      return;
    }

    onImageSelected(file);
  }, [onImageSelected]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const file = e.dataTransfer.files[0];
    if (file) validateAndSelect(file);
  }, [validateAndSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleClick = () => inputRef.current?.click();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) validateAndSelect(file);
    // Reset input so same file can be re-selected
    e.target.value = '';
  };

  return (
    <div
      onClick={handleClick}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      className={`
        border border-dashed rounded-md p-12 text-center cursor-pointer transition-colors
        ${isDragOver
          ? 'border-[var(--fg)] bg-[var(--fg)]/5'
          : 'border-[var(--card-border)] hover:border-[var(--fg)]'
        }
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        onChange={handleFileChange}
        className="hidden"
      />

      <svg className="mx-auto w-10 h-10 text-[var(--muted2)] mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
      </svg>

      <p className="text-[var(--muted)] font-medium text-[13px]">
        {isDragOver ? '放開以上傳圖片' : '拖放名片圖片至此'}
      </p>
      <p className="text-[var(--muted2)] text-[12px] mt-2">
        或點擊選擇檔案（JPG、PNG、WebP，最大 8MB）
      </p>

      {error && (
        <p className="text-red-500 text-[12px] mt-3">{error}</p>
      )}
    </div>
  );
}
