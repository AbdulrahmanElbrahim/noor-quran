const { app, BrowserWindow, shell, session } = require('electron');
const path = require('path');
const fs = require('fs');

const LIVE_URL = process.env.NOOR_URL || 'https://abdulrahmanelbrahim.github.io/noor-quran/';
const LOCAL_INDEX = path.join(__dirname, 'app', 'index.html');
let win = null;

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 900,
    minHeight: 640,
    backgroundColor: '#06110e',
    title: 'نور الإسلام',
    autoHideMenuBar: true,
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      preload: path.join(__dirname, 'preload.cjs')
    }
  });
  win.setMenuBarVisibility(false);

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  win.webContents.on('did-fail-load', (event, code, description, url, isMainFrame) => {
    if (!isMainFrame || !url || url.indexOf(LIVE_URL) !== 0) return;
    if (fs.existsSync(LOCAL_INDEX)) {
      win.loadFile(LOCAL_INDEX, { hash: 'home' });
    }
  });

  win.loadURL(LIVE_URL);
}

app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
    callback(permission === 'notifications');
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
