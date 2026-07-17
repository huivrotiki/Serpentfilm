import { getWorks, getSettings } from "@/lib/actions";
import type { Work, Settings } from "@/lib/types";
import { Gallery } from "@/components/Gallery";
import { OrbBackground } from "@/components/OrbBackground";
import NavBar from "@/components/NavBar";
import HeroSection from "@/components/HeroSection";
import { PageShell } from "@/components/PageShell";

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
      {/* GLSL Neon Orb — z-index: 0, behind everything */}
      <OrbBackground colors={settings?.colors} noise={settings?.noise} />

      {/* Navigation — appears on scroll */}
      <NavBar />

      {/* Hero — scroll fade + entrance animations */}
      <HeroSection
        artistName={settings?.artistName}
        subtitle={settings?.subtitle}
      />

      {/* PageShell wraps gallery + contact + about + footer + admin overlay */}
      <PageShell
        works={works}
        settings={settings!}
        artistName={settings?.artistName}
        instagramUrl={settings?.instagramUrl}
        emailAddress={settings?.emailAddress}
        aboutHeading={settings?.aboutHeading}
        aboutText={settings?.aboutText}
      >
        {/* Gallery (client component: filter + scatter + viewer + physics) */}
        <Gallery works={works} />
      </PageShell>
    </main>
  );
}
