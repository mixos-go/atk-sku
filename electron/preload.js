const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('lqDesktop', {
  printers: () => ipcRenderer.invoke('lq:printers'),
  printRaw: (name, buffer) => ipcRenderer.invoke('lq:raw', name, buffer),
  installUpdate: () => ipcRenderer.invoke('lq:install-update'),
  appInfo: () => ipcRenderer.invoke('lq:app-info'),
  onUpdate: (fn) => ipcRenderer.on('lq:update', (_event, info) => fn(info))
});
