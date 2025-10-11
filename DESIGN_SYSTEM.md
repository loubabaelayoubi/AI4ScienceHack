# Scientific Design System

## Overview
The Material Race application now features a scientific/technical aesthetic with squared fonts, technical colors, and laboratory-inspired UI elements.

## Color Palette

### Primary Colors
- **Primary Green**: `#00ff88` - Main accent color for highlights and active states
- **Secondary Cyan**: `#00d4ff` - Secondary accent for gradients and emphasis
- **Accent Red**: `#ff3366` - Warning and critical states
- **Warning Orange**: `#ffaa00` - Alerts and notifications

### Background Colors
- **Dark**: `#0a0e1a` - Main background
- **Medium**: `#151b2d` - Card backgrounds
- **Light**: `#1e2740` - Hover states and elevated surfaces

### Text & Borders
- **Border**: `#2d3a5a` - Default borders
- **Text**: `#e0e7ff` - Primary text
- **Text Dim**: `#8b93b0` - Secondary text

## Typography

### Font Families
1. **Orbitron** - Used for headers and titles (sci-text class)
   - Bold, squared, futuristic
   - Applied with `sci-text` utility class
   - Features: uppercase, wide letter-spacing

2. **Rajdhani** - Body text and general UI
   - Clean, technical, readable
   - Default body font

3. **IBM Plex Mono** - Code and technical data
   - Monospace for data display
   - Applied with `mono-text` utility class

## Design Elements

### Clipped Corners
All major UI elements use CSS `clip-path` for angled corners:
```css
clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))
```

### Corner Accents
Decorative borders on top-right and bottom-left corners:
- 2-4px borders in primary green or secondary cyan
- Creates technical/blueprint aesthetic

### Glow Effects
Subtle glowing effects using box-shadow:
```css
box-shadow: 0 0 20px rgba(0, 255, 136, 0.3)
```

### Grid Background
Scientific grid pattern on main background:
- 50px grid spacing
- Primary green color at 20% opacity
- Creates laboratory/research feel

## Component Styling

### InputStage
- Version badge: "MATERIAL ANALYSIS SYSTEM v2.1"
- Large Orbitron title: "MATERIAL RACE"
- Clipped input field with corner accents
- Glowing focus states
- Status indicators (Neural Network, Physics Engine)

### TableStage
- Technical table headers in uppercase mono font
- Animated progress bars with gradient fills
- Numbered material IDs (#01, #02, etc.)
- Clipped color swatches
- Hover states with border color transitions

### RaceStage Overlays
- **ChatLog**: Event log with terminal-style messages ("> " prefix)
- **Leaderboard**: Rank badges (1ST, 2ND, 3RD) with velocity display
- **Controls**: Compact instruction panel
- **Winner Modal**: Large celebration screen with animated elements

### Buttons
- Clipped corners with accent borders
- Glow effects on hover
- Uppercase text with wide tracking
- Primary green background for CTAs

## Utility Classes

### Custom CSS Classes
- `.sci-text` - Orbitron font, uppercase, wide spacing
- `.mono-text` - IBM Plex Mono font
- `.sci-border` - Standard border with glow
- `.sci-glow` - Enhanced glow effect

## Animation Principles
- Smooth transitions (0.3-0.5s)
- Pulse animations for status indicators
- Scale transforms on hover (1.02-1.05x)
- Framer Motion for page transitions
- Staggered animations for list items

## Accessibility Notes
- High contrast ratios maintained
- Clear visual hierarchy
- Readable font sizes (minimum 12px)
- Interactive elements have clear hover states
- Color not used as sole indicator

## Files Modified
1. `index.html` - Added Google Fonts (Orbitron, Rajdhani, IBM Plex Mono)
2. `src/index.css` - CSS variables and utility classes
3. `src/App.tsx` - Grid background and scanline effects
4. `src/components/InputStage.tsx` - Complete redesign
5. `src/components/TableStage.tsx` - Complete redesign
6. `src/components/RaceStage.tsx` - UI overlay redesign
7. `src/components/ChatLog.tsx` - Complete redesign
8. `src/components/Leaderboard.tsx` - Complete redesign
9. `tailwind.config.js` - Custom color palette and fonts

## Files NOT Modified (Race Logic)
- `src/components/Marble.tsx` - Preserved for colleague
- `src/components/RaceScene.tsx` - Preserved for colleague
- `src/components/Track.tsx` - Preserved for colleague

## Future Enhancements
- Add more animated scanline effects
- Implement data visualization charts
- Add sound effects for technical feel
- Create loading screens with progress bars
- Add particle effects for chaos events
