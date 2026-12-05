const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('noorDesktop', {
  platform: process.platform,
  electron: process.versions.electron
});
