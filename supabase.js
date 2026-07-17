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
  delete row.id; // let Supabase generate UUID
  const { data, error } = await supabase.from('works').insert(row).select().single();
  if (error) throw error;
  return dbWorkToJs(data);
}

export async function updateWork(id, fields) {
  const row = jsWorkToDb(fields);
  delete row.id;
  const { error } = await supabase.from('works').update(row).eq('id', id);
  if (error) throw error;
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
  const { error } = await supabase.from('settings').update(row).eq('id', 1);
  if (error) throw error;
}

// --- Mappers: snake_case DB <-> camelCase JS ---

function dbWorkToJs(r) {
  return {
    id: r.id,
    src: r.image || '',
    title: r.title || '',
    idx: String(r.sort_order ?? 0).padStart(3, '0'),
    series: r.series || '',
    visible: true, // no visible column yet, default true
    year: r.year || '',
    medium: r.medium || '',
    dimensions: r.dimensions || '',
  };
}

function jsWorkToDb(w) {
  const row = {};
  if (w.id !== undefined) row.id = w.id;
  if (w.src !== undefined) row.image = w.src;
  if (w.title !== undefined) row.title = w.title;
  if (w.idx !== undefined) row.sort_order = parseInt(w.idx, 10) || 0;
  if (w.series !== undefined) row.series = w.series;
  if (w.year !== undefined) row.year = w.year;
  if (w.medium !== undefined) row.medium = w.medium;
  if (w.dimensions !== undefined) row.dimensions = w.dimensions;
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
    updated_at: new Date().toISOString(),
  };
}
