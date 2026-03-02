import express from 'express';
import cors from 'cors';
import path from 'path';
import createOcrRouter from './routes/ocr.js';
import createCardsRouter from './routes/cards.js';
import createSettingsRouter from './routes/settings.js';

export interface ServerConfig {
  dataDir?: string;
  frontendDir?: string;
}

export function createApp(config: ServerConfig = {}) {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '10mb' }));

  const dataDir = config.dataDir || path.resolve('data');

  // Serve card images as static files: /data/cards/{id}/cropped.jpg
  app.use('/data', express.static(dataDir));

  app.use('/api', createOcrRouter(dataDir));
  app.use('/api', createCardsRouter(path.join(dataDir, 'cards')));
  app.use('/api', createSettingsRouter(dataDir));

  // In production / Electron, serve the React frontend
  if (config.frontendDir) {
    app.use(express.static(config.frontendDir));
    app.get('{*path}', (_req, res) => {
      res.sendFile(path.join(config.frontendDir!, 'index.html'));
    });
  }

  return app;
}
