import { useState, useCallback } from 'react';
import { extractCardData, type OCRResult } from '../services/ocrService';

interface UseOCRReturn {
  extract: (imageBlob: Blob) => Promise<OCRResult>;
  isProcessing: boolean;
  error: string | null;
  reset: () => void;
}

export function useOCR(): UseOCRReturn {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const extract = useCallback(async (imageBlob: Blob): Promise<OCRResult> => {
    setIsProcessing(true);
    setError(null);
    try {
      return await extractCardData(imageBlob);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'OCR 辨識失敗';
      setError(message);
      throw err;
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const reset = useCallback(() => {
    setError(null);
    setIsProcessing(false);
  }, []);

  return { extract, isProcessing, error, reset };
}
