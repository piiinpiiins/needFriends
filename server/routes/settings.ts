import { Router } from 'express';
import fs from 'fs';
import path from 'path';

export default function createSettingsRouter(dataDir: string) {
  const router = Router();
  const settingsPath = path.join(dataDir, '..', 'settings.json');

  function readSettings(): Record<string, string> {
    try {
      if (fs.existsSync(settingsPath)) {
        return JSON.parse(fs.readFileSync(settingsPath, 'utf-8'));
      }
    } catch { /* ignore */ }
    return {};
  }

  function writeSettings(settings: Record<string, string>) {
    fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
  }

  // GET /api/settings — return settings (API key masked)
  router.get('/settings', (_req, res) => {
    const settings = readSettings();
    const apiKey = settings.openaiApiKey || '';
    res.json({
      openaiApiKey: apiKey ? `${apiKey.slice(0, 7)}...${apiKey.slice(-4)}` : '',
      hasApiKey: !!apiKey,
    });
  });

  // PUT /api/settings — save API key
  router.put('/settings', (req, res) => {
    const { openaiApiKey } = req.body;
    if (typeof openaiApiKey !== 'string') {
      res.status(400).json({ success: false, error: 'Invalid API key' });
      return;
    }
    const settings = readSettings();
    settings.openaiApiKey = openaiApiKey.trim();
    writeSettings(settings);
    res.json({ success: true });
  });

  return router;
}

// Helper: read the raw API key (used by OCR route)
export function getApiKeyFromSettings(dataDir: string): string {
  const settingsPath = path.join(dataDir, '..', 'settings.json');
  try {
    if (fs.existsSync(settingsPath)) {
      const settings = JSON.parse(fs.readFileSync(settingsPath, 'utf-8'));
      return settings.openaiApiKey || '';
    }
  } catch { /* ignore */ }
  return '';
}
