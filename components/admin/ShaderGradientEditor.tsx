"use client";

import { useState, useCallback } from "react";
import type { ShaderGradientConfig } from "@/lib/types";
import { DEFAULT_SHADER_CONFIG } from "@/lib/constants";

/* ─── Props ─────────────────────────────────────────────────────── */

interface ShaderGradientEditorProps {
  config: ShaderGradientConfig;
  onChange: (config: ShaderGradientConfig) => void;
}

/* ─── Presets ────────────────────────────────────────────────────── */

const PRESETS: Record<string, ShaderGradientConfig> = {
  "Dark Romantic": { ...DEFAULT_SHADER_CONFIG },

  "Ethereal Mist": {
    ...DEFAULT_SHADER_CONFIG,
    color1: "#e0f0ff",
    color2: "#c8d8e8",
    color3: "#f0e8ff",
    brightness: 3.5,
    envPreset: "dawn",
    uAmplitude: 0.3,
    uDensity: 1.2,
    uFrequency: 2.0,
    uSpeed: 0.2,
    uStrength: 0.4,
    grain: "off",
    cDistance: 4.5,
    cPolarAngle: 70,
  },

  "Warm Glow": {
    ...DEFAULT_SHADER_CONFIG,
    color1: "#ff9f43",
    color2: "#ee5a24",
    color3: "#f8c291",
    brightness: 5,
    uAmplitude: 1.5,
    uDensity: 3.5,
    uFrequency: 4.0,
    uSpeed: 0.4,
    uStrength: 2.0,
    envPreset: "city",
    lightType: "3d",
  },

  "Cool Nebula": {
    ...DEFAULT_SHADER_CONFIG,
    color1: "#6c5ce7",
    color2: "#0984e3",
    color3: "#a29bfe",
    brightness: 2.5,
    uAmplitude: 2.0,
    uDensity: 4.0,
    uFrequency: 7.0,
    uSpeed: 0.3,
    uStrength: 2.5,
    envPreset: "lobby",
    grain: "on",
  },

  Minimal: {
    ...DEFAULT_SHADER_CONFIG,
    color1: "#ffffff",
    color2: "#cccccc",
    color3: "#999999",
    brightness: 4,
    uAmplitude: 0,
    uDensity: 1.0,
    uFrequency: 0,
    uSpeed: 0,
    uStrength: 0,
    grain: "off",
    envPreset: "dawn",
    lightType: "env",
  },
};

/* ─── Inline Styles ─────────────────────────────────────────────── */

const s = {
  root: {
    fontFamily: "'Syne', sans-serif",
    color: "#ccc",
    fontSize: 13,
  } as React.CSSProperties,

  section: {
    borderBottom: "1px solid #1a1a1a",
    marginBottom: 0,
  } as React.CSSProperties,

  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 0",
    cursor: "pointer",
    userSelect: "none" as const,
    color: "#e8e4df",
    fontSize: 13,
    fontWeight: 600,
    letterSpacing: "0.04em",
    textTransform: "uppercase" as const,
  } as React.CSSProperties,

  sectionBody: {
    padding: "0 0 12px",
    display: "flex",
    flexDirection: "column" as const,
    gap: 8,
  } as React.CSSProperties,

  row: {
    display: "flex",
    alignItems: "center",
    gap: 8,
  } as React.CSSProperties,

  label: {
    width: 120,
    flexShrink: 0,
    color: "#6b6560",
    fontSize: 12,
  } as React.CSSProperties,

  range: {
    flex: 1,
    accentColor: "#c4b5a4",
    height: 4,
    background: "#1a1a1a",
    cursor: "pointer",
  } as React.CSSProperties,

  numDisplay: {
    width: 52,
    textAlign: "right" as const,
    fontSize: 12,
    color: "#e8e4df",
    background: "#111",
    border: "1px solid #1a1a1a",
    borderRadius: 4,
    padding: "3px 6px",
    fontFamily: "monospace",
  } as React.CSSProperties,

  colorInput: {
    width: 36,
    height: 28,
    border: "1px solid #1a1a1a",
    borderRadius: 4,
    background: "none",
    cursor: "pointer",
    padding: 0,
  } as React.CSSProperties,

  colorHex: {
    fontSize: 12,
    color: "#6b6560",
    fontFamily: "monospace",
    width: 72,
  } as React.CSSProperties,

  select: {
    flex: 1,
    background: "#111",
    color: "#e8e4df",
    border: "1px solid #1a1a1a",
    borderRadius: 4,
    padding: "4px 8px",
    fontSize: 12,
    cursor: "pointer",
  } as React.CSSProperties,

  toggle: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    cursor: "pointer",
  } as React.CSSProperties,

  toggleDot: (active: boolean) =>
    ({
      width: 32,
      height: 18,
      borderRadius: 9,
      background: active ? "#c4b5a4" : "#1a1a1a",
      position: "relative" as const,
      transition: "background 0.2s",
      border: "1px solid #333",
      flexShrink: 0,
    }) as React.CSSProperties,

  toggleKnob: (active: boolean) =>
    ({
      width: 14,
      height: 14,
      borderRadius: "50%",
      background: "#e8e4df",
      position: "absolute" as const,
      top: 1,
      left: active ? 16 : 1,
      transition: "left 0.2s",
    }) as React.CSSProperties,

  presetBar: {
    display: "flex",
    flexWrap: "wrap" as const,
    gap: 6,
    padding: "8px 0 12px",
  } as React.CSSProperties,

  presetBtn: (active: boolean) =>
    ({
      padding: "5px 12px",
      fontSize: 11,
      borderRadius: 4,
      border: active ? "1px solid #c4b5a4" : "1px solid #1a1a1a",
      background: active ? "#1a1714" : "#0e0e0e",
      color: active ? "#c4b5a4" : "#6b6560",
      cursor: "pointer",
      transition: "all 0.15s",
    }) as React.CSSProperties,

  urlRow: {
    display: "flex",
    gap: 6,
    padding: "0 0 12px",
  } as React.CSSProperties,

  urlInput: {
    flex: 1,
    background: "#111",
    color: "#e8e4df",
    border: "1px solid #1a1a1a",
    borderRadius: 4,
    padding: "6px 8px",
    fontSize: 12,
    fontFamily: "monospace",
  } as React.CSSProperties,

  urlBtn: {
    padding: "6px 14px",
    background: "#c4b5a4",
    color: "#0a0a0a",
    border: "none",
    borderRadius: 4,
    fontSize: 12,
    fontWeight: 600,
    cursor: "pointer",
  } as React.CSSProperties,

  chevron: (open: boolean) =>
    ({
      transition: "transform 0.2s",
      transform: open ? "rotate(90deg)" : "rotate(0deg)",
      fontSize: 11,
      color: "#6b6560",
    }) as React.CSSProperties,
} as const;

/* ─── URL Parser ────────────────────────────────────────────────── */

function parseShaderUrl(url: string): Partial<ShaderGradientConfig> {
  let params: URLSearchParams;
  try {
    params = new URL(url).searchParams;
  } catch {
    // Fallback: treat as raw query string
    const idx = url.indexOf("?");
    if (idx === -1) return {};
    params = new URLSearchParams(url.slice(idx));
  }

  const result: Partial<ShaderGradientConfig> = {};

  const strings: (keyof ShaderGradientConfig)[] = [
    "color1",
    "color2",
    "color3",
    "envPreset",
    "lightType",
    "shader",
    "type",
    "animate",
    "grain",
    "range",
  ];

  const numbers: (keyof ShaderGradientConfig)[] = [
    "brightness",
    "cAzimuthAngle",
    "cDistance",
    "cPolarAngle",
    "cameraZoom",
    "fov",
    "pixelDensity",
    "positionX",
    "positionY",
    "positionZ",
    "rangeEnd",
    "rangeStart",
    "reflection",
    "rotationX",
    "rotationY",
    "rotationZ",
    "uAmplitude",
    "uDensity",
    "uFrequency",
    "uSpeed",
    "uStrength",
    "uTime",
  ];

  const booleans: (keyof ShaderGradientConfig)[] = ["wireframe", "zoomOut"];

  for (const key of strings) {
    const v = params.get(key);
    if (v != null) {
      // Color values from URL may lack '#'
      if (key.startsWith("color") && !v.startsWith("#")) {
        (result as Record<string, unknown>)[key] = `#${v}`;
      } else {
        (result as Record<string, unknown>)[key] = v;
      }
    }
  }

  for (const key of numbers) {
    const v = params.get(key);
    if (v != null) {
      const n = parseFloat(v);
      if (!isNaN(n)) {
        (result as Record<string, unknown>)[key] = n;
      }
    }
  }

  for (const key of booleans) {
    const v = params.get(key);
    if (v != null) {
      (result as Record<string, unknown>)[key] = v === "true";
    }
  }

  return result;
}

/* ─── Sub-components ────────────────────────────────────────────── */

function Section({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={s.section}>
      <div style={s.sectionHeader} onClick={() => setOpen((o) => !o)}>
        <span>{title}</span>
        <span style={s.chevron(open)}>&#9654;</span>
      </div>
      {open && <div style={s.sectionBody}>{children}</div>}
    </div>
  );
}

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <div style={s.row}>
      <span style={s.label}>{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={s.range}
      />
      <span style={s.numDisplay}>{value}</span>
    </div>
  );
}

function ColorRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div style={s.row}>
      <span style={s.label}>{label}</span>
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={s.colorInput}
      />
      <span style={s.colorHex}>{value}</span>
    </div>
  );
}

function SelectRow<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: T[];
  onChange: (v: T) => void;
}) {
  return (
    <div style={s.row}>
      <span style={s.label}>{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        style={s.select}
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}

function ToggleRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div style={s.row}>
      <span style={s.label}>{label}</span>
      <div style={s.toggle} onClick={() => onChange(!value)}>
        <div style={s.toggleDot(value)}>
          <div style={s.toggleKnob(value)} />
        </div>
        <span style={{ fontSize: 12, color: value ? "#e8e4df" : "#6b6560" }}>
          {value ? "on" : "off"}
        </span>
      </div>
    </div>
  );
}

function OnOffRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: "on" | "off";
  onChange: (v: "on" | "off") => void;
}) {
  const active = value === "on";
  return (
    <div style={s.row}>
      <span style={s.label}>{label}</span>
      <div style={s.toggle} onClick={() => onChange(active ? "off" : "on")}>
        <div style={s.toggleDot(active)}>
          <div style={s.toggleKnob(active)} />
        </div>
        <span style={{ fontSize: 12, color: active ? "#e8e4df" : "#6b6560" }}>
          {value}
        </span>
      </div>
    </div>
  );
}

/* ─── Main Component ────────────────────────────────────────────── */

export default function ShaderGradientEditor({
  config,
  onChange,
}: ShaderGradientEditorProps) {
  const [importUrl, setImportUrl] = useState("");

  const set = useCallback(
    <K extends keyof ShaderGradientConfig>(
      key: K,
      value: ShaderGradientConfig[K]
    ) => {
      onChange({ ...config, [key]: value });
    },
    [config, onChange]
  );

  const applyPreset = useCallback(
    (name: string) => {
      const preset = PRESETS[name];
      if (preset) onChange({ ...preset });
    },
    [onChange]
  );

  const handleImport = useCallback(() => {
    if (!importUrl.trim()) return;
    const parsed = parseShaderUrl(importUrl.trim());
    if (Object.keys(parsed).length > 0) {
      onChange({ ...config, ...parsed });
      setImportUrl("");
    }
  }, [importUrl, config, onChange]);

  const activePreset = Object.entries(PRESETS).find(
    ([, preset]) => JSON.stringify(preset) === JSON.stringify(config)
  )?.[0];

  return (
    <div style={s.root}>
      {/* ── Presets ── */}
      <Section title="Presets" defaultOpen>
        <div style={s.presetBar}>
          {Object.keys(PRESETS).map((name) => (
            <button
              key={name}
              onClick={() => applyPreset(name)}
              style={s.presetBtn(activePreset === name)}
            >
              {name}
            </button>
          ))}
        </div>
      </Section>

      {/* ── URL Import ── */}
      <Section title="Import from URL">
        <div style={s.urlRow}>
          <input
            type="text"
            placeholder="https://shadergradient.co/customize?..."
            value={importUrl}
            onChange={(e) => setImportUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleImport()}
            style={s.urlInput}
          />
          <button onClick={handleImport} style={s.urlBtn}>
            Apply
          </button>
        </div>
      </Section>

      {/* ── Colors ── */}
      <Section title="Colors" defaultOpen>
        <ColorRow
          label="Color 1"
          value={config.color1}
          onChange={(v) => set("color1", v)}
        />
        <ColorRow
          label="Color 2"
          value={config.color2}
          onChange={(v) => set("color2", v)}
        />
        <ColorRow
          label="Color 3"
          value={config.color3}
          onChange={(v) => set("color3", v)}
        />
      </Section>

      {/* ── Camera ── */}
      <Section title="Camera">
        <SliderRow
          label="Azimuth"
          value={config.cAzimuthAngle}
          min={-360}
          max={360}
          step={1}
          onChange={(v) => set("cAzimuthAngle", v)}
        />
        <SliderRow
          label="Polar"
          value={config.cPolarAngle}
          min={0}
          max={180}
          step={1}
          onChange={(v) => set("cPolarAngle", v)}
        />
        <SliderRow
          label="Distance"
          value={config.cDistance}
          min={0}
          max={50}
          step={0.1}
          onChange={(v) => set("cDistance", v)}
        />
        <SliderRow
          label="Zoom"
          value={config.cameraZoom}
          min={0}
          max={5}
          step={0.1}
          onChange={(v) => set("cameraZoom", v)}
        />
        <SliderRow
          label="FOV"
          value={config.fov}
          min={10}
          max={120}
          step={1}
          onChange={(v) => set("fov", v)}
        />
      </Section>

      {/* ── Noise / Deformation ── */}
      <Section title="Noise / Deformation">
        <SliderRow
          label="Amplitude"
          value={config.uAmplitude}
          min={0}
          max={20}
          step={0.1}
          onChange={(v) => set("uAmplitude", v)}
        />
        <SliderRow
          label="Density"
          value={config.uDensity}
          min={0}
          max={10}
          step={0.1}
          onChange={(v) => set("uDensity", v)}
        />
        <SliderRow
          label="Frequency"
          value={config.uFrequency}
          min={0}
          max={10}
          step={0.1}
          onChange={(v) => set("uFrequency", v)}
        />
        <SliderRow
          label="Speed"
          value={config.uSpeed}
          min={0}
          max={2}
          step={0.01}
          onChange={(v) => set("uSpeed", v)}
        />
        <SliderRow
          label="Strength"
          value={config.uStrength}
          min={0}
          max={5}
          step={0.1}
          onChange={(v) => set("uStrength", v)}
        />
        <SliderRow
          label="Time"
          value={config.uTime}
          min={0}
          max={10}
          step={0.1}
          onChange={(v) => set("uTime", v)}
        />
      </Section>

      {/* ── Environment ── */}
      <Section title="Environment">
        <SelectRow
          label="Env Preset"
          value={config.envPreset}
          options={["city", "dawn", "lobby"]}
          onChange={(v) => set("envPreset", v)}
        />
        <SelectRow
          label="Light Type"
          value={config.lightType}
          options={["3d", "env"]}
          onChange={(v) => set("lightType", v)}
        />
        <SliderRow
          label="Brightness"
          value={config.brightness}
          min={0}
          max={10}
          step={0.1}
          onChange={(v) => set("brightness", v)}
        />
        <OnOffRow
          label="Grain"
          value={config.grain}
          onChange={(v) => set("grain", v)}
        />
      </Section>

      {/* ── Shape ── */}
      <Section title="Shape">
        <SelectRow
          label="Type"
          value={config.type}
          options={["sphere", "plane", "waterPlane"]}
          onChange={(v) => set("type", v)}
        />
        <SelectRow
          label="Shader"
          value={config.shader}
          options={[
            "defaults",
            "positionMix",
            "holeLight",
            "comet",
            "snakeLight",
          ]}
          onChange={(v) => set("shader", v)}
        />
        <OnOffRow
          label="Animate"
          value={config.animate}
          onChange={(v) => set("animate", v)}
        />
      </Section>

      {/* ── Position ── */}
      <Section title="Position">
        <SliderRow
          label="X"
          value={config.positionX}
          min={-10}
          max={10}
          step={0.1}
          onChange={(v) => set("positionX", v)}
        />
        <SliderRow
          label="Y"
          value={config.positionY}
          min={-10}
          max={10}
          step={0.1}
          onChange={(v) => set("positionY", v)}
        />
        <SliderRow
          label="Z"
          value={config.positionZ}
          min={-10}
          max={10}
          step={0.1}
          onChange={(v) => set("positionZ", v)}
        />
      </Section>

      {/* ── Rotation ── */}
      <Section title="Rotation">
        <SliderRow
          label="X"
          value={config.rotationX}
          min={-360}
          max={360}
          step={1}
          onChange={(v) => set("rotationX", v)}
        />
        <SliderRow
          label="Y"
          value={config.rotationY}
          min={-360}
          max={360}
          step={1}
          onChange={(v) => set("rotationY", v)}
        />
        <SliderRow
          label="Z"
          value={config.rotationZ}
          min={-360}
          max={360}
          step={1}
          onChange={(v) => set("rotationZ", v)}
        />
      </Section>

      {/* ── Range ── */}
      <Section title="Range">
        <SelectRow
          label="Range"
          value={config.range}
          options={["enabled", "disabled"]}
          onChange={(v) => set("range", v)}
        />
        <SliderRow
          label="Start"
          value={config.rangeStart}
          min={0}
          max={50}
          step={0.1}
          onChange={(v) => set("rangeStart", v)}
        />
        <SliderRow
          label="End"
          value={config.rangeEnd}
          min={0}
          max={50}
          step={0.1}
          onChange={(v) => set("rangeEnd", v)}
        />
        <SliderRow
          label="Reflection"
          value={config.reflection}
          min={0}
          max={1}
          step={0.01}
          onChange={(v) => set("reflection", v)}
        />
      </Section>

      {/* ── Toggles ── */}
      <Section title="Toggles">
        <ToggleRow
          label="Wireframe"
          value={config.wireframe}
          onChange={(v) => set("wireframe", v)}
        />
        <ToggleRow
          label="Zoom Out"
          value={config.zoomOut}
          onChange={(v) => set("zoomOut", v)}
        />
      </Section>
    </div>
  );
}
