"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Work, Settings, Colors } from "@/lib/types";
import { DEFAULT_COLORS, LIGHT_COLORS, DEFAULT_NOISE } from "@/lib/constants";
import {
  createWork,
  editWork,
  removeWork,
  toggleWorkVisibility,
  updateSettings,
} from "@/lib/actions";
import { showToast } from "./Toast";
import ColorPaletteGenerator from "./admin/ColorPaletteGenerator";
import ShaderGradientEditor from "./admin/ShaderGradientEditor";

interface AdminPanelProps {
  initialWorks: Work[];
  initialSettings: Settings;
}

export function AdminPanel({ initialWorks, initialSettings }: AdminPanelProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [works, setWorks] = useState(initialWorks);
  const [settings, setSettings] = useState(initialSettings);

  // Edit modal state
  const [editId, setEditId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editIdx, setEditIdx] = useState("");
  const [editSeries, setEditSeries] = useState("");

  // ── Works CRUD ──

  async function handleToggle(id: string, visible: boolean) {
    startTransition(async () => {
      await toggleWorkVisibility(id, !visible);
      setWorks((w) =>
        w.map((x) => (x.id === id ? { ...x, visible: !visible } : x)),
      );
      showToast(visible ? "Hidden" : "Shown");
    });
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this work?")) return;
    startTransition(async () => {
      await removeWork(id);
      setWorks((w) => w.filter((x) => x.id !== id));
      showToast("Deleted");
    });
  }

  function openEdit(w: Work) {
    setEditId(w.id);
    setEditTitle(w.title);
    setEditIdx(w.idx);
    setEditSeries(w.series);
  }

  async function handleSaveEdit() {
    if (!editId) return;
    startTransition(async () => {
      await editWork(editId, {
        title: editTitle,
        idx: editIdx,
        series: editSeries,
      });
      setWorks((w) =>
        w.map((x) =>
          x.id === editId
            ? { ...x, title: editTitle, idx: editIdx, series: editSeries }
            : x,
        ),
      );
      setEditId(null);
      showToast("Updated");
    });
  }

  async function handleAdd() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      showToast("Compressing...");
      const compressed = await compressImage(file);
      const num = String(works.length + 1).padStart(3, "0");
      startTransition(async () => {
        const saved = await createWork({
          src: compressed,
          title: `artwork ${num}`,
          idx: num,
          series: "",
        });
        setWorks((w) => [...w, saved]);
        showToast("Added");
      });
    };
    input.click();
  }

  // ── Settings ──

  function updateColor(key: keyof Colors, value: string) {
    setSettings((s) => ({
      ...s,
      colors: { ...s.colors, [key]: value },
    }));
  }

  async function handleSaveSettings() {
    startTransition(async () => {
      await updateSettings(settings);
      showToast("Settings saved");
      router.refresh();
    });
  }

  async function handleResetBW() {
    const updated = { ...settings, colors: DEFAULT_COLORS, noise: DEFAULT_NOISE };
    setSettings(updated);
    startTransition(async () => {
      await updateSettings(updated);
      showToast("Reset to B&W");
      router.refresh();
    });
  }

  function handleRandomPalette() {
    const hue = Math.random() * 360;
    const hsl = (h: number, s: number, l: number): string => {
      const lNorm = l / 100;
      const sNorm = s / 100;
      const a = sNorm * Math.min(lNorm, 1 - lNorm);
      const f = (n: number) => {
        const k = (n + h / 30) % 12;
        return Math.max(
          0,
          Math.min(
            255,
            Math.round(
              255 * (lNorm - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))),
            ),
          ),
        );
      };
      return (
        "#" +
        [f(0), f(8), f(4)].map((x) => x.toString(16).padStart(2, "0")).join("")
      );
    };
    setSettings((s) => ({
      ...s,
      colors: {
        bg: hsl(hue, 15, 4),
        fg: hsl((hue + 180) % 360, 20, 90),
        accent: hsl((hue + 30) % 360, 40, 65),
        orb: hsl(hue, 25, 85),
      },
    }));
    showToast("Random palette applied");
  }

  // ── Theme toggle ──

  function handleThemeSwitch(theme: "dark" | "light") {
    const colors = theme === "light" ? LIGHT_COLORS : DEFAULT_COLORS;
    setSettings((s) => ({ ...s, theme, colors }));
  }

  // ── Logout ──

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.push("/");
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.heading}>Admin Panel</h1>
        <div style={{ display: "flex", gap: "12px" }}>
          <button style={styles.btnSmall} onClick={() => router.push("/")}>
            ← Site
          </button>
          <button style={styles.btnDanger} onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      {/* Theme Switch */}
      <section style={styles.section}>
        <h3 style={styles.sectionTitle}>Theme</h3>
        <div style={{ display: "flex", gap: "8px" }}>
          <button
            style={{
              ...styles.btn,
              background: settings.theme === "dark" ? "var(--accent)" : "#1a1a1a",
              color: settings.theme === "dark" ? "#000" : "#fff",
            }}
            onClick={() => handleThemeSwitch("dark")}
          >
            Dark
          </button>
          <button
            style={{
              ...styles.btn,
              background: settings.theme === "light" ? "var(--accent)" : "#1a1a1a",
              color: settings.theme === "light" ? "#000" : "#fff",
            }}
            onClick={() => handleThemeSwitch("light")}
          >
            Light
          </button>
        </div>
      </section>

      {/* Colors */}
      <section style={styles.section}>
        <h3 style={styles.sectionTitle}>Colors</h3>
        <div style={styles.colorGrid}>
          {(["bg", "fg", "accent", "orb"] as const).map((key) => (
            <div key={key} style={styles.colorRow}>
              <label style={styles.label}>{key}</label>
              <input
                type="color"
                value={settings.colors[key]}
                onChange={(e) => updateColor(key, e.target.value)}
                style={styles.colorPicker}
              />
              <input
                type="text"
                value={settings.colors[key]}
                onChange={(e) => {
                  if (/^#[0-9a-f]{6}$/i.test(e.target.value)) {
                    updateColor(key, e.target.value);
                  }
                }}
                style={styles.input}
              />
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
          <button style={styles.btn} onClick={handleRandomPalette}>
            Random Palette
          </button>
          <button style={styles.btn} onClick={handleResetBW}>
            Reset B&W
          </button>
        </div>
      </section>

      {/* Noise */}
      <section style={styles.section}>
        <h3 style={styles.sectionTitle}>Noise: {settings.noise}</h3>
        <input
          type="range"
          min="0"
          max="0.5"
          step="0.01"
          value={settings.noise}
          onChange={(e) =>
            setSettings((s) => ({ ...s, noise: parseFloat(e.target.value) }))
          }
          style={{ width: "100%" }}
        />
      </section>

      {/* Palette Generator */}
      <section style={styles.section}>
        <h3 style={styles.sectionTitle}>Palette Generator</h3>
        <ColorPaletteGenerator
          currentColors={settings.colors}
          onApply={(colors) => {
            setSettings((s) => ({ ...s, colors }));
            showToast("Palette applied — save to persist");
          }}
        />
      </section>

      {/* ShaderGradient Editor */}
      <section style={styles.section}>
        <h3 style={styles.sectionTitle}>Shader Gradient</h3>
        <ShaderGradientEditor
          config={settings.shaderGradient}
          onChange={(shaderGradient) =>
            setSettings((s) => ({ ...s, shaderGradient }))
          }
        />
      </section>

      {/* Site Info */}
      <section style={styles.section}>
        <h3 style={styles.sectionTitle}>Site Info</h3>
        <label style={styles.label}>Artist Name</label>
        <input
          type="text"
          value={settings.artistName}
          onChange={(e) =>
            setSettings((s) => ({ ...s, artistName: e.target.value }))
          }
          style={styles.input}
        />
        <label style={styles.label}>Subtitle</label>
        <input
          type="text"
          value={settings.subtitle}
          onChange={(e) =>
            setSettings((s) => ({ ...s, subtitle: e.target.value }))
          }
          style={styles.input}
        />
        <label style={styles.label}>About Heading</label>
        <input
          type="text"
          value={settings.aboutHeading}
          onChange={(e) =>
            setSettings((s) => ({ ...s, aboutHeading: e.target.value }))
          }
          style={styles.input}
        />
        <label style={styles.label}>About Text</label>
        <textarea
          value={settings.aboutText}
          onChange={(e) =>
            setSettings((s) => ({ ...s, aboutText: e.target.value }))
          }
          style={{ ...styles.input, minHeight: "80px", resize: "vertical" }}
        />
        <label style={styles.label}>Instagram URL</label>
        <input
          type="text"
          value={settings.instagramUrl}
          onChange={(e) =>
            setSettings((s) => ({ ...s, instagramUrl: e.target.value }))
          }
          style={styles.input}
        />
        <button
          style={{ ...styles.btn, marginTop: "12px" }}
          onClick={handleSaveSettings}
          disabled={isPending}
        >
          {isPending ? "Saving..." : "Save Settings"}
        </button>
      </section>

      {/* Works */}
      <section style={styles.section}>
        <h3 style={styles.sectionTitle}>Works ({works.length})</h3>
        <div style={styles.worksGrid}>
          {works.map((w) => (
            <div
              key={w.id}
              style={{
                ...styles.workCard,
                opacity: w.visible ? 1 : 0.4,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={w.src}
                alt={w.title}
                style={styles.workImg}
              />
              <div style={styles.workInfo}>
                <span style={styles.workTitle}>{w.title}</span>
                <span style={styles.workIdx}>{w.idx}</span>
              </div>
              <div style={styles.workBtns}>
                <button style={styles.btnSmall} onClick={() => openEdit(w)}>
                  Edit
                </button>
                <button
                  style={styles.btnSmall}
                  onClick={() => handleToggle(w.id, w.visible)}
                >
                  {w.visible ? "Hide" : "Show"}
                </button>
                <button
                  style={styles.btnDanger}
                  onClick={() => handleDelete(w.id)}
                >
                  Del
                </button>
              </div>
            </div>
          ))}

          {/* Add button */}
          <div style={styles.addCard} onClick={handleAdd}>
            <span style={{ fontSize: "24px", color: "var(--muted)" }}>+</span>
            <span style={styles.label}>Add Work</span>
          </div>
        </div>
      </section>

      {/* Edit Modal */}
      {editId && (
        <div style={styles.modal}>
          <div style={styles.modalBox}>
            <h3 style={styles.sectionTitle}>Edit Work</h3>
            <label style={styles.label}>Title</label>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              style={styles.input}
            />
            <label style={styles.label}>Index</label>
            <input
              type="text"
              value={editIdx}
              onChange={(e) => setEditIdx(e.target.value)}
              style={styles.input}
            />
            <label style={styles.label}>Series</label>
            <input
              type="text"
              value={editSeries}
              onChange={(e) => setEditSeries(e.target.value)}
              style={styles.input}
            />
            <div style={{ display: "flex", gap: "8px", marginTop: "16px" }}>
              <button style={styles.btn} onClick={handleSaveEdit}>
                Save
              </button>
              <button style={styles.btn} onClick={() => setEditId(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Image compression (same as _old/main.js) ──

function compressImage(
  file: File,
  maxW = 1600,
  quality = 0.82,
): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const ratio = Math.min(maxW / img.width, maxW / img.height, 1);
      const w = Math.round(img.width * ratio);
      const h = Math.round(img.height * ratio);
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      c.getContext("2d")!.drawImage(img, 0, 0, w, h);
      resolve(c.toDataURL("image/webp", quality));
    };
    img.src = URL.createObjectURL(file);
  });
}

// ── Inline styles (admin panel is self-contained) ──

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: "100vh",
    background: "#0a0a0a",
    color: "#e8e4df",
    padding: "32px",
    fontFamily: "var(--sans)",
    maxWidth: "900px",
    margin: "0 auto",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "32px",
    borderBottom: "1px solid #1a1a1a",
    paddingBottom: "16px",
  },
  heading: {
    fontSize: "10px",
    letterSpacing: "6px",
    textTransform: "uppercase" as const,
    color: "#6b6560",
  },
  section: {
    marginBottom: "32px",
    padding: "20px",
    border: "1px solid #1a1a1a",
  },
  sectionTitle: {
    fontSize: "9px",
    letterSpacing: "4px",
    textTransform: "uppercase" as const,
    color: "#6b6560",
    marginBottom: "16px",
  },
  label: {
    fontSize: "9px",
    letterSpacing: "3px",
    textTransform: "uppercase" as const,
    color: "#6b6560",
    marginBottom: "4px",
    display: "block",
    marginTop: "8px",
  },
  input: {
    width: "100%",
    background: "#111",
    border: "1px solid #1a1a1a",
    color: "#e8e4df",
    padding: "8px 12px",
    fontFamily: "var(--sans)",
    fontSize: "11px",
    outline: "none",
  },
  btn: {
    background: "#1a1a1a",
    color: "#e8e4df",
    border: "none",
    padding: "8px 16px",
    fontFamily: "var(--sans)",
    fontSize: "9px",
    letterSpacing: "3px",
    textTransform: "uppercase" as const,
    cursor: "pointer",
  },
  btnSmall: {
    background: "#1a1a1a",
    color: "#e8e4df",
    border: "none",
    padding: "4px 10px",
    fontFamily: "var(--sans)",
    fontSize: "9px",
    letterSpacing: "2px",
    textTransform: "uppercase" as const,
    cursor: "pointer",
  },
  btnDanger: {
    background: "#2a1010",
    color: "#e74c3c",
    border: "none",
    padding: "4px 10px",
    fontFamily: "var(--sans)",
    fontSize: "9px",
    letterSpacing: "2px",
    textTransform: "uppercase" as const,
    cursor: "pointer",
  },
  colorGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: "12px",
  },
  colorRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  colorPicker: {
    width: "28px",
    height: "28px",
    border: "1px solid #1a1a1a",
    background: "none",
    cursor: "pointer",
    padding: 0,
  },
  worksGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
    gap: "12px",
  },
  workCard: {
    border: "1px solid #1a1a1a",
    padding: "8px",
    transition: "opacity 0.3s",
  },
  workImg: {
    width: "100%",
    height: "100px",
    objectFit: "cover",
  },
  workInfo: {
    display: "flex",
    justifyContent: "space-between",
    marginTop: "6px",
  },
  workTitle: {
    fontSize: "9px",
    color: "#e8e4df",
  },
  workIdx: {
    fontSize: "9px",
    color: "#6b6560",
  },
  workBtns: {
    display: "flex",
    gap: "4px",
    marginTop: "6px",
  },
  addCard: {
    border: "1.5px dashed #1a1a1a",
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    justifyContent: "center",
    minHeight: "140px",
    cursor: "pointer",
    gap: "8px",
  },
  modal: {
    position: "fixed" as const,
    inset: 0,
    zIndex: 10000,
    background: "rgba(0,0,0,0.85)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  modalBox: {
    background: "#0a0a0a",
    border: "1px solid #1a1a1a",
    padding: "32px",
    width: "90%",
    maxWidth: "440px",
  },
};
