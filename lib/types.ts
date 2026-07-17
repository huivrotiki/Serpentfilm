/** Frontend Work type — consumed by Gallery, GalleryItem, ImageViewer */
export interface Work {
  id: string;
  src: string;
  srcHires: string;
  title: string;
  idx: string;
  series: string;
  visible: boolean;
  year: string;
  medium: string;
  dimensions: string;
  bentoClass: string;
  sortOrder: number;
}

export interface Colors {
  bg: string;
  fg: string;
  accent: string;
  orb: string;
}

/** ShaderGradient sphere configuration — all props from shadergradient.co */
export interface ShaderGradientConfig {
  animate: "on" | "off";
  brightness: number;
  cAzimuthAngle: number;
  cDistance: number;
  cPolarAngle: number;
  cameraZoom: number;
  color1: string;
  color2: string;
  color3: string;
  envPreset: "city" | "dawn" | "lobby";
  grain: "on" | "off";
  lightType: "3d" | "env";
  pixelDensity: number;
  fov: number;
  positionX: number;
  positionY: number;
  positionZ: number;
  range: "enabled" | "disabled";
  rangeEnd: number;
  rangeStart: number;
  reflection: number;
  rotationX: number;
  rotationY: number;
  rotationZ: number;
  shader: "defaults" | "positionMix" | "holeLight" | "comet" | "snakeLight";
  type: "sphere" | "plane" | "waterPlane";
  uAmplitude: number;
  uDensity: number;
  uFrequency: number;
  uSpeed: number;
  uStrength: number;
  uTime: number;
  wireframe: boolean;
  zoomOut: boolean;
}

export interface Settings {
  artistName: string;
  subtitle: string;
  aboutHeading: string;
  aboutText: string;
  instagramUrl: string;
  emailAddress: string;
  colors: Colors;
  noise: number;
  theme: "dark" | "light" | "custom";
  shaderGradient: ShaderGradientConfig;
}
