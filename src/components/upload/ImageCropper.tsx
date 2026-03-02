import { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import type { Area, Point } from 'react-easy-crop';
import { getCroppedImg } from '../../utils/cropUtils';

interface ImageCropperProps {
  imageSrc: string;
  onCropComplete: (croppedBlob: Blob) => void;
  onCancel: () => void;
}

const WIDTH_PRESETS = [
  { label: '小 (600px)', value: 600 },
  { label: '中 (800px)', value: 800 },
  { label: '大 (1200px)', value: 1200 },
  { label: '原始大小', value: 0 },
];

export function ImageCropper({ imageSrc, onCropComplete, onCancel }: ImageCropperProps) {
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [outputWidth, setOutputWidth] = useState(800);
  const [customWidth, setCustomWidth] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleCropComplete = useCallback((_croppedArea: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleConfirm = async () => {
    if (!croppedAreaPixels) return;

    setIsProcessing(true);
    try {
      const blob = await getCroppedImg(
        imageSrc,
        croppedAreaPixels,
        outputWidth || undefined,
        rotation,
      );
      onCropComplete(blob);
    } catch (err) {
      console.error('Crop failed:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleWidthPreset = (value: number) => {
    setOutputWidth(value);
    setCustomWidth('');
  };

  const handleCustomWidth = (val: string) => {
    setCustomWidth(val);
    const num = parseInt(val, 10);
    if (num > 0) setOutputWidth(num);
  };

  const estimatedSize = croppedAreaPixels
    ? (() => {
        const w = outputWidth || croppedAreaPixels.width;
        const scale = w / croppedAreaPixels.width;
        const h = Math.round(croppedAreaPixels.height * scale);
        return `${w} x ${h}`;
      })()
    : null;

  return (
    <div className="space-y-4">
      <div className="relative h-[60vh] bg-[#111] rounded-md overflow-hidden">
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={zoom}
          rotation={rotation}
          aspect={undefined}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onRotationChange={setRotation}
          onCropComplete={handleCropComplete}
        />
      </div>

      {/* Zoom control */}
      <div className="flex items-center gap-4">
        <label className="text-[12px] text-[var(--muted)] shrink-0 w-10">縮放</label>
        <input
          type="range"
          min={1}
          max={3}
          step={0.1}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          className="flex-1"
        />
      </div>

      {/* Rotation control */}
      <div className="flex items-center gap-4">
        <label className="text-[12px] text-[var(--muted)] shrink-0 w-10">旋轉</label>
        <input
          type="range"
          min={-45}
          max={45}
          step={1}
          value={rotation}
          onChange={(e) => setRotation(Number(e.target.value))}
          className="flex-1"
        />
        <span className="text-[11px] text-[var(--muted2)] w-10 text-right">{rotation}°</span>
        {rotation !== 0 && (
          <button
            onClick={() => setRotation(0)}
            className="text-[11px] text-[var(--muted)] hover:text-[var(--fg)] cursor-pointer"
          >
            重置
          </button>
        )}
      </div>

      {/* Output width control */}
      <div className="space-y-2">
        <label className="text-[12px] text-[var(--muted)]">輸出寬度</label>
        <div className="flex flex-wrap gap-2">
          {WIDTH_PRESETS.map((p) => (
            <button
              key={p.value}
              onClick={() => handleWidthPreset(p.value)}
              className={`px-3 py-1 text-[12px] rounded-full transition-colors cursor-pointer ${
                outputWidth === p.value && !customWidth
                  ? 'bg-[var(--fg)] text-[var(--bg)]'
                  : 'border border-[var(--card-border)] text-[var(--muted)] hover:border-[var(--border)] hover:text-[var(--fg)]'
              }`}
            >
              {p.label}
            </button>
          ))}
          <input
            type="number"
            placeholder="自訂 px"
            value={customWidth}
            onChange={(e) => handleCustomWidth(e.target.value)}
            className="w-24 px-3 py-1 text-[12px] border border-[var(--card-border)] rounded-full bg-transparent text-[var(--fg)] focus:outline-none focus:border-[var(--border)] transition-colors text-center"
          />
        </div>
        {estimatedSize && (
          <p className="text-[11px] text-[var(--muted2)]">
            輸出尺寸: {estimatedSize} px
          </p>
        )}
      </div>

      <div className="flex gap-3 justify-end">
        <button
          onClick={onCancel}
          disabled={isProcessing}
          className="px-4 py-1.5 text-[12px] text-[var(--muted)] border border-[var(--card-border)] rounded-md hover:border-[var(--border)] hover:text-[var(--fg)] transition-colors cursor-pointer disabled:opacity-50"
        >
          取消
        </button>
        <button
          onClick={handleConfirm}
          disabled={isProcessing || !croppedAreaPixels}
          className="px-4 py-1.5 text-[12px] bg-[var(--fg)] text-[var(--bg)] rounded-md hover:opacity-80 transition-opacity cursor-pointer disabled:opacity-50"
        >
          {isProcessing ? '處理中...' : '確認裁切'}
        </button>
      </div>
    </div>
  );
}
