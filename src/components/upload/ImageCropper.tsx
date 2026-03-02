import { useState, useRef, useCallback } from 'react';
import Cropper from 'react-cropper';
import type { ReactCropperElement } from 'react-cropper';
import 'cropperjs/dist/cropper.css';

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

const ASPECT_PRESETS = [
  { label: '自由', value: 0 },
  { label: '名片 (9:5)', value: 9 / 5 },
  { label: '4:3', value: 4 / 3 },
  { label: '16:9', value: 16 / 9 },
  { label: '1:1', value: 1 },
];

export function ImageCropper({ imageSrc, onCropComplete, onCancel }: ImageCropperProps) {
  const cropperRef = useRef<ReactCropperElement>(null);
  const [aspect, setAspect] = useState(0);
  const [outputWidth, setOutputWidth] = useState(800);
  const [customWidth, setCustomWidth] = useState('');
  const [rotation, setRotation] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleAspectChange = useCallback((value: number) => {
    setAspect(value);
    const cropper = cropperRef.current?.cropper;
    if (cropper) {
      cropper.setAspectRatio(value || NaN);
    }
  }, []);

  const handleRotationChange = useCallback((deg: number) => {
    setRotation(deg);
    const cropper = cropperRef.current?.cropper;
    if (cropper) {
      cropper.rotateTo(deg);
    }
  }, []);

  const handleConfirm = async () => {
    const cropper = cropperRef.current?.cropper;
    if (!cropper) return;

    setIsProcessing(true);
    try {
      const cropData = cropper.getData();
      const w = outputWidth || Math.round(cropData.width);
      const h = outputWidth
        ? Math.round((cropData.height / cropData.width) * outputWidth)
        : Math.round(cropData.height);

      const canvas = cropper.getCroppedCanvas({
        width: w,
        height: h,
        imageSmoothingQuality: 'high',
      });

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('Canvas toBlob failed'))),
          'image/jpeg',
          0.85,
        );
      });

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

  // Estimate output size from cropper data
  const getEstimatedSize = () => {
    const cropper = cropperRef.current?.cropper;
    if (!cropper) return null;
    try {
      const data = cropper.getData();
      const w = outputWidth || Math.round(data.width);
      const h = outputWidth
        ? Math.round((data.height / data.width) * outputWidth)
        : Math.round(data.height);
      return `${w} x ${h}`;
    } catch {
      return null;
    }
  };

  const estimatedSize = getEstimatedSize();

  return (
    <div className="space-y-4">
      <div className="relative h-[60vh] bg-[#111] rounded-md overflow-hidden">
        <Cropper
          ref={cropperRef}
          src={imageSrc}
          style={{ height: '100%', width: '100%' }}
          aspectRatio={aspect || NaN}
          viewMode={1}
          guides={true}
          background={false}
          responsive={true}
          autoCropArea={0.8}
          checkOrientation={false}
        />
      </div>

      {/* Aspect ratio control */}
      <div className="flex items-center gap-2 flex-wrap">
        <label className="text-[12px] text-[var(--muted)] shrink-0 w-10">比例</label>
        {ASPECT_PRESETS.map((p) => (
          <button
            key={p.label}
            onClick={() => handleAspectChange(p.value)}
            className={`px-3 py-1 text-[12px] rounded-full transition-colors cursor-pointer ${
              aspect === p.value
                ? 'bg-[var(--fg)] text-[var(--bg)]'
                : 'border border-[var(--card-border)] text-[var(--muted)] hover:border-[var(--border)] hover:text-[var(--fg)]'
            }`}
          >
            {p.label}
          </button>
        ))}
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
          onChange={(e) => handleRotationChange(Number(e.target.value))}
          className="flex-1"
        />
        <span className="text-[11px] text-[var(--muted2)] w-10 text-right">{rotation}°</span>
        {rotation !== 0 && (
          <button
            onClick={() => handleRotationChange(0)}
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
          disabled={isProcessing}
          className="px-4 py-1.5 text-[12px] bg-[var(--fg)] text-[var(--bg)] rounded-md hover:opacity-80 transition-opacity cursor-pointer disabled:opacity-50"
        >
          {isProcessing ? '處理中...' : '確認裁切'}
        </button>
      </div>
    </div>
  );
}
