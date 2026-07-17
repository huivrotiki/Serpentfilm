import { getWorks, getSettings } from "@/lib/actions";
import type { Work, Settings } from "@/lib/types";
import { Gallery } from "@/components/Gallery";
import { OrbBackground } from "@/components/OrbBackground";

export const dynamic = "force-dynamic";

/** Validate hex color to prevent injection */
function sanitizeHex(val: string): string {
  return /^#[0-9a-fA-F]{3,8}$/.test(val) ? val : "";
}

/** Build inline CSS vars override from Payload settings */
function buildCssVars(colors: Settings["colors"]): string {
  const bg = sanitizeHex(colors.bg);
  const fg = sanitizeHex(colors.fg);
  const accent = sanitizeHex(colors.accent);
  const orb = sanitizeHex(colors.orb);
  if (!bg && !fg && !accent && !orb) return "";
  return `:root {${bg ? ` --bg: ${bg};` : ""}${fg ? ` --fg: ${fg};` : ""}${accent ? ` --accent: ${accent};` : ""}${orb ? ` --orb: ${orb};` : ""} }`;
}

export default async function Home() {
  let works: Work[] = [];
  let settings: Settings | null = null;

  try {
    [works, settings] = await Promise.all([getWorks(), getSettings()]);
  } catch (error) {
    console.error("Failed to fetch data:", error);
  }

  const cssVarsOverride = settings?.colors
    ? buildCssVars(settings.colors)
    : "";

  return (
    <main className={settings?.theme === "light" ? "theme-light" : ""}>
      {/* Dynamic CSS vars from Payload Settings */}
      {cssVarsOverride && <style>{cssVarsOverride}</style>}
      {/* ShaderGradient Sphere — z-index: 0, behind everything */}
      <OrbBackground shaderConfig={settings?.shaderGradient} />

      {/* Hero */}
      <section className="hero">
        <h1>{settings?.artistName || "cyberbabyangll"}</h1>
        <p className="sub">
          {settings?.subtitle || "drawings \u00b7 paintings \u00b7 visions"}
        </p>
        <span className="scroll-label">scroll</span>
      </section>

      {/* Gallery (client component: filter + scatter + viewer + physics) */}
      <Gallery works={works} />

      {/* About */}
      <section className="about" id="about">
        <h2>{settings?.aboutHeading || "About"}</h2>
        <p>{settings?.aboutText || ""}</p>
      </section>

      {/* Contact */}
      <section className="contact" id="contact">
        <a
          href={settings?.instagramUrl || "#"}
          target="_blank"
          rel="noopener noreferrer"
        >
          Instagram
        </a>
      </section>

      {/* Footer */}
      <footer className="footer">
        <span className="footer-copy">
          &copy; {settings?.artistName || "cyberbabyangll"}{" "}
          {new Date().getFullYear()}
        </span>
      </footer>

      {/* Grain overlay */}
      <div className="g-grain" />
    </main>
  );
}
