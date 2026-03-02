export interface OCRResult {
  name: string;
  title: string;
  company: string;
  phone: string;
  email: string;
  website: string;
  address: string;
  otherInfo: string;
}

interface OCRResponse {
  success: boolean;
  data?: OCRResult;
  error?: string;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function extractCardData(imageBlob: Blob): Promise<OCRResult> {
  const base64 = await blobToBase64(imageBlob);
  const base64Data = base64.split(',')[1];

  const response = await fetch('/api/ocr', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      imageBase64: base64Data,
      mediaType: imageBlob.type || 'image/jpeg',
    }),
  });

  if (!response.ok) {
    throw new Error(`OCR 請求失敗: ${response.status}`);
  }

  const result: OCRResponse = await response.json();

  if (!result.success || !result.data) {
    throw new Error(result.error || 'OCR 辨識失敗');
  }

  return result.data;
}
