const { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
const fs   = require('fs');
const { Client } = require('@xhayper/discord-rpc');

// ── Persistence ───────────────────────────────────────────────────────────────

function getConfigPath() {
  return path.join(app.getPath('userData'), 'config.json');
}

function loadConfig() {
  try { return JSON.parse(fs.readFileSync(getConfigPath(), 'utf8')); }
  catch { return {}; }
}

function saveConfig(data) {
  try { fs.writeFileSync(getConfigPath(), JSON.stringify(data, null, 2)); }
  catch (e) { console.error('Failed to save config:', e); }
}

function applyStartup(enable) {
  app.setLoginItemSettings({
    openAtLogin: enable,
    openAsHidden: true,
    path: `"${process.execPath}"`,
  });
}

let mainWindow;
let tray;
let rpcClient = null;
let rpcConnected = false;
let startTimestamp = null;

// ── Window ──────────────────────────────────────────────────────────────────

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 520,
    height: 700,
    resizable: false,
    frame: false,
    backgroundColor: '#0f0f13',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    icon: path.join(__dirname, '..', 'assets', 'icon.png'),
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));

  mainWindow.on('close', (e) => {
    e.preventDefault();
    mainWindow.hide();
  });
}

// ── Tray ─────────────────────────────────────────────────────────────────────

function createTray() {
  const icon = nativeImage.createFromPath(path.join(__dirname, '..', 'assets', 'tray.png'));
  tray = new Tray(icon.isEmpty() ? nativeImage.createEmpty() : icon);
  tray.setToolTip('BanditRPC');
  updateTrayMenu();
  tray.on('click', () => mainWindow.show());
}

function updateTrayMenu() {
  const menu = Menu.buildFromTemplate([
    {
      label: rpcConnected ? '🟢 RPC Active' : '🔴 RPC Inactive',
      enabled: false,
    },
    { type: 'separator' },
    { label: 'Open BanditRPC', click: () => mainWindow.show() },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        disconnectRPC();
        app.exit(0);
      },
    },
  ]);
  tray.setContextMenu(menu);
}

// ── RPC ───────────────────────────────────────────────────────────────────────

async function connectRPC(clientId) {
  if (rpcClient) await disconnectRPC();

  rpcClient = new Client({ clientId });

  rpcClient.on('ready', () => {
    rpcConnected = true;
    startTimestamp = new Date();
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('rpc-status', { connected: true });
    }
    updateTrayMenu();
  });

  rpcClient.on('disconnected', () => {
    rpcConnected = false;
    rpcClient = null;
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('rpc-status', { connected: false });
    }
    updateTrayMenu();
  });

  try {
    await rpcClient.login();
    return { ok: true };
  } catch (err) {
    rpcClient = null;
    return { ok: false, error: err.message };
  }
}

async function disconnectRPC() {
  if (rpcClient) {
    try { await rpcClient.destroy(); } catch {}
    rpcClient = null;
  }
  rpcConnected = false;
  updateTrayMenu();
}

async function setActivity(data) {
  if (!rpcClient || !rpcConnected) return { ok: false, error: 'Not connected' };
  try {
    const activity = {};
    if (data.details)       activity.details       = data.details;
    if (data.state)         activity.state          = data.state;
    if (data.largeImageKey) activity.largeImageKey  = data.largeImageKey;
    if (data.largeText)     activity.largeImageText = data.largeText;
    if (data.smallImageKey) activity.smallImageKey  = data.smallImageKey;
    if (data.smallText)     activity.smallImageText = data.smallText;
    if (data.button1Label && data.button1Url) {
      activity.buttons = [{ label: data.button1Label, url: data.button1Url }];
      if (data.button2Label && data.button2Url) {
        activity.buttons.push({ label: data.button2Label, url: data.button2Url });
      }
    }
    if (data.showElapsed) activity.startTimestamp = startTimestamp;

    await rpcClient.user?.setActivity(activity);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

// ── IPC handlers ─────────────────────────────────────────────────────────────

ipcMain.handle('connect',      (_e, clientId) => connectRPC(clientId));
ipcMain.handle('disconnect',   ()             => disconnectRPC());
ipcMain.handle('set-activity', (_e, data)     => setActivity(data));
ipcMain.handle('get-status',   ()             => ({ connected: rpcConnected }));
ipcMain.handle('load-config',  ()             => loadConfig());
ipcMain.handle('save-config',  (_e, data)     => { saveConfig(data); return { ok: true }; });
ipcMain.handle('set-startup',  (_e, enable)   => { applyStartup(enable); return { ok: true }; });
ipcMain.handle('get-startup',  ()             => ({ enabled: app.getLoginItemSettings().openAtLogin }));
ipcMain.on('minimize-window',  ()             => mainWindow.hide());
ipcMain.on('quit-app', async () => { await disconnectRPC(); app.exit(0); });

// ── App lifecycle ─────────────────────────────────────────────────────────────

app.whenReady().then(() => {
  createWindow();
  createTray();
});

app.on('window-all-closed', (e) => e.preventDefault());
