<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

## 3D Sandbox Game Project

This is a web-based 3D sandbox game built with Three.js and Vite.

### Project Structure
- `src/` - Main game source code
- `src/main.js` - Entry point with game initialization
- `src/game.js` - Game loop and core mechanics
- `src/player.js` - Player controller and camera
- `src/terrain.js` - Voxel terrain generation
- `src/blocks.js` - Block management and placement
- `public/` - Static assets
- `index.html` - HTML entry point

### Key Features
- 3D voxel-based terrain
- Player movement (WASD) and camera (mouse)
- Place blocks (left click)
- Break blocks (right click)
- Simple physics and collision detection

### Development
- Run `npm run dev` to start development server
- Run `npm run build` to create production build
- Game runs on http://localhost:5173

### Controls
- **WASD** - Move
- **Space** - Jump
- **Mouse** - Look around
- **Left Click** - Place block
- **Right Click** - Break block
