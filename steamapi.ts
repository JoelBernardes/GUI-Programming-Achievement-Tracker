import SteamAPI, {UserAchievement} from 'steamapi';

const steam = new SteamAPI('insert here');

// steam.resolve('https://steamcommunity.com/id/NintendoBoss').then(id => {
//     console.log(id); // 76561198078622652
// });

const joel: string = '76561198441233409';
const peak: number = 3527290;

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

let importAchievements: UserAchievement[];
steam.getUserAchievements(joel, peak).then(ua => {
    importAchievements = ua.achievements.filter(
        (a) => !a.unlocked);
    // importAchievements.forEach(a => {console.log(a.name);});
});
steam.getGameSchema(peak).then(schema => {
    if (schema.availableGameStats.achievements !== undefined) {
        schema.availableGameStats.achievements.forEach(a => {
            if (importAchievements.find((ia) => a.name == ia.name) !== undefined) {
                // here is where we would import the achievement
                console.log(a.displayName);
                console.log(a.description);
            }
        });
    }
});
