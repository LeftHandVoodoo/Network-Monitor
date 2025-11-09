const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const NetworkMonitor = require('./networkMonitor');

let mainWindow;
let networkMonitor;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    },
    backgroundColor: '#1a1a2e',
    frame: true,
    titleBarStyle: 'default'
  });

  mainWindow.loadFile('src/index.html');

  // Initialize network monitor
  networkMonitor = new NetworkMonitor();
  networkMonitor.start();

  // Send network stats to renderer every 250ms
  setInterval(() => {
    const stats = networkMonitor.getStats();
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('network-stats', stats);
    }
  }, 250);

  mainWindow.on('closed', () => {
    mainWindow = null;
    if (networkMonitor) {
      networkMonitor.stop();
    }
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Handle IPC requests
ipcMain.handle('get-connection-history', () => {
  return networkMonitor ? networkMonitor.getConnectionHistory() : [];
});
