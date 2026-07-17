"use server";

import { revalidatePath } from "next/cache";
import { getPayload } from "payload";
import config from "@payload-config";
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
    subtitle: doc.subtitle || "drawings · paintings · visions",
    aboutHeading: doc.aboutHeading || "About",
    aboutText: doc.aboutText || "",
    instagramUrl: doc.instagramUrl || "",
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

// ── Works CRUD ──

export async function getWorks(): Promise<Work[]> {
  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: "works",
    sort: "sortOrder",
    where: { visible: { equals: true } },
    limit: 200,
    depth: 1, // populate Media relation
  });
  return docs.map(payloadWorkToWork);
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
  const payload = await getPayload({ config });
  const doc = await payload.findGlobal({ slug: "settings" });
  return payloadSettingsToSettings(doc);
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
