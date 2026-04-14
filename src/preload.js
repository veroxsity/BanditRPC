const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('rpc', {
  connect:      (clientId) => ipcRenderer.invoke('connect', clientId),
  disconnect:   ()         => ipcRenderer.invoke('disconnect'),
  setActivity:  (data)     => ipcRenderer.invoke('set-activity', data),
  getStatus:    ()         => ipcRenderer.invoke('get-status'),
  onStatus:     (cb)       => ipcRenderer.on('rpc-status', (_e, d) => cb(d)),
  loadConfig:   ()         => ipcRenderer.invoke('load-config'),
  saveConfig:   (data)     => ipcRenderer.invoke('save-config', data),
  setStartup:   (enable)   => ipcRenderer.invoke('set-startup', enable),
  getStartup:   ()         => ipcRenderer.invoke('get-startup'),
  minimize:     ()         => ipcRenderer.send('minimize-window'),
  quit:         ()         => ipcRenderer.send('quit-app'),
});
