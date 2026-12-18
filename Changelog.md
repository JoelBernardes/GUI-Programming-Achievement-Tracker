Changelog: 
- Deleting achievements changed from clicking the delete button to dragging achievements to it because of testing feedback
- We did not have time to implement the custom achievement slider

F1 - 11/10/26
**Change**: Overlay modified to be visible at all times, clicking the key will only bring up the icons in the top left corner and allow achievements to be movable
**Original**: When the overlay is hidden and the user presses the configured shortcut (Left Ctrl by default), the overlay appears over the game.  
**Revised**: When the overlay settings icons are hidden and the user presses the configured shortcut (Control+A by default), the overlay settings icons appear over the game.
**Reason**: Due to feedback we decided to implement the opacity slider and decided it would be more efficient to make the achievements appear at all times while the overlay settings icons UI would take your pointer

F17 - 11/10/26
**Change**: Achievement removal modified to be dragging to a trash icon. 
**Original**: When the user clicks the trash icon in an achievement’s description screen, that achievement is removed from the overlay, and the interface returns to the overlay. 
**Revised**: When the user drags an achievement to the trash icon, that achievement is removed from the overlay.
**Reason**: Prototyping and paper testing told us users preferred to remove achievements by dragging them to a trash icon rather than clicking buttons. 

F1 - 12/1/26
**Change**: Overlay default key modified to be Control+A from Control
**Original**: When the overlay is hidden and the user presses the configured shortcut (Left Ctrl by default), the overlay appears over the game. 
**Revised**: When the overlay settings icons are hidden and the user presses the configured shortcut (Control+A by default), the overlay settings icons appear over the game.
**Reason**: Control+A was determined to be more difficult to accidentally press, which would stop unwanted pointer grabbing

D3 - 12/1/26
**Change**: D3 removed
**Original**: When progress data is available for an existing achievement, the interface displays that achievement’s progress using the available data. 
**Reason**: Due different games having different implementations of steam achievements as well as steam api wackiness, tracking achievement progress was deemed unfeasible unless coded for specific games

F10 - 12/11/26
**Change**: Removed
**Original**: When the user clicks the font-size button in settings, the achievement text changes size. Clicking the Back button returns the interface to the settings menu. 
**Reason**: It was judged to be overlapping with the achievement size slider

F9 - 12/18/26
**Change**: F9 removed
**Original**: When the user opens the achievement color dropdown in settings and selects an option, the achievement color changes to the selected color, and the interface returns to the settings menu. 
**Reason**: Judged as superfluous and did not have time to implement

F16 - 12/18/26
**Change**: F16 removed
**Original**: When an achievement’s description is displayed and the user adjusts its progress slider, that achievement’s displayed progress changes to match the selected value. 
**Reason**: Judged as superfluous and did not have time to implement the progress slider