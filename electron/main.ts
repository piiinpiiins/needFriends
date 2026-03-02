import { app, BrowserWindow } from 'electron';
import path from 'path';
import fs from 'fs';
import type { Server } from 'http';
import dotenv from 'dotenv';
import { createApp } from '../server/index.js';

let mainWindow: BrowserWindow | null = null;
let server: Server | null = null;

async function bootstrap(): Promise<number> {
  const documentsPath = app.getPath('documents');
  const appDataDir = path.join(documentsPath, 'PeopleCard');
  const dataDir = path.join(appDataDir, 'data');
  const cardsDir = path.join(dataDir, 'cards');

  // Ensure data directories exist
  fs.mkdirSync(cardsDir, { recursive: true });

  // Load .env from userData (optional, API key can be set via UI)
  const envPath = path.join(appDataDir, '.env');
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
  }

  // Determine frontend path (relative to the compiled main.cjs)
  const frontendDir = path.join(__dirname, '../dist');

  // Start Express server
  const expressApp = createApp({ dataDir, frontendDir });

  return new Promise<number>((resolve) => {
    server = expressApp.listen(0, () => {
      const addr = server!.address();
      const port = typeof addr === 'object' && addr ? addr.port : 3001;
      console.log(`Express server running on port ${port}`);
      resolve(port);
    });
  });
}

function shutdownServer(): Promise<void> {
  return new Promise((resolve) => {
    if (server) {
      server.close(() => {
        console.log('Express server closed.');
        resolve();
      });
      // Force close after 3 seconds
      setTimeout(resolve, 3000);
    } else {
      resolve();
    }
  });
}

async function createWindow() {
  const port = await bootstrap();

  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    icon: path.join(__dirname, '../public/icon.icns'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  mainWindow.loadURL(`http://localhost:${port}`);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  app.quit();
});

app.on('before-quit', async (e) => {
  e.preventDefault();
  await shutdownServer();
  // Use exit() to force quit after cleanup
  process.exit(0);
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});
