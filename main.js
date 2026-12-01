import SteamAPI from "steamapi";

const { app, BrowserWindow } = require("electron");
//
// const steam = new SteamAPI()

function createWindow () {
    const win = new BrowserWindow({ width: 800, height: 600 });
    win.loadURL('index.html');
}

app.whenReady().then((createWindow));
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});