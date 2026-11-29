// Ponte mínima entre o site e o app: "salvar cópia", "abrir pasta", "ver/trocar a pasta" e "borrar prints de uma pasta escolhida". Nada mais do PC fica exposto ao site.
const { contextBridge, ipcRenderer } = require('electron');

const ALLOWED = ['https://scriptgenn.lovable.app', 'http://localhost:8080'];
if (ALLOWED.includes(window.location.origin)) {
  contextBridge.exposeInMainWorld('scriptgenDesktop', {
    isDesktop: true,
    saveMedia: req => ipcRenderer.invoke('media:save', req),
    openFolder: kind => ipcRenderer.invoke('media:open-folder', kind),
    getFolder: () => ipcRenderer.invoke('media:get-folder'),
    openLocal: (kind, id, reveal) => ipcRenderer.invoke('media:open-local', { kind, id, reveal: !!reveal }),
    hasLocal: (kind, id) => ipcRenderer.invoke('media:has-local', { kind, id }),
    chooseFolder: () => ipcRenderer.invoke('media:choose-folder'),
    getSettings: () => ipcRenderer.invoke('app:settings'),
    resetFolder: () => ipcRenderer.invoke('app:reset-folder'),
    setNotify: on => ipcRenderer.invoke('app:set-notify', !!on),
    testNotification: () => ipcRenderer.invoke('app:test-notification'),
    checkUpdate: () => ipcRenderer.invoke('app:check-update'),
    // Borrar prints em pasta (só a pasta escolhida na janela do Windows).
    printsChooseFolder: () => ipcRenderer.invoke('prints:choose-folder'),
    printsRead: (folder, name) => ipcRenderer.invoke('prints:read', folder, name),
    printsWrite: (folder, name, png) => ipcRenderer.invoke('prints:write', folder, name, png),
    printsOpenOutput: folder => ipcRenderer.invoke('prints:open-output', folder),
  });
}
