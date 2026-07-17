"use client";

import dynamic from "next/dynamic";
import type { ShaderGradientConfig } from "@/lib/types";

// Dynamic import with SSR disabled — Three.js / R3F require browser APIs
const OrbCanvas = dynamic(() => import("./OrbShader"), {
  ssr: false,
  loading: () => null,
});

interface OrbBackgroundProps {
  shaderConfig?: ShaderGradientConfig;
}

export function OrbBackground({ shaderConfig }: OrbBackgroundProps) {
  return (
    <div className="orb-bg">
      <OrbCanvas shaderConfig={shaderConfig} />
    </div>
  );
}
