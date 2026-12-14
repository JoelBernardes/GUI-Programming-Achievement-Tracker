// Run with: npm test  (needs --experimental-strip-types on Node 22 to load model.ts)
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { DEFAULT_OPACITY, MAX_OPACITY, MIN_OPACITY, Model } from "../model/model.ts";
import {
    addCustomAchievement,
    deleteStoredAchievement,
    loadUserData,
    mergeSteamAndCustomAchievements,
} from "../model/UserDataStore.js";

function makeTempDir() {
    return fs.mkdtempSync(path.join(os.tmpdir(), "achievement-tracker-model-test-"));
}

test("Model falls back to the default opacity when no userdata.json exists", () => {
    const dir = makeTempDir();
    try {
        assert.equal(new Model(path.join(dir, "userdata.json")).uOpacity, DEFAULT_OPACITY);
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});

test("Model saves and reloads the opacity slider value", () => {
    const dir = makeTempDir();
    const file = path.join(dir, "userdata.json");
    try {
        new Model(file).setOpacity(0.45);
        assert.equal(new Model(file).uOpacity, 0.45);
        assert.equal(JSON.parse(fs.readFileSync(file, "utf8")).opacity, 0.45);
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});

test("Model clamps out-of-range and unusable opacity values", () => {
    const dir = makeTempDir();
    const file = path.join(dir, "userdata.json");
    try {
        const model = new Model(file);

        model.setOpacity(5);
        assert.equal(model.uOpacity, MAX_OPACITY);
        model.setOpacity(0);
        assert.equal(model.uOpacity, MIN_OPACITY);
        model.setOpacity("not a number");
        assert.equal(model.uOpacity, DEFAULT_OPACITY);

        fs.writeFileSync(file, JSON.stringify({ opacity: "junk" }));
        assert.equal(new Model(file).uOpacity, DEFAULT_OPACITY);

        fs.writeFileSync(file, "{not json");
        assert.equal(new Model(file).uOpacity, DEFAULT_OPACITY);
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});

test("Saving opacity leaves the achievements UserDataStore owns intact", () => {
    const dir = makeTempDir();
    const file = path.join(dir, "userdata.json");
    try {
        const custom = addCustomAchievement(dir, { title: "Keep Me", description: "Still here" });
        mergeSteamAndCustomAchievements(dir, [
            { id: "ACH_A", name: "Alpha", description: "Desc A", currentProgress: 0, requiredProgress: null, isComplete: false },
        ]);
        deleteStoredAchievement(dir, { id: "ACH_A", isCustom: false });

        new Model(file).setOpacity(0.3);

        const stored = loadUserData(dir);
        assert.equal(stored.achievements.length, 1);
        assert.equal(stored.achievements[0].id, custom.id);
        assert.deepEqual(stored.deletedIds, ["ACH_A"]);
        assert.equal(JSON.parse(fs.readFileSync(file, "utf8")).opacity, 0.3);
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});

test("Achievement writes leave the opacity the model owns intact", () => {
    const dir = makeTempDir();
    const file = path.join(dir, "userdata.json");
    try {
        new Model(file).setOpacity(0.3);

        const custom = addCustomAchievement(dir, { title: "Added After", description: "New" });
        mergeSteamAndCustomAchievements(dir, [
            { id: "ACH_B", name: "Beta", description: "Desc B", currentProgress: 0, requiredProgress: null, isComplete: false },
        ]);
        deleteStoredAchievement(dir, { id: "ACH_B", isCustom: false });

        assert.equal(new Model(file).uOpacity, 0.3);
        assert.equal(loadUserData(dir).achievements[0].id, custom.id);
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});
