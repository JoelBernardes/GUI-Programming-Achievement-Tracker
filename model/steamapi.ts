import SteamAPI, {UserAchievement} from 'steamapi';
import {Achievement} from './Achievement.js';

// Joel's: 76561198441233409
// Bowen's: 76561198307710747
// Dani's: 76561199223672177
// peak number: 3527290
//key: 657619F73FA37589CF176119E643CE62
export const steamConfig = {
    key: 'insert here',
    userCode: 'insert here',
    gameCode: 0,
};

export const steam = new SteamAPI(steamConfig.key);

export class SteamImporter {
    private steam: SteamAPI;
    private userCode: string;

    constructor(key: string, userCode: string) {
        this.steam = new SteamAPI(key);
        this.userCode = userCode;
    }

    /**
     * Is the user's steam profile visible?
     */
    async userProfileVisible() : Promise<boolean> {
        let profile = await this.steam.getUserSummary(this.userCode);
        return profile.visible;
    }

    /**
     * Returns the game ID of the game the user is currently playing.
     * Returns undefined if the user profile is not visible or the user is
     * not currently playing a game.
     */
    async currentGameCode() : Promise<number | undefined> {
        let profile = await this.steam.getUserSummary(this.userCode);
        return profile.gameID;
    }

    /**
     * Formats all achievements the user has not unlocked for the given game.
     * Achievement IDs are of the form gameID + achievement name.
     * @param gameID The steam API game code of the game.
     * @return A list of formatted achievements.
     */
    async importAchievements(gameID: number): Promise<Achievement[] | undefined> {
        let steamAchievements =
            await this.steam.getUserAchievements(this.userCode, gameID);
        let steamSchema = await this.steam.getGameSchema(gameID);

        let filteredAchievements = steamAchievements.achievements.filter(
            (a) => !a.unlocked);

        if (steamSchema.availableGameStats.achievements == undefined) {
            return undefined;
        }

        return steamSchema.availableGameStats.achievements
            .filter((a) => {
                filteredAchievements.some((aa) => a.name == aa.name);
            }).map((a): Achievement => (new Achievement(
                gameID + a.name,
                a.displayName || a.name,
                a.description || "",
                0,
                null,
                false,
                false
            )));
    }
}

//initial get for specific game, wont need to do after we already import achivements initially
steam.getUserSummary(steamConfig.userCode).then(summary => {
    if (summary.visible) {
        if (summary.gameName === undefined) {
            console.log("User is not currently playing a game.");
        } else {
            console.log("User is currently playing " + summary.gameName);
            if (typeof summary.gameID !== "undefined") {
                steamConfig.gameCode = summary.gameID;
            }
            else {
                console.error("Issue with getting the game code :(");
            }
        }
    } else {
        console.log("User's profile is private.");
    }
});
// usersummary.gameID and .gameName are the game currently being played
// needs to be public to see

//filter my achievements to display the ones that I do not have unlocked
let importAchievements: UserAchievement[];
//Gets all achievements display names and then does a find on all hidden ones (if statement)

steam.getUserAchievements(steamConfig.userCode, steamConfig.gameCode).then(ua => {
    importAchievements = ua.achievements.filter(
        (a) => !a.unlocked);
    // importAchievements.forEach(a => {console.log(a.name);});
});
steam.getGameSchema(steamConfig.gameCode).then(schema => {
    if (schema.availableGameStats.achievements !== undefined) {
        schema.availableGameStats.achievements.forEach(a => {
            if (importAchievements.find((ia) => a.name == ia.name) !== undefined) {
                // here is where we would import the achievement

                //replace with achievement data structure/gui
                console.log(a.displayName);
                console.log(a.description);
            }
        });
    }
});
steam.getUserStats(steamConfig.userCode, steamConfig.gameCode).then(stats => {
    console.log(stats);
    if (stats.stats !== undefined) {
        stats.stats.forEach(a => {
            console.log(a.name);
            console.log(a.value);
        });
    }
});
