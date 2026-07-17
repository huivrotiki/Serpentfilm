"use client";

import dynamic from "next/dynamic";
import type { Colors } from "@/lib/types";

// Dynamic import with SSR disabled — Three.js requires browser APIs
const NeonOrb = dynamic(() => import("./NeonOrb"), {
  ssr: false,
  loading: () => null,
});

interface OrbBackgroundProps {
  colors?: Colors;
  noise?: number;
}

/**
 * OrbBackground — wrapper with dynamic import for the GLSL neon orb.
 *
 * Now uses custom simplex-noise shader (original design) instead of
 * ShaderGradient library sphere. The orb-bg div is styled as fixed
 * fullscreen at z-index: 0 via globals.css.
 */
export function OrbBackground({ colors, noise }: OrbBackgroundProps) {
  return (
    <NeonOrb
      bgColor={colors?.bg}
      orbColor={colors?.orb}
      noiseVal={noise}
    />
  );
}
