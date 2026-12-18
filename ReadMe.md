# Achievement Tracker V0.0.0
## What does it do?
This application is a UI Overlay for gamers who are interested in 100% completing games by obtaining all the achievements
possible while being able to add your own custom achievements and be able to track that progress during the game versus
having to tab to alt tab or go to a separate screen to see achievement status.

## Team
Credits go to: <br>
Joel Bernardes <br>
Dani Valentine <br>
Quartz Bushnell <br>
Aiden Rim <br>
Bowen Zhang <br>

## How to use the interface?

To use our application, the user must have a game open and link their steam account to our application to be able to
properly get their achievement statistics as well as have a game open to be able to pull the achievements they are attempting
to obtain for the game that they are playing. This will be done via an executable such that when you open it, you would
be able to begin tracking achievements for a game that you are playing while still being able to play the game at that 
given time.

## Platform and Technology Stack
Our interface will be a Windows desktop application. We will be using JavaScript/TypeScript with Node.js. This will allow us to easily design our GUI by using the wide variety of components accessible from the Node libraries. We will also be using the Steam API, which will allow us to import user achievement data from Steam.

## Major Components
We will be using MVC architecture, as well as the Steam API. The general responsibilities of each component will be:

Model: 
- Open and save app data: achievements, settings, and per-game user layout.
- Manage achievement creating, editing, deleting, and marking as done.
- Manage app settings, including control remapping and achievement opacity.
- Create achievements from Steam API user data.

View: 
- Toggle between overlay and editor mode.
- Display achievements and editor GUI elements.
- Read per-game user layout to recreate layout.
- Manage achievement dragging, dropping, and resizing.
- Manage buttons and text field inputs.

Controller
- Capture user mouse and keyboard input
- Steam API
- Log in to a steam account.
- Read game and user achievement data from steam for importing.

## Component Relationships
Dependencies: 
- Controller depends on View to know what state the overlay is currently in
- Controller depends on Model to know what relevant interactions there are
- Model depends on Controller to know when keys are pressed
- Model depends on View to know what state the overlay is currently in View
- View depends on Controller for mouse actions (dragging, clicking buttons) and for keyboard actions (text fields, toggling the editor)
- View depends on Model for getting and saving the user’s layout, displaying achievements, displaying selection
- Model depends on Steam API for loading achievements

## Key Design Decisions
- Having achievements be re-sizable/movable within the interface: This allows for the user to be able to organize the overlay to meet their gameplay specifications and avoid any issues of UI blocking their screen to display useful information for different games and where they place their UI
- Overlay system: This allows for the user to be able to see their achievements within the overlay while they play the game versus it being on a separate window/tab that a user would have to have open as they play (main decision for this interface).

## Repository Structure: 
Significant files are listed below

Model: 
- Achievement.js: handles achievements and completion checking
- model.ts: backbone of the model
- SteamAchievement.js: handles importing steam achievements
- steamapi.ts: exports a Steam api instance 
- SteamLogin.js: manages Steam credentials and the game currently being played

View: 
- AchievementView.js: renders achievement cards, achievement slots
- EditAchievementView.js: manages the add button, the achievement removal feature, and custom achievements
- LoginView.js: manages the login screen
- PointerHit.js: tells the overlay where the cursor is
- SettingsView.js: manages the settings menu

Controller: 
- CursorRelease.js: forces the cursor to be released
- OverlayController.js: coordinates states, controls mouse clicking, picks achievements to display
- WindowController.js: creates the overlay, toggles edit/login overlay mode

index.html: holds the CSS components and other visual components