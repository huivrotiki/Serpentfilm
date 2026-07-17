"use client";

import { ShaderGradientCanvas, ShaderGradient } from "@shadergradient/react";
import type { ShaderGradientConfig } from "@/lib/types";
import { DEFAULT_SHADER_CONFIG } from "@/lib/constants";

interface OrbCanvasProps {
  shaderConfig?: ShaderGradientConfig;
}

function OrbCanvas({ shaderConfig }: OrbCanvasProps) {
  const cfg = { ...DEFAULT_SHADER_CONFIG, ...shaderConfig };

  return (
    <ShaderGradientCanvas
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        zIndex: 0,
        pointerEvents: "none",
      }}
      fov={cfg.fov}
      pixelDensity={cfg.pixelDensity}
    >
      <ShaderGradient
        animate={cfg.animate}
        brightness={cfg.brightness}
        cAzimuthAngle={cfg.cAzimuthAngle}
        cDistance={cfg.cDistance}
        cPolarAngle={cfg.cPolarAngle}
        cameraZoom={cfg.cameraZoom}
        color1={cfg.color1}
        color2={cfg.color2}
        color3={cfg.color3}
        envPreset={cfg.envPreset}
        grain={cfg.grain}
        lightType={cfg.lightType}
        positionX={cfg.positionX}
        positionY={cfg.positionY}
        positionZ={cfg.positionZ}
        range={cfg.range}
        rangeEnd={cfg.rangeEnd}
        rangeStart={cfg.rangeStart}
        reflection={cfg.reflection}
        rotationX={cfg.rotationX}
        rotationY={cfg.rotationY}
        rotationZ={cfg.rotationZ}
        shader={cfg.shader}
        type={cfg.type}
        uAmplitude={cfg.uAmplitude}
        uDensity={cfg.uDensity}
        uFrequency={cfg.uFrequency}
        uSpeed={cfg.uSpeed}
        uStrength={cfg.uStrength}
        uTime={cfg.uTime}
        wireframe={cfg.wireframe}
        zoomOut={cfg.zoomOut}
      />
    </ShaderGradientCanvas>
  );
}

export default OrbCanvas;
