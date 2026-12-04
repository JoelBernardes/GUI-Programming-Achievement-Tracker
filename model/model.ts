import * as fs from "node:fs";

class Model {
    uSteamKey: string;
    uSteamImportedGames: string[];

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
        } catch (e) {
            console.log("Could not find user data.");
            this.uSteamKey = "";
            this.uSteamImportedGames = [];
        }
    }

    /**
     * Save model data to userdata.json.
     */
    save(): void {
        // TODO: this
    }
}
