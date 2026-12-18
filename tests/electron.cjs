// Run with Electron so the tests exercise the real DOM, preload bridge and IPC handlers.
const { app, BrowserWindow, ipcMain } = require("electron");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const root = path.resolve(__dirname, "..");
const [index, sandbox] = process.argv.slice(2);
const { cases } = require("./overlay.js");
const scenario = cases[Number(index)];
const { name } = scenario;
app.setPath("userData", sandbox);
const load = file => import(pathToFileURL(path.join(sandbox, file)).href);
app.disableHardwareAcceleration();

global.fetch = async url => {
    const { pathname } = new URL(url);
    if (pathname.includes("GetPlayerSummaries")) {
        return Response.json({ response: { players: [{ gameid: "42", communityvisibilitystate: 3 }] } });
    }
    if (pathname.includes("GetPlayerAchievements")) {
        return Response.json({ playerstats: { success: true, achievements: [
            { apiname: "SUMMIT", achieved: Number(Boolean(scenario.allUnlocked)) },
            { apiname: "RIVER", achieved: Number(Boolean(scenario.allUnlocked)) },
        ] } });
    }
    if (pathname.includes("GetSchemaForGame")) {
        return Response.json({ game: { availableGameStats: { achievements: [
            { name: "RIVER", displayName: "River crossing", description: "Cross the river." },
            { name: "SUMMIT", displayName: "Summit", description: "Reach the top." },
        ] } } });
    }
    throw new Error("Unexpected Steam endpoint: " + pathname);
};

async function run() {
    for (const file of ["controller/WindowController.js", "controller/CursorRelease.js",
        "model/model.ts", "model/Achievement.js", "model/SteamLogin.js", "model/SteamAchievements.js"]) {
        fs.mkdirSync(path.dirname(path.join(sandbox, file)), { recursive: true });
        fs.copyFileSync(path.join(root, file), path.join(sandbox, file));
    }
    // Skip the development API calls that steamapi.ts runs at import time.
    fs.writeFileSync(path.join(sandbox, "model/steamapi.ts"),
        'export const steamConfig = { key: "", userCode: "", gameCode: 0 };\n' +
        'export class SteamImporter {}\n');

    const { registerIpc } = await load("controller/WindowController.js");
    registerIpc();
    // No system-wide key registration or game focus changes during tests.
    let shortcut = "CommandOrControl+A";
    ipcMain.handle("get-shortcut", () => shortcut);
    ipcMain.handle("set-shortcut", (_, key) => {
        if (key) shortcut = key;
        return { shortcut };
    });

    const win = new BrowserWindow({
        show: false, width: 1280, height: 800,
        webPreferences: { preload: path.join(root, "preload.cjs"), backgroundThrottling: false },
    });
    const web = win.webContents;
    const suiteURL = pathToFileURL(path.join(__dirname, "overlay.js")).href;
    const call = (method, arg = null) => web.executeJavaScript(
        `import(${JSON.stringify(suiteURL)}).then(m => m.${method}(${JSON.stringify(arg)}))`
    );
    await win.loadFile(path.join(root, "index.html"));
    await call("waitForLogin");
    if (scenario.start !== "login") {
        await call("login");
        if (scenario.start !== "game") {
            web.send("edit-mode-changed", true);
            await call("checkEditor", true);
        }
    }
    await call("runCase", name);
    if (scenario.closeEditor) {
        web.send("edit-mode-changed", false);
        await call("checkEditor", false);
    }
    fs.writeFileSync(path.join(sandbox, "passed"), name);
}

app.whenReady().then(run).then(() => app.exit(0), error => {
    console.error(error.stack || error);
    app.exit(1);
});
