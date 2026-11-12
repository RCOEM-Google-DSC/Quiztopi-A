# QuizCraft Hero Motion: The Gravity Switch

A cinematic, physics-driven hero section orchestrated with **Matter.js**, **GSAP**, and **Lenis**.

---

## Architecture Overview

- **`src/config/heroMotion.ts`**: Single source of truth for physics constants, timings, card content, and safe zone boundaries.
- **`src/components/hero/HeroScene.tsx`**: Orchestrator for the 4.2s cinematic intro, split character reveal, sagging headline, and safe-zone anchoring.
- **`src/components/hero/GravityEngine.tsx`**: Matter.js physics engine managing rigid card bodies, bottom stack collisions, upward float, draggable/throwable impulses, and screen shake.
- **`src/components/hero/CourseCard.tsx`**: Individual course card featuring pointer 3D tilt (max 14°), dynamic holographic sheen layer, 3D card flip (`rotateY 180°`), interactive 1-question mini quiz, XP explosion, gold border, and typewriter heuristic list.
- **`src/components/hero/RollingWord.tsx`**: Slot-machine roll for words (`code`, `solve`, `debug`, `ship`, `refactor`, `ace`) with 6px blur-to-sharp transition, breathing parentheses, and RGB chromatic glitch.
- **`src/components/hero/CursorWell.tsx`**: Lerped cursor (`0.12`) acting as a gravity well (attracting cards when gravity is OFF, repelling when ON) with context label morphing (`FLIP`, `OPEN`, `DRAG`, `GRAVITY`).
- **`src/components/hero/GravityToggle.tsx`**: Bottom-right toggle pill and `[G]` keyboard hotkey with synthesized WebAudio whoosh.

---

## Tunable Constants Reference (`src/config/heroMotion.ts`)

### Timing Constants (`HERO_TIMINGS`)

| Constant | Value | Description |
| :--- | :--- | :--- |
| `introTotal` | `4.2s` | Full duration of intro sequence before settling |
| `pulseDot` | `0.0s` | Pulse dot appears in center of black screen |
| `navSnap` | `0.4s` | Dot stretches and snaps into the nav pill |
| `headlineReveal` | `0.9s` | Headline characters animate in from below |
| `cardsDrop` | `1.6s` | Matter.js drop of all 8 cards into a pile at bottom |
| `gravityOff` | `2.6s` | Radial shockwave and transition to zero gravity |
| `sublineSlide` | `3.6s` | Subline and shelf link slide in |
| `screenShakeMs` | `120ms` | Duration of screen shake on first heavy card impact |
| `screenShakePx` | `2px` | Amplitude of screen shake |
| `wordRollInterval` | `2400ms` | Interval between rotating word switches |
| `wordRollDuration` | `600ms` | Duration of slot-machine roll transition |
| `idleHopDelay` | `8000ms` | Inactivity timer before a random card hops |
| `cardReturnDelay` | `4000ms` | Auto-flip return delay after quiz completion |

### Physics Constants (`PHYSICS_CONSTANTS`)

| Constant | Value | Description |
| :--- | :--- | :--- |
| `gravityOnY` | `1.15` | Vertical gravity acceleration when ON |
| `gravityOffY` | `0` | Vertical gravity acceleration when OFF |
| `gravityTransitionSeconds` | `1.2s` | Ease duration when turning gravity off |
| `restitution` | `0.45` | Bounciness of cards against walls, floor, and peers |
| `friction` | `0.08` | Surface friction between touching cards |
| `frictionAir` | `0.02` | Air resistance preventing runaway spinning |
| `cursorWellRadius` | `350px` | Active influence radius of the cursor gravity well |
| `cursorAttractForce` | `0.00035` | Force pulling cards toward cursor when gravity is OFF |
| `cursorRepelForce` | `0.00022` | Force pushing cards away from cursor when gravity is ON |
| `cursorLerp` | `0.12` | Cursor smoothing factor for fluid motion |
| `maxTiltDeg` | `14deg` | Maximum 3D pointer tilt angle on course cards |
| `throwVelocityMultiplier` | `1.35` | Velocity multiplier when releasing a dragged card |

---

## Safe Zones & Anti-Collision

Card resting anchors (`restingAnchor.xPct`, `yPct`) are perimeter-bounded:
- Left margin: `3%` to `18%`
- Right margin: `76%` to `84%`
- Center gap: `44%` to `48%` (pinned at top/bottom edges)
This ensures the central typography (`Mastered already / Now test it`) and subline text have zero overlap from resting cards.
