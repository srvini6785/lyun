const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('lyunDesktop', {
  getVersion: () => ipcRenderer.invoke('lyun:version'),
  getLicenseState: () => ipcRenderer.invoke('lyun:license-state'),
  activateLicense: (licenseText) => ipcRenderer.invoke('lyun:activate-license', licenseText),
  checkForUpdates: () => ipcRenderer.invoke('lyun:check-updates'),
  onUpdateStatus: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on('lyun:update-status', listener);
    return () => ipcRenderer.removeListener('lyun:update-status', listener);
  },
});
