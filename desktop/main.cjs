const { app, BrowserWindow, ipcMain, shell, safeStorage } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { autoUpdater } = require('electron-updater');

const PRODUCT_ID = 'LYUN';
const LICENSE_PREFIX = 'LYUN-LICENSE-V1';
const MAX_LICENSE_LENGTH = 16384;
const PUBLIC_KEY_PATH = path.join(__dirname, 'license-public-key.pem');
const PUBLIC_KEY = fs.readFileSync(PUBLIC_KEY_PATH, 'utf8');
let mainWindow;

function readMachineGuid() {
  if (process.platform !== 'win32') return `${os.platform()}|${os.hostname()}|${os.arch()}`;
  try {
    const output = execFileSync('reg.exe', ['query', 'HKLM\\SOFTWARE\\Microsoft\\Cryptography', '/v', 'MachineGuid'], { encoding: 'utf8', windowsHide: true, timeout: 3000 });
    const match = output.match(/MachineGuid\s+REG_SZ\s+(.+)/i);
    if (match?.[1]) return match[1].trim();
  } catch {}
  return `${os.platform()}|${os.hostname()}|${os.arch()}`;
}

function getMachineId() {
  return crypto.createHash('sha256').update(`LYUN-MACHINE-V1|${readMachineGuid()}|${os.hostname()}|${os.arch()}`, 'utf8').digest('hex');
}

function storagePath(name) {
  return path.join(app.getPath('userData'), name);
}

function encryptedWrite(name, value) {
  if (!safeStorage.isEncryptionAvailable()) throw new Error('secure_storage_unavailable');
  const encrypted = safeStorage.encryptString(value).toString('base64');
  fs.mkdirSync(app.getPath('userData'), { recursive: true });
  fs.writeFileSync(storagePath(name), JSON.stringify({ version: 1, ciphertext: encrypted }), { encoding: 'utf8', mode: 0o600 });
}

function encryptedRead(name) {
  if (!safeStorage.isEncryptionAvailable()) return null;
  try {
    const record = JSON.parse(fs.readFileSync(storagePath(name), 'utf8'));
    if (!record?.ciphertext) return null;
    return safeStorage.decryptString(Buffer.from(record.ciphertext, 'base64'));
  } catch {
    return null;
  }
}

function removeStoredLicense() {
  try { fs.rmSync(storagePath('license.dat'), { force: true }); } catch {}
}

function decodeBase64Url(value) {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) throw new Error('invalid_encoding');
  return Buffer.from(value.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - value.length % 4) % 4), 'base64');
}

function validatePayload(payload, machineId) {
  if (!payload || payload.product !== PRODUCT_ID) return 'wrong_product';
  if (payload.machineId !== machineId) return 'wrong_machine';
  if (typeof payload.licenseId !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._-]{2,127}$/.test(payload.licenseId)) return 'invalid_payload';
  if (typeof payload.clientName !== 'string' || payload.clientName.length < 1 || payload.clientName.length > 160) return 'invalid_payload';
  if (payload.productVersion !== app.getVersion()) return 'wrong_version';
  if (typeof payload.issuedAt !== 'string' || Number.isNaN(Date.parse(payload.issuedAt))) return 'invalid_payload';
  const issuedAt = Date.parse(payload.issuedAt);
  if (issuedAt > Date.now() + 5 * 60 * 1000) return 'clock_future';
  if (payload.expiresAt !== null && payload.expiresAt !== undefined) {
    if (typeof payload.expiresAt !== 'string' || Number.isNaN(Date.parse(payload.expiresAt))) return 'invalid_payload';
    if (Date.now() > Date.parse(payload.expiresAt)) return 'expired';
  }
  return null;
}

function verifyLicenseText(licenseText, { persistClock = false } = {}) {
  if (typeof licenseText !== 'string' || licenseText.length > MAX_LICENSE_LENGTH) return { ok: false, status: 'invalid_format' };
  const normalized = licenseText.trim();
  const parts = normalized.split('.');
  if (parts.length !== 3 || parts[0] !== LICENSE_PREFIX || !parts[1] || !parts[2]) return { ok: false, status: 'invalid_format' };
  try {
    const payloadBytes = decodeBase64Url(parts[1]);
    const signature = decodeBase64Url(parts[2]);
    if (payloadBytes.length < 2 || payloadBytes.length > 8192 || signature.length !== 64) return { ok: false, status: 'invalid_format' };
    if (!crypto.verify(null, payloadBytes, PUBLIC_KEY, signature)) return { ok: false, status: 'invalid_signature' };
    const payload = JSON.parse(payloadBytes.toString('utf8'));
    const status = validatePayload(payload, getMachineId());
    if (status) return { ok: false, status };
    const clockText = encryptedRead('clock.dat');
    if (clockText) {
      try {
        const clock = JSON.parse(clockText);
        if (Number.isFinite(clock.lastSeen) && Date.now() + 5 * 60 * 1000 < clock.lastSeen) return { ok: false, status: 'clock_rollback' };
      } catch {}
    }
    if (persistClock) encryptedWrite('clock.dat', JSON.stringify({ lastSeen: Date.now() }));
    return { ok: true, status: 'active', clientName: payload.clientName, licenseId: payload.licenseId, expiresAt: payload.expiresAt ?? null };
  } catch {
    return { ok: false, status: 'invalid_format' };
  }
}

function getLicenseState() {
  const machineId = getMachineId();
  const licenseText = encryptedRead('license.dat');
  if (!licenseText) return { ok: false, status: 'missing', machineId };
  const result = verifyLicenseText(licenseText, { persistClock: true });
  return { ...result, machineId };
}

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
  autoUpdater.on('error', () => mainWindow?.webContents.send('lyun:update-status', { status: 'error' }));
  autoUpdater.checkForUpdatesAndNotify().catch(() => {});
}

app.whenReady().then(() => {
  createWindow();
  configureAutoUpdate();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

ipcMain.handle('lyun:version', () => app.getVersion());
ipcMain.handle('lyun:license-state', () => getLicenseState());
ipcMain.handle('lyun:activate-license', (_event, licenseText) => {
  const result = verifyLicenseText(licenseText, { persistClock: false });
  if (!result.ok) return { ...result, machineId: getMachineId() };
  try {
    encryptedWrite('license.dat', licenseText.trim());
    encryptedWrite('clock.dat', JSON.stringify({ lastSeen: Date.now() }));
    return getLicenseState();
  } catch {
    return { ok: false, status: 'secure_storage_unavailable', machineId: getMachineId() };
  }
});
ipcMain.handle('lyun:check-updates', async () => {
  const license = getLicenseState();
  if (!license.ok) return { status: 'license_required' };
  if (!app.isPackaged) return { status: 'development' };
  const result = await autoUpdater.checkForUpdates();
  return { status: result?.updateInfo?.version ? 'available' : 'current', version: result?.updateInfo?.version };
});
