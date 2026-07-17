import type { GlobalConfig } from 'payload'

export const Settings: GlobalConfig = {
  slug: 'settings',
  label: 'Site Settings',
  admin: {
    group: 'Settings',
  },
  fields: [
    {
      name: 'artistName',
      type: 'text',
      defaultValue: 'cyberbabyangll',
    },
    {
      name: 'subtitle',
      type: 'text',
      defaultValue: 'drawings · paintings · visions',
    },
    {
      name: 'aboutHeading',
      type: 'text',
      defaultValue: 'About',
    },
    {
      name: 'aboutText',
      type: 'textarea',
    },
    {
      name: 'instagramUrl',
      type: 'text',
    },
    {
      name: 'emailAddress',
      type: 'text',
      admin: { description: 'Contact email address (shown in contact section)' },
    },
    {
      name: 'theme',
      type: 'select',
      defaultValue: 'dark',
      options: [
        { label: 'Dark', value: 'dark' },
        { label: 'Light', value: 'light' },
        { label: 'Custom', value: 'custom' },
      ],
    },
    {
      name: 'colors',
      type: 'group',
      fields: [
        { name: 'bg', type: 'text', defaultValue: '#050505' },
        { name: 'fg', type: 'text', defaultValue: '#e8e4df' },
        { name: 'accent', type: 'text', defaultValue: '#c4b5a4' },
        { name: 'orb', type: 'text', defaultValue: '#ffffff' },
      ],
    },
    {
      name: 'noise',
      type: 'number',
      defaultValue: 0.18,
      min: 0,
      max: 0.5,
      admin: { step: 0.01 },
    },
    // ── ShaderGradient Sphere Settings ──
    {
      name: 'shaderGradient',
      type: 'group',
      label: 'Shader Gradient (Sphere)',
      admin: {
        description: 'Configure the background 3D sphere. See shadergradient.co for visual editor.',
      },
      fields: [
        { name: 'animate', type: 'select', defaultValue: 'on', options: [{ label: 'On', value: 'on' }, { label: 'Off', value: 'off' }] },
        { name: 'type', type: 'select', defaultValue: 'sphere', options: [{ label: 'Sphere', value: 'sphere' }, { label: 'Plane', value: 'plane' }, { label: 'Water Plane', value: 'waterPlane' }] },
        { name: 'shader', type: 'select', defaultValue: 'defaults', options: [{ label: 'Defaults', value: 'defaults' }, { label: 'Position Mix', value: 'positionMix' }, { label: 'Hole Light', value: 'holeLight' }, { label: 'Comet', value: 'comet' }, { label: 'Snake Light', value: 'snakeLight' }] },
        // Colors
        { name: 'color1', type: 'text', defaultValue: '#fcfffd', admin: { description: 'Primary color (hex)' } },
        { name: 'color2', type: 'text', defaultValue: '#dbba95', admin: { description: 'Secondary color (hex)' } },
        { name: 'color3', type: 'text', defaultValue: '#d0bce1', admin: { description: 'Tertiary color (hex)' } },
        // Environment
        { name: 'envPreset', type: 'select', defaultValue: 'city', options: [{ label: 'City', value: 'city' }, { label: 'Dawn', value: 'dawn' }, { label: 'Lobby', value: 'lobby' }] },
        { name: 'lightType', type: 'select', defaultValue: '3d', options: [{ label: '3D', value: '3d' }, { label: 'Environment', value: 'env' }] },
        { name: 'brightness', type: 'number', defaultValue: 2, admin: { step: 0.1 } },
        { name: 'grain', type: 'select', defaultValue: 'on', options: [{ label: 'On', value: 'on' }, { label: 'Off', value: 'off' }] },
        // Camera
        { name: 'cAzimuthAngle', type: 'number', defaultValue: 180, admin: { step: 1 } },
        { name: 'cPolarAngle', type: 'number', defaultValue: 90, admin: { step: 1 } },
        { name: 'cDistance', type: 'number', defaultValue: 3.6, admin: { step: 0.1 } },
        { name: 'cameraZoom', type: 'number', defaultValue: 1, admin: { step: 0.1 } },
        { name: 'fov', type: 'number', defaultValue: 50, admin: { step: 1 } },
        { name: 'pixelDensity', type: 'number', defaultValue: 1.4, admin: { step: 0.1 } },
        // Position
        { name: 'positionX', type: 'number', defaultValue: -1.4, admin: { step: 0.1 } },
        { name: 'positionY', type: 'number', defaultValue: 0, admin: { step: 0.1 } },
        { name: 'positionZ', type: 'number', defaultValue: 0, admin: { step: 0.1 } },
        // Rotation
        { name: 'rotationX', type: 'number', defaultValue: 0, admin: { step: 1 } },
        { name: 'rotationY', type: 'number', defaultValue: 10, admin: { step: 1 } },
        { name: 'rotationZ', type: 'number', defaultValue: 50, admin: { step: 1 } },
        // Noise / Deformation
        { name: 'uAmplitude', type: 'number', defaultValue: 0, admin: { step: 0.1, description: 'Deformation amplitude' } },
        { name: 'uDensity', type: 'number', defaultValue: 2.9, admin: { step: 0.1, description: 'Noise density' } },
        { name: 'uFrequency', type: 'number', defaultValue: 5.5, admin: { step: 0.1, description: 'Noise frequency' } },
        { name: 'uSpeed', type: 'number', defaultValue: 0.5, admin: { step: 0.01, description: 'Animation speed' } },
        { name: 'uStrength', type: 'number', defaultValue: 1.1, admin: { step: 0.1, description: 'Deformation strength' } },
        { name: 'uTime', type: 'number', defaultValue: 0, admin: { step: 0.1, description: 'Time offset' } },
        // Range
        { name: 'range', type: 'select', defaultValue: 'disabled', options: [{ label: 'Enabled', value: 'enabled' }, { label: 'Disabled', value: 'disabled' }] },
        { name: 'rangeStart', type: 'number', defaultValue: 3.1, admin: { step: 0.1 } },
        { name: 'rangeEnd', type: 'number', defaultValue: 40, admin: { step: 0.1 } },
        { name: 'reflection', type: 'number', defaultValue: 0.1, admin: { step: 0.1 } },
        // Toggles
        { name: 'wireframe', type: 'checkbox', defaultValue: false },
        { name: 'zoomOut', type: 'checkbox', defaultValue: false },
      ],
    },
  ],
}
