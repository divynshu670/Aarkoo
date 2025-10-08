// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electron', {
    ipcRenderer: {
        send: (...args) => ipcRenderer.send(...args),
        on: (channel, listener) => ipcRenderer.on(channel, listener),
        invoke: (channel, ...args) => ipcRenderer.invoke(channel, ...args),
        removeAllListeners: channel => ipcRenderer.removeAllListeners(channel),
    },
});

// Lightweight cheddar shim used by main process when it does mainWindow.webContents.executeJavaScript('cheddar.getContentProtection()')
contextBridge.exposeInMainWorld('cheddar', {
    getContentProtection: () => {
        // stored in localStorage; but preload doesn't have localStorage synchronously.
        // Provide a best-effort default (main process calls this during 'update-content-protection').
        // We rely on the renderer to actually call ipcMain handler when toggling content protection.
        return process.env.DEFAULT_CONTENT_PROTECTION === 'true';
    },
    // Minimal stubs — real implementations should exist in renderer code
    initializeGemini: async (profile, language) => {
        return { success: true };
    },
    startCapture: async (interval, quality) => {
        return { success: true };
    },
    stopCapture: async () => ({ success: true }),
    sendTextMessage: async text => {
        // forward to main if needed
        try {
            const result = await ipcRenderer.invoke('send-text-message', text);
            return result || { success: true };
        } catch (e) {
            return { success: false, error: e.message };
        }
    },
    getAllConversationSessions: async () => {
        try {
            return await ipcRenderer.invoke('get-all-conversation-sessions');
        } catch (e) {
            return [];
        }
    },
});
