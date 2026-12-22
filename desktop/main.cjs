const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('node:path');
const { autoUpdater } = require('electron-updater');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 900,
    minHeight: 620,
    backgroundColor: '#06080d',
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url);
    return { action: 'deny' };
  });
  mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
}

function configureAutoUpdate() {
  if (!app.isPackaged) return;

  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('checking-for-update', () => mainWindow?.webContents.send('lyun:update-status', { status: 'checking' }));
  autoUpdater.on('update-available', (info) => mainWindow?.webContents.send('lyun:update-status', { status: 'available', version: info.version }));
  autoUpdater.on('update-not-available', () => mainWindow?.webContents.send('lyun:update-status', { status: 'current' }));
  autoUpdater.on('update-downloaded', (info) => mainWindow?.webContents.send('lyun:update-status', { status: 'downloaded', version: info.version }));
  autoUpdater.on('error', (error) => mainWindow?.webContents.send('lyun:update-status', { status: 'error', message: error.message }));
  autoUpdater.checkForUpdatesAndNotify().catch(() => {});
}

app.whenReady().then(() => {
  createWindow();
  configureAutoUpdate();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

ipcMain.handle('lyun:version', () => app.getVersion());
ipcMain.handle('lyun:check-updates', async () => {
  if (!app.isPackaged) return { status: 'development' };
  const result = await autoUpdater.checkForUpdates();
  return { status: result?.updateInfo?.version ? 'available' : 'current', version: result?.updateInfo?.version };
});
