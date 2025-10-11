# Material Chaos Race 🏁

An interactive 3D web application that simulates a chaotic physics-based race between candidate materials.

## Features

### Stage 1: Material Query & Results
- Natural language input for material use cases
- Mock material candidates with scores and colors
- Smooth animations and transitions

### Stage 2: 3D Chaos Race
- Physics-based marble race simulation using Three.js and Cannon.js
- Interactive marbles (click to boost)
- Random chaos events:
  - 🌪️ **Tornado Spin**: Applies random rotation to all marbles
  - 🐌 **Skill Issue Zone**: Slows down the last 3 marbles
  - ⚡ **Giga Boost**: Random marble gets a massive speed boost
  - 🌀 **Portal**: Teleports a random marble to a new location
- Dynamic camera following the leader
- Live leaderboard showing top 3 marbles
- Event log showing all interactions and chaos events
- Winner celebration with slow motion effect

## Tech Stack

- **React 18** with TypeScript
- **Three.js** via @react-three/fiber for 3D rendering
- **@react-three/cannon** for physics simulation
- **@react-three/drei** for 3D helpers and utilities
- **Framer Motion** for smooth UI animations
- **Tailwind CSS** for styling
- **Vite** for fast development and building

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build

```bash
npm run build
```

## Controls

- **Click on marbles**: Boost their speed
- **Spacebar**: Trigger a random chaos event
- **Mouse drag**: Rotate camera view (OrbitControls)

## Project Structure

```
src/
├── components/
│   ├── InputStage.tsx      # Step 1: Query input
│   ├── TableStage.tsx      # Step 1: Results table
│   ├── RaceStage.tsx       # Step 2: Race container
│   ├── RaceScene.tsx       # Step 2: 3D scene logic
│   ├── Marble.tsx          # Individual marble physics
│   ├── Track.tsx           # Race track and obstacles
│   ├── ChatLog.tsx         # Event log UI
│   └── Leaderboard.tsx     # Live rankings UI
├── types.ts                # TypeScript interfaces
├── App.tsx                 # Main app component
└── main.tsx               # Entry point
```

## Customization

### Adding More Materials

Edit the mock data in `App.tsx`:

```typescript
const mockMaterials: Material[] = [
  { name: "Your Material", score: 85, color: "#hexcolor" },
  // Add more...
];
```

### Adjusting Physics

Modify physics parameters in `RaceScene.tsx`:

```typescript
<Physics
  gravity={[0, -30, 0]}  // Adjust gravity
  defaultContactMaterial={{
    friction: 0.1,        // Surface friction
    restitution: 0.6,     // Bounciness
  }}
>
```

### Chaos Event Timing

Change the interval in `RaceScene.tsx`:

```typescript
const interval = setInterval(() => {
  // Trigger events every 6 seconds
}, 6000);
```

## Future Enhancements

- Backend integration for real material ranking
- More chaos events and power-ups
- Multiplayer support
- Custom track builder
- Material property visualizations
- Replay system

## License

MIT
