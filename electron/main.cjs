const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

const isDev = !app.isPackaged && process.env.NODE_ENV !== 'production';

function getSavesDir() {
  const dir = path.join(app.getPath('userData'), 'saves');
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1180,
    minHeight: 720,
    title: 'An Elmwood Trail: Episode 4 — Shadows of Riverstone',
    backgroundColor: '#070b10',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  mainWindow.setMenuBarVisibility(false);

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  if (isDev && process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// IPC: Local Save System (%APPDATA%/An Elmwood Trail - Episode 4/saves/)
ipcMain.handle('game:save-slot', async (_event, slotId, payload) => {
  try {
    const safeId = String(slotId).replace(/[^a-zA-Z0-9_-]/g, '');
    const filePath = path.join(getSavesDir(), `${safeId}.json`);
    fs.writeFileSync(filePath, JSON.stringify(payload, null, 2), 'utf-8');
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle('game:load-slot', async (_event, slotId) => {
  try {
    const safeId = String(slotId).replace(/[^a-zA-Z0-9_-]/g, '');
    const filePath = path.join(getSavesDir(), `${safeId}.json`);
    if (!fs.existsSync(filePath)) return { ok: true, data: null };
    const raw = fs.readFileSync(filePath, 'utf-8');
    return { ok: true, data: JSON.parse(raw) };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle('game:list-slots', async () => {
  try {
    const dir = getSavesDir();
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
    const slots = {};
    for (const file of files) {
      const id = file.replace(/\.json$/, '');
      try {
        slots[id] = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf-8'));
      } catch {
        // skip corrupted slot
      }
    }
    return { ok: true, slots };
  } catch (err) {
    return { ok: false, slots: {} };
  }
});

ipcMain.handle('game:toggle-fullscreen', () => {
  if (!mainWindow) return false;
  const next = !mainWindow.isFullScreen();
  mainWindow.setFullScreen(next);
  return next;
});

ipcMain.handle('game:quit', () => {
  app.quit();
});
