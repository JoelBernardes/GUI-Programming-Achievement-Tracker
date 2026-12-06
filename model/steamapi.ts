import SteamAPI, {UserAchievement} from 'steamapi';

const steam = new SteamAPI('657619F73FA37589CF176119E643CE62');

// steam.resolve('https://steamcommunity.com/id/NintendoBoss').then(id => {
//     console.log(id);
// });
// Joel's: 76561198441233409
const joel: string = '76561199223672177';
// peak number: 3527290
const peak: number = 3527290;

//initial get for specific game, wont need to do after we already import achivements initially
steam.getUserSummary(joel).then(summary => {
    if (summary.visible) {
        if (summary.gameName === undefined) {
            console.log("User is not currently playing a game.");
        } else {
            console.log("User is currently playing " + summary.gameName);
        }
    } else {
        console.log("User's profile is private.");
    }
});
// usersummary.gameID and .gameName are the game currently being played
// needs to be public to see

//filter my achievements to display the ones that I do not have unlocked
let importAchievements: UserAchievement[];
steam.getUserAchievements(joel, peak).then(ua => {
    importAchievements = ua.achievements.filter(
        (a) => !a.unlocked);
    // importAchievements.forEach(a => {console.log(a.name);});
});

//Gets all achievements display names and then does a find on all hidden ones (if statement)
steam.getGameSchema(peak).then(schema => {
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
steam.getUserStats(joel, peak).then(stats => {
    if (stats.stats !== undefined) {
        stats.stats.forEach(a => {
            console.log(a.name);
            console.log(a.value);
        });
    }
});
