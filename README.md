# Dashbound
 
**Dashbound** is a 2D pixel-art platformer built in **Unity** with **C#**. Run, crouch, double jump, and dash across a tilemap level while a HUD tracks your health, stamina, and XP.
 
## Features
 
- **Player movement**: WASD controls with Idle, Moving, Jump, and Crouch animation states
- **Double jump**: two jumps max before landing
- **Variable jump height**: tap for a short hop, hold for a long jump
- **Dash**: press `E` to dash in the direction you're facing; costs stamina and has a short cooldown
- **One-way platforms**: jump up through them and land on top (Platform Effector 2D)
- **Camera follow**: follows the player and clamps to the map bounds
- **HUD**:
  - Level display box
  - Red HP bar
  - Blue stamina bar
  - Green level / XP bar
  - Settings button in the top right
- **Settings pop-up**: opens and closes from UI buttons, with controls for:
  - Player speed
  - Volume slider (decibel scale so each step feels even)
  - Mute toggle
- **Pixel Perfect Camera** for crisp sprites
- **Win condition**: land on the goal platform to open a win screen with Play Again and Quit buttons
- **Sound effects**:
  - Running (loops while moving on the ground)
  - Dashing
  - Landing (gets louder the farther you fall)
  - Winning
  - A separate volume slider for each sound in the Inspector
 
## Controls
 
| Key | Action |
| --- | ------ |
| `A` / `D` | Move left / right |
| `W` / `Space` | Jump (press again in the air for a double jump) |
| `S` | Crouch |
| `E` | Dash (uses stamina) |
 
## Getting Started
 
### Requirements
 
- [Unity Hub](https://unity.com/download)
- Unity **6000.6.4f1** (install this exact version through Unity Hub)
 
### Run the project
 
1. Clone the repository:
   ```bash
   git clone https://github.com/<your-username>/<your-repo>.git
   ```
2. Open **Unity Hub**, click **Add** → **Add project from disk**, and select the cloned folder.
3. Open the project with Unity 6000.6.4f1.
4. Open the main scene in `Assets/Scenes/` and press **Play**.
 
## Project Structure
 
```
Assets/
├── Scenes/          # Game scenes
├── Scripts/
│   ├── Movement.cs        # Player movement, jumping, crouching, dash
│   ├── CameraFollow.cs    # Camera follow with map bounds
│   ├── WinZone.cs         # Goal platform and win screen buttons
│   ├── PlayerSounds.cs    # Sound effects
│   └── HUDController.cs   # HP / stamina / XP bars, settings pop-up
├── Animations/      # Animator controller and clips
├── Audio/           # Sound effect clips
└── Tilemaps/        # Ground tilemap and tile palettes
```
 
## Scripts Overview
 
- **`Movement`**: handles input, movement, jump logic, crouching, dashing, and Animator state changes. Has a reference to the HUD so dashing can spend stamina.
- **`CameraFollow`**: keeps the camera on the player while staying inside the map bounds.
- **`HUDController`**: updates the HP, stamina, and XP bars, handles the settings pop-up, and applies the speed, volume, and mute settings.
- **`WinZone`**: detects the player landing on the goal platform, stops player control, shows the win screen, and handles its buttons.
- **`PlayerSounds`**: plays the running, dashing, landing, and winning sounds and scales the landing volume by fall distance.
 
## Assets & Credits
 
- Tileset: Free *Medieval* pixel art asset pack (Blackspire, https://assetstore.unity.com/packages/2d/environments/medieval-pixel-art-asset-free-130131)
- Built with [Unity](https://unity.com/)
- Sound effects: Pixabay
 
## Notes
 
The project uses Unity's Input handling settings; if you see an error about the old Input class vs. the Input System package, check **Edit → Project Settings → Player → Active Input Handling** and set it to match the scripts (or **Both**).
 
## Author
 
Made by **Jason**.
 
## License
 
© 2026 Jason. All rights reserved. No permission is granted to copy, modify, or distribute this project's original code or content without written permission from the author.
 
Third-party assets, including the Blackspire tileset, remain under their own license terms.
