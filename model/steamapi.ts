import SteamAPI, {UserAchievement} from 'steamapi';
// import Model from './model.ts';

// Balatro code: 2379780
// Peak code: 3527290

// Joel's: 76561198441233409
// Dani's: 76561199223672177
// Boen's: 76561198307710747

// Dani's key: 657619F73FA37589CF176119E643CE62

export const steamConfig = {
    key: '657619F73FA37589CF176119E643CE62',
    userCode: '76561198441233409',
    gameCode: 3527290,
}

const steam = new SteamAPI(steamConfig.key);

// steam.resolve('https://steamcommunity.com/id/NintendoBoss').then(id => {
//     console.log(id);
// });

//initial get for specific game, wont need to do after we already import achivements initially
steam.getUserSummary(steamConfig.userCode).then(summary => {
    if (summary.visible) {
        if (summary.gameName === undefined) {
            console.log("User is not currently playing a game.");
        } else {
            console.log("User is currently playing " + summary.gameName);
            if (typeof summary.gameID === "number") {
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
steam.getUserAchievements(steamConfig.userCode, steamConfig.gameCode).then(ua => {
    importAchievements = ua.achievements.filter(
        (a) => !a.unlocked);
    // importAchievements.forEach(a => {console.log(a.name);});
});

//Gets all achievements display names and then does a find on all hidden ones (if statement)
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
    if (stats.stats !== undefined) {
        stats.stats.forEach(a => {
            console.log(a.name);
            console.log(a.value);
        });
    }
});
