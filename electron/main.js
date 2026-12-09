/* Aplikasi desktop (Electron): memuat index.html, mendaftar printer dari Windows, dan mengirim TSPL langsung ke printer
   (RAW) tanpa dialog cetak dan tanpa agen terpisah. */
const { app, BrowserWindow, ipcMain, Menu, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { execFile } = require('child_process');
const { autoUpdater } = require('electron-updater');

let win = null;
if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

function updateStatus(status, info) {
  if (win && !win.isDestroyed()) win.webContents.send('lq:update', { status, version: info && info.version });
}

function setupAutoUpdate() {
  if (!app.isPackaged || process.platform !== 'win32') return;
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('checking-for-update', () => updateStatus('checking'));
  autoUpdater.on('update-available', (info) => updateStatus('available', info));
  autoUpdater.on('update-downloaded', (info) => updateStatus('downloaded', info));
  autoUpdater.on('update-not-available', () => updateStatus('current'));
  autoUpdater.on('error', (err) => updateStatus('error', { version: err.message }));
  setTimeout(() => autoUpdater.checkForUpdates().catch(() => {}), 2500);
}

function createWindow() {
  Menu.setApplicationMenu(null);
  win = new BrowserWindow({
    width: 1280, height: 820, minWidth: 1000, minHeight: 640,
    title: 'ATK-sku (QR)', backgroundColor: '#131110', autoHideMenuBar: true,
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.loadFile(path.join(__dirname, '..', 'src', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) e.preventDefault(); });
  win.on('closed', () => { win = null; });
}

async function printerNames() {
  const list = await win.webContents.getPrintersAsync();
  return list.map((p) => p.name);
}
ipcMain.handle('lq:printers', () => printerNames());
ipcMain.handle('lq:install-update', () => { autoUpdater.quitAndInstall(false, true); return true; });
ipcMain.handle('lq:app-info', () => ({ version: app.getVersion(), author: 'Mixosgo' }));

/* Kirim byte mentah ke antrean printer. Windows: winspool lewat PowerShell (raw-print.ps1). Linux/macOS: lp -o raw. */
ipcMain.handle('lq:raw', async (_e, name, data) => {
  const names = await printerNames();
  if (!names.includes(name)) return { ok: false, msg: 'Printer "' + name + '" tidak ditemukan' };
  const tmp = path.join(os.tmpdir(), 'lq-' + Date.now() + '.prn');
  fs.writeFileSync(tmp, Buffer.from(data));
  const done = (resolve) => (err, stdout, stderr) => {
    fs.unlink(tmp, () => {});
    if (err) return resolve({ ok: false, msg: ((stdout || '') + (stderr || '') || err.message).toString().trim().slice(0, 200) });
    resolve({ ok: true, msg: 'Terkirim' });
  };
  return new Promise((resolve) => {
    if (process.platform === 'win32') {
      const ps1 = path.join(os.tmpdir(), 'lq-raw-print.ps1');
      fs.writeFileSync(ps1, fs.readFileSync(path.join(__dirname, 'raw-print.ps1')));
      execFile('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ps1, '-Printer', name, '-Path', tmp], { windowsHide: true, timeout: 30000 }, done(resolve));
    } else {
      execFile('lp', ['-d', name, '-o', 'raw', tmp], { timeout: 30000 }, done(resolve));
    }
  });
});

app.whenReady().then(() => { createWindow(); setupAutoUpdate(); });
app.on('window-all-closed', () => app.quit());
