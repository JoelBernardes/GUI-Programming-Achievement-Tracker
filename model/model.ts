import fs from "node:fs";
import * as a from "./Achievement";

class Model {
    uSteamKey: string;
    uSteamImportedGames: string[];
    uAchievements: a.Achievement[];

    selected: number | undefined;

    /**
     * Create a new model.
     * Will load data from userdata.json, if it exists.
     */
    constructor() {
        try {
            const data = fs.readFileSync("userdata.json", "utf8");
            const jsonData = JSON.parse(data);
            this.uSteamKey = jsonData.uSteamKey;
            this.uSteamImportedGames = jsonData.uSteamImportedGames;
            this.uAchievements = jsonData.uAchievements;
        } catch (e) {
            console.log("Could not find user data.");
            this.uSteamKey = "";
            this.uSteamImportedGames = [];
            this.uAchievements = [];
        }
    }

    /**
     * Create a new custom achievement.
     */
    createCustomAchievement(): void {
        // TODO: this
    }

    /**
     * Delete the selected achievement.
     */
    deleteAchievement(): void {
        if (this.selected !== undefined) {
            this.uAchievements.splice(this.selected, 1);
            if (this.selected >= this.uAchievements.length) {
                this.selected = 0;
            }
        }
    }

    /**
     * Save model data to userdata.json.
     */
    save(): void {
        // TODO: this
    }
}
