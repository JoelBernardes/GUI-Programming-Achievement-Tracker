## Running the tests

From the project root, run `npm ci` once to install dependencies, then run `npm test`.

## Automated coverage

### Functional

The suite targets the 12 **Must-have** functional requirements in Part 4 of the Requirements Specification.

| ID | What the tests verify |
| --- | --- |
| F1, F2 | Opening the editor shows the gear and add button. Closing it hides the toolbar and leaves the cards visible. |
| F3, F4 | Two cards show their own descriptions. Clicking a card leaves the editor usable without a separate Back action. |
| F5, F6 | The gear opens a panel above the editor. Done closes the panel and returns to the cards. |
| F7 | An invalid key shows feedback. Correcting it to Ctrl+K or cancelling with Escape clears the error and leaves the expected shortcut in Settings. |
| F12 | The add button opens the form. Cancel returns to the editor without inserting a blank card. |
| F13 | Two imported goals appear. If all goals are unlocked, a completion message replaces the loading state. |
| F17 | Dropping a card on the trash removes only that card. Releasing outside the trash keeps both cards. |
| F21, F22 | Login shows the cards. A missing key gives an error and allows retry. Logout clears the cards and credentials and returns to login. |

### Data

| ID | What the tests verify |
| --- | --- |
| D1 | F13 checks the names of two locked achievements and the empty state when both are unlocked using simulated Steam data. Verify live completion status manually. |
| D2 | F3 checks that each of two cards displays its own description. |
| D3 | Manual check only. The suite does not test partial progress counts or bars. |

### Interaction

| ID | What the tests verify |
| --- | --- |
| I1 | Manual check only. Verify that cards appear over a running game without switching windows. |
| I2 | F5 simulates pressing and releasing the gear and checks that Settings stays open. |

### Constraint

| ID | What the tests verify |
| --- | --- |
| C1 | F13 checks imports using simulated Steam responses. Verify the live Steam data source manually. |

## Manual verification

1. **F21, I1, D1, D2, C1.** Keep the game in the foreground. Check that the cards appear over it. Compare two displayed titles, descriptions and locked states with the same account and game in Steam. Only a subset of locked goals appears at once. Repeat with a different game after signing out and back in to check that the source changes.
2. **F1, F2, F7.** Press Ctrl+A on Windows to open the editor, then press it again to close the editor. The cards should stay visible. Change the shortcut to an unused combination. With the game focused, check that the new binding toggles the editor twice and the old one no longer toggles it.
3. **I2, F5, F6.** Click and release the gear. Settings should remain open until you select Done. Verify that you can interact with the editor again.
4. **D3.** Choose a game for which Steam shows a partial count and compare that count and the bar with the overlay. The current loader supplies only the unlock state. Record missing incremental progress as a gap. A game without count data cannot verify D3.

## Test organization

- [tests/run.cjs](tests/run.cjs) registers named cases with Node's built-in `node:test` runner. It starts a fresh Electron process per case, checks the exit status with `node:assert/strict`, and removes the temporary directory after each run.
- [tests/electron.cjs](tests/electron.cjs) loads the app's HTML, preload bridge, IPC handlers and model in a hidden window. It isolates local data, replaces the startup Steam configuration and network responses, and simulates editor events and shortcut registration.
- [tests/overlay.js](tests/overlay.js) contains the cases and their interaction helpers. Tests wait for visible UI changes. Each case starts from login, the game overlay or the editor and does not rely on previous cases.
