# CYBERBABY Gallery UX Polish — Design Spec

## Overview
Comprehensive UX polish pass: fix critical issues, improve performance, add micro-interactions, restore original design fidelity from reference screenshots.

## 1. Hero Section — Large Title + Bidirectional Parallax

### Problem
- Title `clamp(28px, 7vw, 80px)` is too small — barely readable
- Scrolling back up does NOT restore hero opacity (one-way fade)
- Subtitle invisible

### Solution
**File: `app/globals.css`**
- `--text-hero: clamp(3rem, 9vw, 11rem)` — match reference screenshot size
- `letter-spacing: clamp(4px, 1.2vw, 12px)` — prevent overflow on mobile
- Subtitle `.sub` visible with `color: var(--muted)`, italic serif

**File: `components/HeroSection.tsx`**
- Bidirectional parallax: `opacity = Math.max(0, 1 - p * 1.2)` — this already works both ways since it's recalculated every scroll frame. Issue is likely that the hero element gets `opacity: 0` stuck. Fix: ensure the scroll handler always recalculates based on current `scrollY`, not a cached value.
- Remove any clamping that prevents opacity from returning to 1 on scroll-up.

### Performance
- `{ passive: true }` on scroll listener (already present)
- `will-change: transform, opacity` on `.hero` (already present)

## 2. Custom Cursor — Restore

### Problem
Cursor component exists (`CustomCursor.tsx`) but may not be rendering or visible.

### Solution
**File: `app/layout.tsx`** — verify `<CustomCursor />` is imported and rendered.
**File: `components/CustomCursor.tsx`** — verify:
- Dot 5px + ring 40px, LERP 0.1
- Ring grows to 70px on interactive elements (`.sb-btn`, `.dg-item`, `a`, `button`)
- `mix-blend-mode: difference`
- Touch detection: hidden on `(hover: none)` / `(pointer: coarse)`
- Ensure z-index `var(--z-cursor)` = 10000

## 3. Gallery — Remove Infinite Scroll + Better Labels

### Problem
- 51 items shown in endless scroll
- Labels show "n" instead of proper names
- Text too small

### Solution
**File: `lib/actions.ts`** — `getWorksFromFilesystem()`:
- Default title: `Artwork #${i + 1}` (not "n")
- Default idx: `${String(i + 1).padStart(3, '0')}`

**File: `app/globals.css`**:
- `.dg-label span` font-size: `15px` → `clamp(14px, 1.2vw, 18px)` — more readable
- `.dg-label small` font-size: `8px` → `10px`
- Gallery stays finite — no duplication or infinite scroll mechanics

**File: `components/GalleryItem.tsx`**:
- Ensure `work.title` and `work.idx` render properly
- `data-side` attribute for directional reveal

## 4. Image Viewer — Slow Animations + Zoom + Fullscreen

### Problem
- Framer Motion spring transitions feel jumpy
- No pinch/wheel zoom
- No true fullscreen mode
- No smooth transition between images

### Solution

**File: `components/ImageViewer.tsx`** — rewrite transitions:

#### 4a. Image switching animation
Replace Framer Motion spring with CSS-based slow transitions:
- Out: `translateX(-20%) scale(0.9) → opacity 0, blur(8px)` over `0.6s ease-out`
- In: `translateX(20%) scale(0.9) opacity 0 blur(8px) → clean` over `0.8s ease-out`
- Direction-aware: left arrow = slide left, right arrow = slide right
- Fallback: simple opacity crossfade (white fade-through) if perf is bad

#### 4b. Zoom
- **Desktop**: scroll wheel zooms image (`scale` 1x → 3x), with panning via mouse drag when zoomed
- **Mobile**: pinch-to-zoom via touch events (`touchmove` with 2 fingers calculates distance delta)
- State: `zoomLevel` (1-3), `panOffset` ({x, y})
- Reset zoom on image change

#### 4c. True Fullscreen
- Double-click: toggle `zoomLevel` between 1 and 2 (quick zoom)
- Long hold or dedicated button: `document.documentElement.requestFullscreen()` + hide all UI
- ESC or tap to exit

#### 4d. UI
- Thin line separators matching original design
- Counter: `01 / 51` bottom center
- Title: italic serif, larger (`18px` → `clamp(16px, 1.5vw, 22px)`)
- Arrows: subtle, fade in on hover area (not always visible)

### Performance
- Images use `next/image` with `priority` on current, `loading="lazy"` on others
- Preload next/prev images via hidden `<link rel="preload">`
- `will-change: transform, opacity, filter` only during active animation
- Remove `will-change` after transition settles (avoid GPU memory leak)

## 5. Contact Section

### Problem
Only "INSTAGRAM" link, no other contacts.

### Solution
**File: `app/page.tsx`** — contact section:
- Instagram link (from settings)
- Email link (add `contactEmail` to Settings type if not present)
- Minimal layout: centered, stacked links with hover underline animation
- All text editable from admin panel

## 6. Footer + Secret Admin Entry

### Problem
No secret admin entry. Footer barely visible.

### Solution
**File: `app/page.tsx`** + new client component `components/Footer.tsx`:
- `© cyberbabyangll 2026` — `user-select: none`
- **Triple-click on © text** → prompt for password
- Password: `love` (hardcoded constant, NOT in env — it's a simple easter egg, not real security)
- On correct password: show admin overlay with `clip-path: circle()` animation
- On wrong password: subtle shake, no feedback message

### Implementation
```tsx
// Footer.tsx - client component
const ADMIN_PASS = "love";
let clickCount = 0;
let clickTimer: NodeJS.Timeout;

function handleFooterClick() {
  clickCount++;
  clearTimeout(clickTimer);
  if (clickCount === 3) {
    clickCount = 0;
    const pass = prompt(""); // blank prompt, no hint
    if (pass === ADMIN_PASS) setShowAdmin(true);
  }
  clickTimer = setTimeout(() => { clickCount = 0; }, 400);
}
```

## 7. Admin Panel Overlay

### Problem
Admin panel is only on `/panel` route. Not accessible as overlay.

### Solution
**New file: `components/AdminOverlay.tsx`** — client component:
- Wraps existing `AdminPanel` component
- Opens via `clip-path: circle(0% at 50% 100%)` → `circle(150% at 50% 100%)`
- Close button top-right
- Receives `works` and `settings` as props (passed from page.tsx server component)
- Live preview: color changes apply CSS vars in real-time via `document.documentElement.style.setProperty()`
- All existing admin features: CRUD works, colors, palette generator, shader editor, site info

### State flow
```
Footer triple-click → prompt("") → "love" →
  setShowAdmin(true) → <AdminOverlay open={true} /> →
  clip-path animation → full admin UI
```

## 8. Scroll & Transitions Polish

### Smooth scroll
- Lenis already configured in `SmoothScroll.tsx` — verify it works
- Nav links use `lenis.scrollTo(element)` — already implemented

### Scroll reveal
- `.ns-reveal` with IntersectionObserver — already working
- Ensure items already in viewport on load get `.in` class immediately
- Stagger: each item gets `transition-delay: ${index * 0.05}s` (max 0.5s)

### Section transitions
- Each section has `background: var(--bg)` — content "covers" the orb as you scroll
- Transitions between sections feel natural due to the background overlap

## 9. Performance & Adaptivity

### Mobile optimization
- **Touch targets**: all buttons min 44x44px
- **Font sizes**: never below 12px on mobile
- **Images**: `next/image` with `sizes="(max-width: 980px) 100vw, 50vw"` — serves appropriate resolution
- **Orb shader**: on mobile, reduce resolution by checking `window.devicePixelRatio` and capping at 1.0 for older devices
- **Cursor**: hidden on touch devices via `@media (pointer: coarse)`
- **Grain overlay**: reduce opacity on mobile (0.02 instead of 0.04) or disable animated grain on older devices

### Older device performance
- **NeonOrb.tsx**: detect low-end devices via `navigator.hardwareConcurrency <= 4` or `navigator.deviceMemory <= 4`
  - Low-end: disable orb entirely, show static radial gradient fallback
  - Medium: reduce FBM octaves from 4 → 2, lower resolution
- **Animations**: respect `prefers-reduced-motion: reduce` — disable blur transitions, simplify scroll reveal to opacity-only
- **Image loading**: progressive JPEG/WebP, blur placeholder via `next/image` `blurDataURL`

### Lighthouse targets
- LCP < 2.5s (hero text + orb)
- CLS < 0.1 (all images have aspect-ratio set)
- FID < 100ms (no heavy JS on main thread during load)

## 10. Files to Create/Modify

| File | Action | Description |
|------|--------|-------------|
| `app/globals.css` | Modify | Hero font size, label sizes, viewer transitions, mobile tweaks |
| `components/HeroSection.tsx` | Modify | Bidirectional parallax, larger title |
| `components/ImageViewer.tsx` | Rewrite | CSS transitions, zoom, fullscreen, preloading |
| `components/Gallery.tsx` | Modify | Remove infinite scroll, stagger delays |
| `components/GalleryItem.tsx` | Modify | Better labels, micro-interactions |
| `components/Footer.tsx` | Create | Triple-click admin entry |
| `components/AdminOverlay.tsx` | Create | Overlay wrapper for AdminPanel |
| `components/CustomCursor.tsx` | Verify | Ensure rendering and LERP working |
| `components/NeonOrb.tsx` | Modify | Low-end device detection, mobile perf |
| `lib/actions.ts` | Modify | Default titles "Artwork #N" |
| `lib/types.ts` | Modify | Add contactEmail to Settings if needed |
| `app/page.tsx` | Modify | Footer component, AdminOverlay, contact section |
| `app/layout.tsx` | Verify | CustomCursor rendered |

## 11. Out of Scope
- Sound toggle
- ShaderGradient (replaced by raw GLSL orb)
- New font additions
- Payload CMS schema changes (use existing fields)
- PWA / offline support
