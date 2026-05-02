# Football Lineup Broadcast System

A professional, cinematic football lineup system designed for live broadcasts and OBS Studio.

## Features
- **Dual-Page Architecture**: Dedicated Admin Controller and Overlay Output.
- **Dynamic Synchronization**: Real-time updates via BroadcastChannel API.
- **Tactical Formations**: Supports multiple formations (4-3-3, 4-4-2, etc.).
- **Player Management**: Live editor for names, numbers, and positions.
- **Substitutes Support**: Manage and display bench players.
- **Premium Aesthetics**: GSAP animations, SVG jersey icons, and high-fidelity pitch markings.

## How to Use
1. Open `index.html` in your browser (this is the Admin Panel).
2. Click **"OPEN OVERLAY WINDOW"** or add `overlay.html` as a Browser Source in OBS.
3. Edit your team details and lineup in the Admin Panel.
4. Click **"SHOW LINEUP"** to trigger the animation.

## Tech Stack
- HTML5 / Vanilla CSS
- JavaScript (ES6)
- GSAP 3 (Animations)
- BroadcastChannel API (Cross-tab sync)
