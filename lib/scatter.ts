/**
 * Organic Scattered Layout Algorithm
 *
 * Places gallery items in an organic, scattered pattern inspired by
 * thewayofcode.com/gallery. Uses a virtual grid with jitter for
 * natural-looking placement, with collision detection to prevent overlaps.
 *
 * Key feature: produces a "tileable" layout — the last row's spacing
 * matches the first row's, enabling Lenis infinite scroll without
 * visible seams.
 */

export interface ScatterPosition {
  left: number;   // percentage of container width (0–100)
  top: number;    // pixels from container top
  width: number;  // percentage of container width
}

export interface ScatterResult {
  positions: ScatterPosition[];
  totalHeight: number; // total container height in px
}

interface Rect {
  x: number;      // px
  y: number;      // px
  w: number;      // px
  h: number;      // px
}

// Seeded PRNG for deterministic layout (same data → same layout)
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SCATTER_CONFIG = {
  // Virtual grid
  cols: 5,
  rowHeight: 450,       // base row height in px

  // Jitter range
  jitterX: 4,           // ±% of container width
  jitterY: 80,          // ±px vertical offset

  // Item size range (% of container width)
  sizes: [16, 20, 24, 28, 34, 40],

  // Size distribution weights (favor medium sizes)
  sizeWeights: [1, 2, 3, 3, 2, 1],

  // Collision
  minGap: 40,           // minimum px gap between items

  // Tiling margin: extra space at top and bottom for seamless loop
  tileMargin: 120,      // px
};

/**
 * Pick a weighted random size from the sizes array
 */
function pickSize(rand: () => number): number {
  const { sizes, sizeWeights } = SCATTER_CONFIG;
  const totalWeight = sizeWeights.reduce((a, b) => a + b, 0);
  let r = rand() * totalWeight;
  for (let i = 0; i < sizes.length; i++) {
    r -= sizeWeights[i];
    if (r <= 0) return sizes[i];
  }
  return sizes[Math.floor(sizes.length / 2)];
}

/**
 * Snake-pattern column assignment:
 * Row 0: left → right (0, 1, 2, 3, 4)
 * Row 1: right → left (4, 3, 2, 1, 0)
 * Creates a natural zigzag flow
 */
function snakeCol(index: number, cols: number): number {
  const row = Math.floor(index / cols);
  const colInRow = index % cols;
  return row % 2 === 0 ? colInRow : cols - 1 - colInRow;
}

/**
 * Check if two rectangles overlap (with gap)
 */
function overlaps(a: Rect, b: Rect, gap: number): boolean {
  return !(
    a.x + a.w + gap <= b.x ||
    b.x + b.w + gap <= a.x ||
    a.y + a.h + gap <= b.y ||
    b.y + b.h + gap <= a.y
  );
}

/**
 * Main scatter algorithm
 *
 * @param count - Number of items to place
 * @param containerWidth - Container width in px (for collision detection)
 * @param seed - Random seed (use stable value like sum of work IDs)
 * @returns ScatterResult with positions and totalHeight
 */
export function calculateScatter(
  count: number,
  containerWidth: number,
  seed: number = 42,
): ScatterResult {
  if (count === 0) return { positions: [], totalHeight: 0 };

  const rand = mulberry32(seed);
  const { cols, rowHeight, jitterX, jitterY, minGap, tileMargin } =
    SCATTER_CONFIG;

  const colWidth = 100 / cols; // percentage per column
  const placed: Rect[] = [];
  const positions: ScatterPosition[] = [];

  for (let i = 0; i < count; i++) {
    const col = snakeCol(i, cols);
    const row = Math.floor(i / cols);
    const itemWidth = pickSize(rand);

    // Base position (center of virtual grid cell)
    let baseLeft = col * colWidth + (colWidth - itemWidth) / 2;
    let baseTop = tileMargin + row * rowHeight;

    // Apply jitter
    baseLeft += (rand() - 0.5) * 2 * jitterX;
    baseTop += (rand() - 0.5) * 2 * jitterY;

    // Clamp left to stay within container (with 2% padding)
    baseLeft = Math.max(2, Math.min(baseLeft, 98 - itemWidth));

    // Estimate item height (assuming ~4:3 aspect ratio for collision)
    const itemWidthPx = (itemWidth / 100) * containerWidth;
    const itemHeightPx = itemWidthPx * (0.7 + rand() * 0.5); // varied aspect ratios

    // Collision detection: shift down until no overlap
    const rect: Rect = {
      x: (baseLeft / 100) * containerWidth,
      y: baseTop,
      w: itemWidthPx,
      h: itemHeightPx,
    };

    let attempts = 0;
    while (attempts < 20) {
      const hasCollision = placed.some((p) => overlaps(rect, p, minGap));
      if (!hasCollision) break;
      rect.y += 60; // shift down 60px and retry
      attempts++;
    }

    placed.push({ ...rect });

    positions.push({
      left: (rect.x / containerWidth) * 100,
      top: rect.y,
      width: itemWidth,
    });
  }

  // Calculate total height (max bottom edge + tile margin)
  const maxBottom = placed.reduce(
    (max, r) => Math.max(max, r.y + r.h),
    0,
  );
  const totalHeight = maxBottom + tileMargin;

  return { positions, totalHeight };
}

/**
 * Generate a stable seed from work IDs
 * Same data always produces same layout
 */
export function seedFromIds(ids: string[]): number {
  let hash = 0;
  const str = ids.join(",");
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash + char) | 0;
  }
  return Math.abs(hash);
}
