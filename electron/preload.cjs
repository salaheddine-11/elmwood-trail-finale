const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('elmwoodDesktop', {
  isDesktop: true,
  saveSlot: (slotId, payload) => ipcRenderer.invoke('game:save-slot', slotId, payload),
  loadSlot: (slotId) => ipcRenderer.invoke('game:load-slot', slotId),
  listSlots: () => ipcRenderer.invoke('game:list-slots'),
  toggleFullscreen: () => ipcRenderer.invoke('game:toggle-fullscreen'),
  quit: () => ipcRenderer.invoke('game:quit'),
});
