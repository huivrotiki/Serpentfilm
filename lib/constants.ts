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
export const ADM_PASS = 'cryngelove';

/** Default ShaderGradient config — matches the user's preferred sphere preset */
export const DEFAULT_SHADER_CONFIG: ShaderGradientConfig = {
  animate: "on",
  brightness: 2.3,
  cAzimuthAngle: -332,
  cDistance: 18.4,
  cPolarAngle: 80,
  cameraZoom: 0.6,
  color1: "#ffede3",
  color2: "#fffeed",
  color3: "#f0f2ff",
  envPreset: "city",
  grain: "off",
  lightType: "3d",
  pixelDensity: 0.4,
  fov: 50,
  positionX: -1.4,
  positionY: 0,
  positionZ: 0,
  range: "enabled",
  rangeEnd: 40,
  rangeStart: 3.1,
  reflection: 0.1,
  rotationX: 0,
  rotationY: 10,
  rotationZ: 50,
  shader: "defaults",
  type: "sphere",
  uAmplitude: 7,
  uDensity: 6.3,
  uFrequency: 5.5,
  uSpeed: 0.2,
  uStrength: 1.2,
  uTime: 3.1,
  wireframe: false,
  zoomOut: false,
};
