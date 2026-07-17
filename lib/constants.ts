import type { Colors, ShaderGradientConfig } from './types';

export const DEFAULT_COLORS: Colors = {
  bg: '#050505',
  fg: '#e8e4df',
  accent: '#c4b5a4',
  orb: '#ffffff',
};

export const LIGHT_COLORS: Colors = {
  bg: '#f5f0eb',
  fg: '#1a1a1a',
  accent: '#8b7355',
  orb: '#000000',
};

export const DEFAULT_NOISE = 0.18;
export const ADM_PASS = 'love';

/** Default ShaderGradient config — matches the user's preferred sphere preset */
export const DEFAULT_SHADER_CONFIG: ShaderGradientConfig = {
  animate: "on",
  brightness: 2,
  cAzimuthAngle: 180,
  cDistance: 3.6,
  cPolarAngle: 90,
  cameraZoom: 1,
  color1: "#fcfffd",
  color2: "#dbba95",
  color3: "#d0bce1",
  envPreset: "city",
  grain: "on",
  lightType: "3d",
  pixelDensity: 1.4,
  fov: 50,
  positionX: -1.4,
  positionY: 0,
  positionZ: 0,
  range: "disabled",
  rangeEnd: 40,
  rangeStart: 3.1,
  reflection: 0.1,
  rotationX: 0,
  rotationY: 10,
  rotationZ: 50,
  shader: "defaults",
  type: "sphere",
  uAmplitude: 0,
  uDensity: 2.9,
  uFrequency: 5.5,
  uSpeed: 0.5,
  uStrength: 1.1,
  uTime: 0,
  wireframe: false,
  zoomOut: false,
};
