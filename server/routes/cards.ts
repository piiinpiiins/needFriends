import { Router } from 'express';
import fs from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';

interface CardMeta {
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

/** Strip all non-digit characters from a phone string */
function phoneToId(phone: string): string {
  return phone.replace(/\D/g, '');
}

/** Generate a unique folder id from the phone number. Falls back to UUID. */
async function generateId(cardsDir: string, phone: string): Promise<string> {
  const base = phoneToId(phone);
  if (!base) return randomUUID();

  let candidate = base;
  let suffix = 2;
  while (true) {
    const dir = path.join(cardsDir, candidate);
    try {
      await fs.access(dir);
      candidate = `${base}_${suffix}`;
      suffix++;
    } catch {
      return candidate;
    }
  }
}

async function ensureDir(dir: string) {
  await fs.mkdir(dir, { recursive: true });
}

export default function createCardsRouter(cardsDir: string) {
  const router = Router();

  // GET /api/cards — list all cards
  router.get('/cards', async (_req, res) => {
    try {
      await ensureDir(cardsDir);
      const entries = await fs.readdir(cardsDir, { withFileTypes: true });
      const cards: CardMeta[] = [];

      for (const entry of entries) {
        if (!entry.isDirectory()) continue;
        try {
          const metaPath = path.join(cardsDir, entry.name, 'meta.json');
          const raw = await fs.readFile(metaPath, 'utf-8');
          cards.push(JSON.parse(raw));
        } catch {
          // skip corrupted or incomplete card directories
        }
      }

      cards.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      res.json({ success: true, data: cards });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to list cards';
      res.status(500).json({ success: false, error: message });
    }
  });

  // POST /api/cards — create a new card
  router.post('/cards', async (req, res) => {
    try {
      const { name, title, company, phone, email, website, address, otherInfo, tags, originalImage, croppedImage } = req.body;

      const id = await generateId(cardsDir, phone || '');
      const cardDir = path.join(cardsDir, id);
      await ensureDir(cardDir);

      if (originalImage) {
        const buf = Buffer.from(originalImage, 'base64');
        await fs.writeFile(path.join(cardDir, 'original.jpg'), buf);
      }
      if (croppedImage) {
        const buf = Buffer.from(croppedImage, 'base64');
        await fs.writeFile(path.join(cardDir, 'cropped.jpg'), buf);
      }

      const now = new Date().toISOString();
      const meta: CardMeta = {
        id,
        name: name || '',
        title: title || '',
        company: company || '',
        phone: phone || '',
        email: email || '',
        website: website || '',
        address: address || '',
        otherInfo: otherInfo || '',
        tags: tags || [],
        createdAt: now,
        updatedAt: now,
      };

      await fs.writeFile(path.join(cardDir, 'meta.json'), JSON.stringify(meta, null, 2));
      res.json({ success: true, data: meta });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to save card';
      res.status(500).json({ success: false, error: message });
    }
  });

  // PUT /api/cards/:id — update a card
  router.put('/cards/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const cardDir = path.join(cardsDir, id);
      const metaPath = path.join(cardDir, 'meta.json');

      const raw = await fs.readFile(metaPath, 'utf-8');
      const existing: CardMeta = JSON.parse(raw);

      const updated: CardMeta = {
        ...existing,
        ...req.body,
        id,
        createdAt: existing.createdAt,
        updatedAt: new Date().toISOString(),
      };

      await fs.writeFile(metaPath, JSON.stringify(updated, null, 2));
      res.json({ success: true, data: updated });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to update card';
      res.status(500).json({ success: false, error: message });
    }
  });

  // DELETE /api/cards/:id — delete a card
  router.delete('/cards/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const cardDir = path.join(cardsDir, id);
      await fs.rm(cardDir, { recursive: true, force: true });
      res.json({ success: true });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to delete card';
      res.status(500).json({ success: false, error: message });
    }
  });

  return router;
}
