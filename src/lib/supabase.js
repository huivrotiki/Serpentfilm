import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);

// --- Works ---
export async function fetchWorks() {
  const { data, error } = await supabase
    .from('works')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return data.map(dbWorkToJs);
}

export async function insertWork(work) {
  const row = jsWorkToDb(work);
  delete row.id;
  const { data, error } = await supabase.from('works').insert(row).select().single();
  if (error) throw error;
  return dbWorkToJs(data);
}

export async function updateWork(id, fields) {
  const row = jsWorkToDb(fields);
  delete row.id;
  const { error } = await supabase.from('works').update(row).eq('id', id);
  if (error) {
    if (error.code === 'PGRST204') {
      const colMatch = error.message.match(/'(\w+)' column/);
      if (colMatch) {
        delete row[colMatch[1]];
        const { error: e2 } = await supabase.from('works').update(row).eq('id', id);
        if (e2) throw e2;
        return;
      }
    }
    throw error;
  }
}

export async function deleteWork(id) {
  const { error } = await supabase.from('works').delete().eq('id', id);
  if (error) throw error;
}

// --- Settings ---
export async function fetchSettings() {
  const { data, error } = await supabase
    .from('settings')
    .select('*')
    .eq('id', 1)
    .single();
  if (error) throw error;
  return dbSettingsToJs(data);
}

export async function saveSettings(settings) {
  const row = jsSettingsToDb(settings);
  const clean = Object.fromEntries(Object.entries(row).filter(([, v]) => v !== undefined));
  const { error } = await supabase.from('settings').update(clean).eq('id', 1);
  if (error) {
    if (error.code === 'PGRST204') {
      const colMatch = error.message.match(/'(\w+)' column/);
      if (colMatch) {
        delete clean[colMatch[1]];
        const { error: e2 } = await supabase.from('settings').update(clean).eq('id', 1);
        if (e2) throw e2;
        return;
      }
    }
    throw error;
  }
}

// --- Mappers: snake_case DB <-> camelCase JS ---
function dbWorkToJs(r) {
  return {
    id: r.id,
    src: r.image || '',
    title: r.title || '',
    idx: String(r.sort_order ?? 0).padStart(3, '0'),
    series: r.series || '',
    visible: r.visible ?? true,
    year: r.year || '',
    medium: r.medium || '',
    dimensions: r.dimensions || '',
    description: r.description || '',
  };
}

function jsWorkToDb(w) {
  const row = {};
  if (w.id !== undefined) row.id = w.id;
  if (w.src !== undefined) row.image = w.src;
  if (w.title !== undefined) row.title = w.title;
  if (w.idx !== undefined) row.sort_order = parseInt(w.idx, 10) || 0;
  if (w.series !== undefined) row.series = w.series;
  if (w.visible !== undefined) row.visible = w.visible;
  if (w.year !== undefined) row.year = w.year;
  if (w.medium !== undefined) row.medium = w.medium;
  if (w.dimensions !== undefined) row.dimensions = w.dimensions;
  if (w.description !== undefined) row.description = w.description;
  row.updated_at = new Date().toISOString();
  return row;
}

function dbSettingsToJs(r) {
  return {
    artistName: r.artist_name,
    subtitle: r.subtitle,
    aboutHeading: r.about_heading,
    aboutText: r.about_text,
    instagramUrl: r.instagram_url,
    colors: r.colors || {},
    noise: r.noise,
    galleryLayout: r.gallery_layout || 'editorial',
    headingFont: r.heading_font || "'Syne', sans-serif",
    bodyFont: r.body_font || "'Cormorant Garamond', georgia, serif",
  };
}

function jsSettingsToDb(s) {
  return {
    artist_name: s.artistName,
    subtitle: s.subtitle,
    about_heading: s.aboutHeading,
    about_text: s.aboutText,
    instagram_url: s.instagramUrl,
    colors: s.colors,
    noise: s.noise,
    gallery_layout: s.galleryLayout,
    heading_font: s.headingFont,
    body_font: s.bodyFont,
    updated_at: new Date().toISOString(),
  };
}
