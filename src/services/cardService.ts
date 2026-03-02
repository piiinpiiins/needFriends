export interface CardMeta {
  id: string;
  name: string;
  title: string;
  company: string;
  phone: string;
  email: string;
  website: string;
  address: string;
  otherInfo: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

function blobToBase64Data(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      // Strip the "data:...;base64," prefix
      resolve(result.split(',')[1]);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function fetchCards(): Promise<CardMeta[]> {
  const res = await fetch('/api/cards');
  const json = await res.json();
  if (!json.success) throw new Error(json.error || '取得名片失敗');
  return json.data;
}

export async function createCard(
  data: {
    name: string;
    title: string;
    company: string;
    phone: string;
    email: string;
    website: string;
    address: string;
    otherInfo: string;
    tags: string[];
  },
  originalImage: Blob,
  croppedImage: Blob,
): Promise<CardMeta> {
  const [originalBase64, croppedBase64] = await Promise.all([
    blobToBase64Data(originalImage),
    blobToBase64Data(croppedImage),
  ]);

  const res = await fetch('/api/cards', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...data,
      originalImage: originalBase64,
      croppedImage: croppedBase64,
    }),
  });

  const json = await res.json();
  if (!json.success) throw new Error(json.error || '儲存名片失敗');
  return json.data;
}

export async function updateCard(
  id: string,
  data: Partial<Omit<CardMeta, 'id' | 'createdAt' | 'updatedAt'>>,
): Promise<CardMeta> {
  const res = await fetch(`/api/cards/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.error || '更新名片失敗');
  return json.data;
}

export async function deleteCard(id: string): Promise<void> {
  const res = await fetch(`/api/cards/${id}`, { method: 'DELETE' });
  const json = await res.json();
  if (!json.success) throw new Error(json.error || '刪除名片失敗');
}

export function getCardImageUrl(id: string, type: 'cropped' | 'original' = 'cropped'): string {
  return `/data/cards/${id}/${type}.jpg`;
}
