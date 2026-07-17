const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();

const DATA_DIR = path.join(__dirname, '..', 'data');
const WORKS_PATH = path.join(DATA_DIR, 'works_data.json');
const SETTINGS_PATH = path.join(DATA_DIR, 'settings.json');

const DEFAULT_SETTINGS = {
  artistName: 'cyberbabyangll',
  subtitle: 'drawings · paintings · visions',
  aboutHeading: 'between the seen\nand the felt',
  aboutText: 'Dark romanticism rendered through graphite, ink, and oil. Each piece explores the liminal spaces between body and spirit, presence and absence, beauty and decay.',
  instagramUrl: 'https://instagram.com/cyberbabyangll',
  colors: { bg: '#060606', fg: '#ded8d0', accent: '#c4b5a4', orb: '#e8e4df' },
  noise: 0.18
};

const cors = require('cors');
app.use(cors());
app.use(express.json({ limit: '50mb' }));

function readJSON(filePath, fallback) {
  try {
    if (fs.existsSync(filePath)) return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) { console.error(`Read error ${filePath}:`, err.message); }
  return fallback;
}

function writeJSON(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

app.get('/api/works', (req, res) => res.json(readJSON(WORKS_PATH, [])));
app.put('/api/works', (req, res) => {
  if (!Array.isArray(req.body)) return res.status(400).json({ error: 'Body must be an array' });
  writeJSON(WORKS_PATH, req.body);
  res.json({ status: 'saved', count: req.body.length });
});
app.get('/api/settings', (req, res) => res.json(readJSON(SETTINGS_PATH, DEFAULT_SETTINGS)));
app.put('/api/settings', (req, res) => {
  writeJSON(SETTINGS_PATH, req.body);
  res.json({ status: 'saved' });
});

module.exports = app;
