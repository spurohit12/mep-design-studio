const { app, BrowserWindow, dialog, ipcMain } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('path');
let mainWindow = null;
// Disable hardware acceleration issues on some machines
app.disableHardwareAcceleration();
function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1600,
        height: 1000,
        minWidth: 1024,
        minHeight: 700,
        title: 'MEP Design Studio',
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            webSecurity: true
        },
        show: false
    });
    mainWindow.loadFile('index.html');
    // Show window when ready to avoid white flash
    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
        mainWindow.maximize();
    });
    mainWindow.on('closed', () => {
        mainWindow = null;
    });
    // Remove default menu bar (optional — keep it for dev tools access)
    // mainWindow.removeMenu();
}
// ── Auto-Updater ──────────────────────────────────────────────
autoUpdater.autoDownload = false;
autoUpdater.autoInstallOnAppQuit = true;
autoUpdater.on('update-available', (info) => {
    dialog.showMessageBox(mainWindow, {
        type: 'info',
        title: 'Update Available',
        message: `MEP Design Studio v${info.version} is available.`,
        detail: 'Would you like to download and install it now? The update will be applied when you restart the app.',
        buttons: ['Download Update', 'Later'],
        defaultId: 0
    }).then((result) => {
        if (result.response === 0) {
            autoUpdater.downloadUpdate();
        }
    });
});
autoUpdater.on('update-downloaded', (info) => {
    dialog.showMessageBox(mainWindow, {
        type: 'info',
        title: 'Update Ready',
        message: `MEP Design Studio v${info.version} has been downloaded.`,
        detail: 'The update will be installed when you quit the app. Restart now?',
        buttons: ['Restart Now', 'Later'],
        defaultId: 0
    }).then((result) => {
        if (result.response === 0) {
            autoUpdater.quitAndInstall();
        }
    });
});
autoUpdater.on('error', (err) => {
    // Silently ignore update errors (offline, no releases yet, etc.)
    console.log('Auto-update error:', err.message);
});
// ── App Lifecycle ─────────────────────────────────────────────
app.whenReady().then(() => {
    createWindow();
    // Check for updates after a short delay (don't block startup)
    setTimeout(() => {
        autoUpdater.checkForUpdates().catch(() => { });
    }, 3000);
});
app.on('window-all-closed', () => {
    app.quit();
});
app.on('activate', () => {
    if (mainWindow === null) {
        createWindow();
    }
});
//# sourceMappingURL=electron-main.js.map