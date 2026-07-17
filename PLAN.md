# CYBERBABYANGLL Gallery — Implementation Plan

## Current State Analysis
The site is **~80% built** on vanilla JS + Three.js + Express. No framework migration needed.

### What Already Works
- **Orb shader** — full-screen WebGL with simplex noise, fbm, mouse interaction, configurable colors/noise
- **Admin panel** — hidden entry (`#secret-admin` / triple-click ©), color pickers, noise slider, CRUD for works
- **Gallery** — horizontal cards (top) + vertical masonry grid (below), IntersectionObserver reveals
- **Image viewer** — CSS clip-path open/close, arrow navigation, keyboard/touch support
- **Backend API** — Express + JSON files (`/api/works`, `/api/settings`), CORS, morgan logs
- **Vite build** — module bundling with Three.js tree-shaking

### What's Missing (from screenshots & reference sites)
1. **Series filtering** — buttons: ALL | LICHTHAUS 2024 | DIGITAL VISIONS | EARLY WORKS
2. **Diagonal scroll** — neverlandspace.com style (GSAP ScrollTrigger + transform)
3. **WebGL shader transitions** — image viewer needs displacement/glitch transitions (not CSS clip-path)
4. **Version switching** — admin panel needs theme presets from past versions (archives/)
5. **Cleanup** — Recording files, python scripts, huge HTML archives bloat the repo

---

## Stack (No Changes Needed)
| Layer | Tool | Status |
|-------|------|--------|
| 3D/Shaders | Three.js (vanilla) | ✅ Working |
| Animation | GSAP ScrollTrigger | 🔴 To add (via CDN/npm) |
| Backend | Express + JSON files | ✅ Working |
| Build | Vite | ✅ Working |
| State | DOM + window globals | ✅ Working |
| Admin | Built-in HTML panel | ✅ Working, needs version switcher |

**New dependency:** `gsap` (with ScrollTrigger plugin) — for diagonal scroll and smooth transitions.

---

## Implementation Steps

### Step 1: Cleanup (Delete > Add)
- Remove: `Recording *.js`, `Recording *.json`, `*.py` scripts, `series.html`, `cyberbabyangll most final .html`
- Move to archives: `index_cleanup_backup.html`
- Keep: `archives/` folder (needed for version configs extraction)

### Step 2: Data Model — Add `series` field to works
```json
{ "id": 1, "title": "Eye study", "series": "lichthaus-2024", "idx": "001", "src": "...", "visible": true }
```
Series values: `lichthaus-2024`, `digital-visions`, `early-works`

### Step 3: Series Filter UI
- Add filter bar between hero and gallery (matches screenshot)
- HTML: `<div class="series-bar">` with buttons
- JS: Filter `W` array by `series`, re-render gallery
- CSS: Active state with inverted colors (cream bg, dark text)

### Step 4: Diagonal Scroll (GSAP ScrollTrigger)
- Install `gsap` package
- Pin hero section, animate gallery cards along diagonal trajectory
- Cards enter from alternating sides (left/right) with stagger
- Parallax depth on scroll for layered feel
- Smooth scroll wrapper (no native scroll jump)

### Step 5: WebGL Image Transitions (Viewer Upgrade)
- Create displacement shader (`uTexture1`, `uTexture2`, `uProgress`, `uDisplacement`)
- On image change: load both textures into shader, GSAP-animate `uProgress` 0→1
- Effect: liquid distortion / noise-based wipe between images
- Replace current CSS `clip-path` transitions

### Step 6: Admin — Version Switcher
- Extract color configs from `archives/` HTML files (parse CSS variables)
- Store as `public/configs/versions.json`:
  ```json
  [
    { "id": "v1-control", "name": "Control V1", "colors": {...}, "noise": 0.15 },
    { "id": "v9-lichthaus", "name": "Lichthaus V9", "colors": {...}, "noise": 0.18 }
  ]
  ```
- Add dropdown in admin panel: "Load Version" → overwrites current color fields
- Backend endpoint: `GET /api/versions`

### Step 7: Polish
- Loader bar animation (currently just pulse text)
- Scroll-down indicator (thin line animation in hero)
- Mobile: disable custom cursor, ensure touch gallery works
- Series bar scroll on mobile (horizontal overflow)

---

## File Map (After Cleanup)
```
├── index.html          # Single page
├── main.js             # All client logic (~600 lines)
├── styles.css          # All styles (~700 lines)
├── server.js           # Express API
├── three.min.js        # Three.js (vendored)
├── data/
│   ├── works_data.json # Gallery items
│   ├── settings.json   # Current theme
│   └── versions.json   # Theme presets (NEW)
├── assets/             # Images
├── .env                # Config
├── package.json
└── vite.config.js
```

---

## Todo List

- [ ] **1. Cleanup** — Delete bloat files, keep only production code
- [ ] **2. Add `series` field** — Update works data model + API
- [ ] **3. Series filter bar** — UI + filtering logic + CSS
- [ ] **4. Install GSAP** — `npm install gsap` + ScrollTrigger
- [ ] **5. Diagonal scroll** — GSAP-driven gallery animation
- [ ] **6. WebGL transitions** — Shader-based image viewer
- [ ] **7. Version switcher** — Extract presets + admin dropdown
- [ ] **8. Polish** — Loader, scroll indicator, mobile fixes
- [ ] **9. Test** — Run linter, check all features, verify mobile
- [ ] **10. Commit** — Atomic commit with clean diff
