const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('lyunDesktop', {
  getVersion: () => ipcRenderer.invoke('lyun:version'),
  checkForUpdates: () => ipcRenderer.invoke('lyun:check-updates'),
  onUpdateStatus: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on('lyun:update-status', listener);
    return () => ipcRenderer.removeListener('lyun:update-status', listener);
  },
});
