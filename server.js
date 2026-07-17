const express = require('express');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');

require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const WORKS_PATH = path.join(DATA_DIR, 'works_data.json');
const SETTINGS_PATH = path.join(DATA_DIR, 'settings.json');

// Default settings
const DEFAULT_SETTINGS = {
    artistName: 'cyberbabyangll',
    subtitle: 'drawings · paintings · visions',
    aboutHeading: 'between the seen\nand the felt',
    aboutText: 'Dark romanticism rendered through graphite, ink, and oil. Each piece explores the liminal spaces between body and spirit, presence and absence, beauty and decay.',
    instagramUrl: 'https://instagram.com/cyberbabyangll',
    colors: {
        bg: '#060606',
        fg: '#ded8d0',
        accent: '#c4b5a4',
        orb: '#e8e4df'
    },
    noise: 0.18
};

// Logging (12-Factor: Logs → stdout)
if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('combined'));
}

// CORS for dev
const cors = require('cors');
app.use(cors());

// Body parsing — increase limit for base64 image uploads
app.use(express.json({ limit: '50mb' }));

// ─── Helper: read JSON file safely ───
function readJSON(filePath, fallback) {
    try {
        if (fs.existsSync(filePath)) {
            return JSON.parse(fs.readFileSync(filePath, 'utf8'));
        }
    } catch (err) {
        console.error(`[ERROR] Failed to read ${filePath}:`, err.message);
    }
    return fallback;
}

// ─── Helper: write JSON file safely ───
function writeJSON(filePath, data) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

// ═══════════════════════════════════════════════
// API ROUTES
// ═══════════════════════════════════════════════

// GET /api/works — return all works
app.get('/api/works', (req, res) => {
    const works = readJSON(WORKS_PATH, []);
    res.json(works);
});

// PUT /api/works — save all works (full replace)
app.put('/api/works', (req, res) => {
    try {
        const works = req.body;
        if (!Array.isArray(works)) {
            return res.status(400).json({ error: 'Body must be an array of works' });
        }
        writeJSON(WORKS_PATH, works);
        res.json({ status: 'saved', count: works.length });
    } catch (err) {
        console.error('[ERROR] Saving works:', err.message);
        res.status(500).json({ error: 'Failed to save works' });
    }
});

// PATCH /api/works/:id — update a single work by id
app.patch('/api/works/:id', (req, res) => {
    try {
        const works = readJSON(WORKS_PATH, []);
        const id = parseInt(req.params.id, 10);
        const idx = works.findIndex(w => w.id === id);
        if (idx === -1) return res.status(404).json({ error: 'Work not found' });
        Object.assign(works[idx], req.body);
        writeJSON(WORKS_PATH, works);
        res.json({ status: 'updated', work: works[idx] });
    } catch (err) {
        console.error('[ERROR] Updating work:', err.message);
        res.status(500).json({ error: 'Failed to update work' });
    }
});

// DELETE /api/works/:id — delete a work by id
app.delete('/api/works/:id', (req, res) => {
    try {
        let works = readJSON(WORKS_PATH, []);
        const id = parseInt(req.params.id, 10);
        const before = works.length;
        works = works.filter(w => w.id !== id);
        if (works.length === before) return res.status(404).json({ error: 'Work not found' });
        writeJSON(WORKS_PATH, works);
        res.json({ status: 'deleted', remaining: works.length });
    } catch (err) {
        console.error('[ERROR] Deleting work:', err.message);
        res.status(500).json({ error: 'Failed to delete work' });
    }
});

// POST /api/works — add a new work
app.post('/api/works', (req, res) => {
    try {
        const works = readJSON(WORKS_PATH, []);
        const newWork = req.body;
        if (!newWork.src || !newWork.title) {
            return res.status(400).json({ error: 'src and title are required' });
        }
        newWork.id = works.length ? Math.max(...works.map(w => w.id)) + 1 : 0;
        if (!newWork.idx) newWork.idx = String(works.length + 1).padStart(3, '0');
        if (newWork.visible === undefined) newWork.visible = true;
        works.push(newWork);
        writeJSON(WORKS_PATH, works);
        res.status(201).json({ status: 'added', work: newWork });
    } catch (err) {
        console.error('[ERROR] Adding work:', err.message);
        res.status(500).json({ error: 'Failed to add work' });
    }
});

// GET /api/settings — return site settings
app.get('/api/settings', (req, res) => {
    const settings = readJSON(SETTINGS_PATH, DEFAULT_SETTINGS);
    res.json(settings);
});

// PUT /api/settings — save site settings
app.put('/api/settings', (req, res) => {
    try {
        const settings = req.body;
        writeJSON(SETTINGS_PATH, settings);
        res.json({ status: 'saved' });
    } catch (err) {
        console.error('[ERROR] Saving settings:', err.message);
        res.status(500).json({ error: 'Failed to save settings' });
    }
});

// POST /api/admin — one-off admin process (12-Factor: Admin processes)
app.post('/api/admin', (req, res) => {
    console.log('[ADMIN] Admin triggered with task:', req.body);
    res.json({ status: 'executed' });
});

// ═══════════════════════════════════════════════
// STATIC FILE SERVING
// ═══════════════════════════════════════════════
if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
        res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
} else {
    app.use(express.static(path.join(__dirname)));
}

// ═══════════════════════════════════════════════
// GRACEFUL SHUTDOWN (12-Factor: Disposability)
// ═══════════════════════════════════════════════
const server = app.listen(PORT, () => {
    console.log(`[INFO] Server listening on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode.`);
});

const gracefulShutdown = () => {
    console.log('\n[INFO] Received kill signal, shutting down gracefully.');
    server.close(() => {
        console.log('[INFO] Closed out remaining connections.');
        process.exit(0);
    });
    setTimeout(() => {
        console.error('[ERROR] Could not close connections in time, forcefully shutting down');
        process.exit(1);
    }, 10000);
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);
