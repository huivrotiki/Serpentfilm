#!/usr/bin/env node
// Seed Supabase works table with gallery images from public/gallery/
import { createClient } from '@supabase/supabase-js';
import { readdirSync } from 'fs';
import { resolve, basename } from 'path';

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'https://smvumkfkkifloewbmwqx.supabase.co';
const SUPABASE_KEY = process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNtdnVta2Zra2lmbG9ld2Jtd3F4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM0MTMzNTMsImV4cCI6MjA4ODk4OTM1M30.ItYy_Vxkv9mV0RdcN0lGH24bTvT2paEic2FTaByatcg';

const sb = createClient(SUPABASE_URL, SUPABASE_KEY);

const galleryDir = resolve(import.meta.dirname, '../public/gallery');
const files = readdirSync(galleryDir)
  .filter(f => f.endsWith('.webp'))
  .sort();

console.log(`Found ${files.length} WebP files`);

// Delete existing works first (clean seed)
const { error: delErr } = await sb.from('works').delete().neq('id', '00000000-0000-0000-0000-000000000000');
if (delErr) { console.error('Delete failed:', delErr.message); process.exit(1); }
console.log('Cleared existing works');

// Insert new works
const rows = files.map((f, i) => ({
  title: '',
  image: `/gallery/${f}`,
  sort_order: i + 1,
  series: '',
  year: '',
  medium: '',
  dimensions: '',
  updated_at: new Date().toISOString(),
}));

// Batch insert (Supabase handles arrays)
const { data, error } = await sb.from('works').insert(rows).select('id, sort_order, image');
if (error) {
  console.error('Insert failed:', error.message);
  process.exit(1);
}

console.log(`Inserted ${data.length} works`);
data.slice(0, 3).forEach(w => console.log(`  #${w.sort_order}: ${w.image}`));
if (data.length > 3) console.log(`  ... and ${data.length - 3} more`);
