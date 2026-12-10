import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { Achievement } from "../model/Achievement.js";
import {
    addCustomAchievement,
    completeCustomAchievement,
    deleteStoredAchievement,
    loadUserData,
    mergeSteamAndCustomAchievements,
    updateCustomAchievement,
} from "../model/UserDataStore.js";

function makeTempDir() {
    return fs.mkdtempSync(path.join(os.tmpdir(), "achievement-tracker-test-"));
}

test("Achievement tracks and serializes isCustom flag", () => {
    const steamAch = new Achievement("STEAM_1", "First Win", "Win a game");
    assert.equal(steamAch.isCustom, false);
    assert.equal(steamAch.toJSON().isCustom, false);

    const customAch = new Achievement("custom-1", "Speedrun", "Finish under 10m", 0, null, false, true);
    assert.equal(customAch.isCustom, true);
    assert.equal(customAch.toJSON().isCustom, true);
});

test("addCustomAchievement saves achievement with isCustom: true and rejects blank titles", () => {
    const dir = makeTempDir();
    try {
        assert.throws(() => addCustomAchievement(dir, { title: "   ", description: "Nope" }));

        const created = addCustomAchievement(dir, {
            title: "  No Hit Run  ",
            description: "  Beat boss without taking damage  ",
        });

        assert.equal(created.name, "No Hit Run");
        assert.equal(created.description, "Beat boss without taking damage");
        assert.equal(created.isCustom, true);
        assert.ok(created.id.startsWith("custom-"));

        const stored = loadUserData(dir);
        assert.equal(stored.achievements.length, 1);
        assert.equal(stored.achievements[0].isCustom, true);
        assert.equal(stored.achievements[0].id, created.id);
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});

test("mergeSteamAndCustomAchievements distinguishes custom vs Steam and excludes deleted Steam IDs", () => {
    const dir = makeTempDir();
    try {
        const custom = addCustomAchievement(dir, { title: "Custom Goal", description: "My goal" });
        const steamInput = [
            { id: "ACH_A", name: "Alpha", description: "Desc A", currentProgress: 0, requiredProgress: null, isComplete: false },
            { id: "ACH_B", name: "Beta", description: "Desc B", currentProgress: 0, requiredProgress: null, isComplete: false },
        ];

        const merged1 = mergeSteamAndCustomAchievements(dir, steamInput);
        assert.equal(merged1.length, 3);
        assert.equal(merged1.find((a) => a.id === custom.id)?.isCustom, true);
        assert.equal(merged1.find((a) => a.id === "ACH_A")?.isCustom, false);
        assert.equal(merged1.find((a) => a.id === "ACH_B")?.isCustom, false);

        // Delete Steam achievement ACH_A and custom achievement
        deleteStoredAchievement(dir, { id: "ACH_A", isCustom: false });
        deleteStoredAchievement(dir, { id: custom.id, isCustom: true });

        const merged2 = mergeSteamAndCustomAchievements(dir, steamInput);
        assert.equal(merged2.length, 1);
        assert.equal(merged2[0].id, "ACH_B");
        assert.equal(merged2[0].isCustom, false);

        const stored = loadUserData(dir);
        assert.deepEqual(stored.deletedIds, ["ACH_A"]);
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});

test("completeCustomAchievement marks custom achievement complete in userdata.json", () => {
    const dir = makeTempDir();
    try {
        const custom = addCustomAchievement(dir, { title: "Finish Tutorial", description: "Complete intro" });
        assert.equal(custom.isComplete, false);

        const updated = completeCustomAchievement(dir, { id: custom.id });
        assert.equal(updated.isComplete, true);
        assert.equal(updated.isCustom, true);

        const stored = loadUserData(dir);
        assert.equal(stored.achievements[0].isComplete, true);
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});

test("updateCustomAchievement edits uncompleted custom achievement and rejects completed ones", () => {
    const dir = makeTempDir();
    try {
        const custom = addCustomAchievement(dir, { title: "Original", description: "Old desc" });
        const updated = updateCustomAchievement(dir, {
            id: custom.id,
            title: "  Updated Title  ",
            description: "  Updated Desc  ",
        });

        assert.equal(updated.name, "Updated Title");
        assert.equal(updated.description, "Updated Desc");
        assert.equal(updated.isCustom, true);
        assert.equal(updated.isComplete, false);

        assert.throws(() =>
            updateCustomAchievement(dir, { id: custom.id, title: "   ", description: "Blank" })
        );

        completeCustomAchievement(dir, { id: custom.id });
        assert.throws(() =>
            updateCustomAchievement(dir, { id: custom.id, title: "Too Late", description: "Nope" })
        );
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});
