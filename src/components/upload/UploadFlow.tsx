import { useState, useCallback, useMemo } from 'react';
import { DropZone } from './DropZone';
import { ImagePreview } from './ImagePreview';
import { ImageCropper } from './ImageCropper';
import { PerspectiveCropper } from './PerspectiveCropper';
import { CardForm } from '../cards/CardForm';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { useOCR } from '../../hooks/useOCR';
import type { OCRResult } from '../../services/ocrService';

type UploadStep = 'upload' | 'preview' | 'crop' | 'perspectiveCrop' | 'processing' | 'review';

interface UploadFlowProps {
  onSave: (data: OCRResult & { tags: string[] }, originalFile: File, croppedBlob: Blob) => Promise<void>;
  onCancel: () => void;
  existingTags?: string[];
}

export function UploadFlow({ onSave, onCancel, existingTags = [] }: UploadFlowProps) {
  const [step, setStep] = useState<UploadStep>('upload');
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [croppedBlob, setCroppedBlob] = useState<Blob | null>(null);
  const [extractedData, setExtractedData] = useState<OCRResult | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const { extract, isProcessing, error: ocrError } = useOCR();

  // Stable URL for cropped image preview (avoid creating new object URLs in render)
  const croppedPreviewUrl = useMemo(
    () => (croppedBlob ? URL.createObjectURL(croppedBlob) : null),
    [croppedBlob],
  );

  const handleImageSelected = useCallback((file: File) => {
    setOriginalFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setStep('preview');
  }, []);

  const handleCropComplete = useCallback((blob: Blob) => {
    setCroppedBlob(blob);
    runOCR(blob);
  }, []);

  const handleSkipCrop = useCallback(() => {
    if (!originalFile) return;
    setCroppedBlob(null);
    runOCR(originalFile);
  }, [originalFile]);

  const runOCR = async (imageBlob: Blob) => {
    setStep('processing');
    try {
      const result = await extract(imageBlob);
      setExtractedData(result);
      setStep('review');
    } catch {
      // Error is handled in useOCR hook, stay on processing step to show error
    }
  };

  const handleSave = async (data: OCRResult & { tags: string[] }) => {
    if (!originalFile) return;

    setSaveError(null);
    try {
      await onSave(data, originalFile, croppedBlob ?? originalFile);
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : '儲存失敗');
    }
  };

  return (
    <div>
      {step === 'upload' && (
        <DropZone onImageSelected={handleImageSelected} />
      )}

      {step === 'preview' && previewUrl && (
        <ImagePreview
          imageUrl={previewUrl}
          onCrop={() => setStep('crop')}
          onSkipCrop={handleSkipCrop}
        />
      )}

      {(step === 'crop' || step === 'perspectiveCrop') && previewUrl && (
        <div>
          {/* Mode toggle */}
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setStep('crop')}
              className={`px-3 py-1.5 text-[12px] rounded-md transition-colors cursor-pointer ${
                step === 'crop'
                  ? 'bg-[var(--fg)] text-[var(--bg)]'
                  : 'border border-[var(--card-border)] text-[var(--muted)] hover:border-[var(--border)] hover:text-[var(--fg)]'
              }`}
            >
              矩形裁切
            </button>
            <button
              onClick={() => setStep('perspectiveCrop')}
              className={`px-3 py-1.5 text-[12px] rounded-md transition-colors cursor-pointer ${
                step === 'perspectiveCrop'
                  ? 'bg-[var(--fg)] text-[var(--bg)]'
                  : 'border border-[var(--card-border)] text-[var(--muted)] hover:border-[var(--border)] hover:text-[var(--fg)]'
              }`}
            >
              四點透視裁切
            </button>
          </div>

          {step === 'crop' && (
            <ImageCropper
              imageSrc={previewUrl}
              onCropComplete={handleCropComplete}
              onCancel={() => setStep('preview')}
            />
          )}

          {step === 'perspectiveCrop' && (
            <PerspectiveCropper
              imageSrc={previewUrl}
              onCropComplete={handleCropComplete}
              onCancel={() => setStep('preview')}
            />
          )}
        </div>
      )}

      {step === 'processing' && (
        <div>
          {isProcessing && <LoadingSpinner message="正在辨識名片內容..." />}
          {ocrError && (
            <div className="text-center py-8">
              <p className="text-red-500 text-[12px] mb-4">{ocrError}</p>
              <button
                onClick={() => {
                  if (croppedBlob) runOCR(croppedBlob);
                  else if (originalFile) runOCR(originalFile);
                }}
                className="px-4 py-1.5 text-[12px] bg-[var(--fg)] text-[var(--bg)] rounded-md hover:opacity-80 transition-opacity cursor-pointer"
              >
                重試
              </button>
              <button
                onClick={onCancel}
                className="ml-3 px-4 py-1.5 text-[12px] text-[var(--muted)] border border-[var(--card-border)] rounded-md hover:border-[var(--border)] hover:text-[var(--fg)] transition-colors cursor-pointer"
              >
                取消
              </button>
            </div>
          )}
        </div>
      )}

      {step === 'review' && extractedData && (
        <div className="flex gap-6 items-start">
          {/* Image preview */}
          {previewUrl && (
            <div className="shrink-0 w-[280px]">
              <img
                src={croppedPreviewUrl ?? previewUrl}
                alt="名片預覽"
                className="w-full rounded-md border border-[var(--card-border)]"
              />
            </div>
          )}
          {/* Form */}
          <div className="flex-1 min-w-0">
            {saveError && (
              <p className="text-red-500 text-[12px] mb-3">{saveError}</p>
            )}
            <CardForm
              initialData={extractedData}
              onSave={handleSave}
              onCancel={onCancel}
              existingTags={existingTags}
            />
          </div>
        </div>
      )}
    </div>
  );
}
