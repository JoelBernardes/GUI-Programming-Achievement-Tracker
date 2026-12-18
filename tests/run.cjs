// Each test gets a new Electron process, model, login session and data directory.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const electron = require("electron");
const { cases } = require("./overlay.js");

for (const [index, { name }] of cases.entries()) {
    test(name, () => {
        // Keep the temporary copy under tests so Node can resolve project dependencies.
        const dir = fs.mkdtempSync(path.join(__dirname, ".overlay-"));
        try {
            const result = spawnSync(electron, [path.join(__dirname, "electron.cjs"), String(index), dir], {
                encoding: "utf8", timeout: 20000, windowsHide: true,
            });
            if (result.error) throw result.error;
            assert.equal(result.status, 0, result.stderr || result.stdout || "Electron exited unexpectedly");
            assert.ok(fs.existsSync(path.join(dir, "passed")), "Electron exited before the assertions finished");
        } finally {
            fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
        }
    });
}
