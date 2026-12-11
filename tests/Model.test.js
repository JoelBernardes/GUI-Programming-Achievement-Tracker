import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { Achievement } from "../model/Achievement.js";
import { Model } from "../model/model.ts";

function makeTempDir() {
    return fs.mkdtempSync(path.join(os.tmpdir(), "model-test-"));
}

test("Model creates custom achievements and persists them via save()", () => {
    const dir = makeTempDir();
    try {
        const model = new Model(dir);
        assert.throws(() => model.createCustomAchievement("   ", "Blank title"));

        const created = model.createCustomAchievement("  Pacifist Run  ", "  No enemies defeated  ");
        assert.ok(created instanceof Achievement);
        assert.ok(created.id.startsWith("custom-"));
        assert.equal(created.name, "Pacifist Run");
        assert.equal(created.description, "No enemies defeated");
        assert.equal(created.isCustom, true);
        assert.equal(created.isComplete, false);
        assert.equal(model.uAchievements.length, 1);

        const reloaded = new Model(dir);
        assert.equal(reloaded.uAchievements.length, 1);
        assert.ok(reloaded.uAchievements[0] instanceof Achievement);
        assert.equal(reloaded.uAchievements[0].id, created.id);
        assert.equal(reloaded.uAchievements[0].name, "Pacifist Run");
        assert.equal(reloaded.uAchievements[0].isCustom, true);
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});

test("Model.deleteAchievement deletes by selected index and resets selected safely", () => {
    const dir = makeTempDir();
    try {
        const model = new Model(dir);
        assert.equal(model.deleteAchievement(), null);

        const first = model.createCustomAchievement("First", "One");
        const second = model.createCustomAchievement("Second", "Two");

        model.selected = 1;
        const removedSecond = model.deleteAchievement();
        assert.deepEqual(removedSecond, { deletedId: second.id, isCustom: true });
        assert.equal(model.uAchievements.length, 1);
        assert.equal(model.selected, 0);

        const removedFirst = model.deleteAchievement();
        assert.deepEqual(removedFirst, { deletedId: first.id, isCustom: true });
        assert.equal(model.uAchievements.length, 0);
        assert.equal(model.selected, undefined);

        const reloaded = new Model(dir);
        assert.equal(reloaded.uAchievements.length, 0);
        assert.deepEqual(reloaded.deletedIds, []);
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});

test("Model.deleteAchievement records deletedIds for Steam achievements (stored or unstored)", () => {
    const dir = makeTempDir();
    try {
        fs.writeFileSync(
            path.join(dir, "userdata.json"),
            JSON.stringify({
                achievements: [
                    {
                        id: "STEAM_1",
                        name: "First Steam",
                        description: "Desc 1",
                        currentProgress: 0,
                        requiredProgress: null,
                        isComplete: false,
                        isCustom: false,
                    },
                ],
                deletedIds: [],
            }),
            "utf8"
        );

        const model = new Model(dir);
        const custom = model.createCustomAchievement("Custom One", "Mine");

        const resSteam1 = model.deleteAchievement("STEAM_1");
        assert.deepEqual(resSteam1, { deletedId: "STEAM_1", isCustom: false });

        const resSteam2 = model.deleteAchievement("STEAM_UNSTORED", false);
        assert.deepEqual(resSteam2, { deletedId: "STEAM_UNSTORED", isCustom: false });

        const resCustom = model.deleteAchievement(custom.id);
        assert.deepEqual(resCustom, { deletedId: custom.id, isCustom: true });

        const reloaded = new Model(dir);
        assert.equal(reloaded.uAchievements.length, 0);
        assert.deepEqual(reloaded.deletedIds, ["STEAM_1", "STEAM_UNSTORED"]);
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});
