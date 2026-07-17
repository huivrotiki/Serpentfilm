"use server";

import { revalidatePath } from "next/cache";
import { getPayload } from "payload";
import config from "@payload-config";
import { readdirSync } from "fs";
import { join } from "path";
import type { Work, Settings } from "./types";
import { DEFAULT_COLORS, DEFAULT_NOISE, DEFAULT_SHADER_CONFIG } from "./constants";

// ── Mapper: Payload doc → frontend Work ──

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function payloadWorkToWork(doc: any): Work {
  return {
    id: String(doc.id),
    src: doc.image?.sizes?.preview?.url || doc.image?.url || "",
    srcHires: doc.image?.sizes?.hires?.url || doc.image?.url || "",
    title: doc.title || "Untitled",
    idx: String(doc.sortOrder ?? 0).padStart(3, "0"),
    series: doc.series || "",
    visible: doc.visible ?? true,
    year: doc.year || "",
    medium: doc.medium || "",
    dimensions: doc.dimensions || "",
    bentoClass: doc.bentoClass || "bento-standard",
    sortOrder: doc.sortOrder || 0,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function payloadSettingsToSettings(doc: any): Settings {
  return {
    artistName: doc.artistName || "cyberbabyangll",
    subtitle: doc.subtitle || "Graphite · Ink · Oil",
    aboutHeading: doc.aboutHeading || "About",
    aboutText: doc.aboutText || "",
    instagramUrl: doc.instagramUrl || "",
    emailAddress: doc.emailAddress || "",
    colors: {
      bg: doc.colors?.bg || DEFAULT_COLORS.bg,
      fg: doc.colors?.fg || DEFAULT_COLORS.fg,
      accent: doc.colors?.accent || DEFAULT_COLORS.accent,
      orb: doc.colors?.orb || DEFAULT_COLORS.orb,
    },
    noise: doc.noise ?? DEFAULT_NOISE,
    theme: doc.theme || "dark",
    shaderGradient: {
      ...DEFAULT_SHADER_CONFIG,
      ...(doc.shaderGradient || {}),
    },
  };
}

// ── Filesystem fallback: generate Works from public/gallery/ ──

function getWorksFromFilesystem(): Work[] {
  try {
    const galleryDir = join(process.cwd(), "public/gallery");
    const files = readdirSync(galleryDir)
      .filter((f) => f.endsWith(".webp"))
      .sort();

    return files.map((filename, i) => {
      const idx = String(i + 1).padStart(3, "0");
      const name = filename
        .replace(/\.webp$/, "")
        .replace(/^up_+/, "")
        .replace(/_/g, " ")
        .replace(/\d{9,}/g, "")
        .replace(/\s+/g, " ")
        .trim();

      return {
        id: `fs-${i}`,
        src: `/gallery/${filename}`,
        srcHires: `/gallery/${filename}`,
        title: name.length > 2 && !/^(n|a|up n|IMG|photo|Screenshot|Gemini)/i.test(name) ? name : `Artwork #${i + 1}`,
        idx,
        series: "",
        visible: true,
        year: "",
        medium: "",
        dimensions: "",
        bentoClass: "bento-standard",
        sortOrder: i + 1,
      };
    });
  } catch {
    return [];
  }
}

// ── Works CRUD ──

async function getWorksFromPayload(): Promise<Work[]> {
  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: "works",
    sort: "sortOrder",
    where: { visible: { equals: true } },
    limit: 200,
    depth: 1,
  });
  return docs.map(payloadWorkToWork);
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error("timeout")), ms),
    ),
  ]);
}

export async function getWorks(): Promise<Work[]> {
  try {
    const works = await withTimeout(getWorksFromPayload(), 3000);
    if (works.length > 0) return works;
  } catch {
    // Payload/DB unavailable or timeout — fall through to filesystem
  }
  return getWorksFromFilesystem();
}

export async function createWork(work: Partial<Work>): Promise<Work> {
  const payload = await getPayload({ config });
  const doc = await payload.create({
    collection: "works",
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data: work as any,
  });
  revalidatePath("/");
  return payloadWorkToWork(doc);
}

export async function editWork(
  id: string,
  fields: Partial<Work>,
): Promise<void> {
  const payload = await getPayload({ config });
  await payload.update({
    collection: "works",
    id,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data: fields as any,
  });
  revalidatePath("/");
}

export async function removeWork(id: string): Promise<void> {
  const payload = await getPayload({ config });
  await payload.delete({
    collection: "works",
    id,
  });
  revalidatePath("/");
}

export async function toggleWorkVisibility(
  id: string,
  visible: boolean,
): Promise<void> {
  const payload = await getPayload({ config });
  await payload.update({
    collection: "works",
    id,
    data: { visible },
  });
  revalidatePath("/");
}

// ── Settings ──

export async function getSettings(): Promise<Settings> {
  try {
    const payload = await withTimeout(getPayload({ config }), 3000);
    const doc = await withTimeout(
      payload.findGlobal({ slug: "settings" }),
      3000,
    );
    return payloadSettingsToSettings(doc);
  } catch {
    return payloadSettingsToSettings({});
  }
}

export async function updateSettings(
  settings: Partial<Settings>,
): Promise<void> {
  const payload = await getPayload({ config });
  await payload.updateGlobal({
    slug: "settings",
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data: settings as any,
  });
  revalidatePath("/");
}
