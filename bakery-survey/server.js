const path = require('path');
const fs = require('fs');
const express = require('express');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;

// --- Database setup -------------------------------------------------------
// Render Postgres instances provide a DATABASE_URL env var automatically
// when you link the database to this web service.
if (!process.env.DATABASE_URL) {
    console.warn(
        'WARNING: DATABASE_URL is not set. Set it in your Render Web Service ' +
        'environment variables (linked from your Render Postgres instance).'
    );
}

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false
});

async function initDb() {
    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await pool.query(schema);
    console.log('Database schema ready.');
}

// --- Middleware ------------------------------------------------------------
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const STEP_COLUMNS = ['step1', 'step2', 'step3', 'step4', 'step5', 'step6'];

// --- Routes ------------------------------------------------------------
// Root -> survey page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'suv.html'));
});

// Save a new survey submission
app.post('/api/survey', async (req, res) => {
    const { step1, step2, step3, step4, step5, step6, suggestions } = req.body || {};

    try {
        await pool.query(
            `INSERT INTO submissions (step1, step2, step3, step4, step5, step6, suggestions)
             VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [step1 || null, step2 || null, step3 || null, step4 || null, step5 || null, step6 || null, suggestions || null]
        );
        res.status(201).json({ ok: true });
    } catch (err) {
        console.error('Error saving submission:', err);
        res.status(500).json({ ok: false, error: 'Database error' });
    }
});

// Raw list of every submission, newest last (matches table order in dashboard)
app.get('/api/submissions', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT step1, step2, step3, step4, step5, step6, suggestions, created_at
             FROM submissions ORDER BY created_at ASC`
        );
        res.json(result.rows);
    } catch (err) {
        console.error('Error fetching submissions:', err);
        res.status(500).json({ error: 'Database error' });
    }
});

// Aggregated analytics: counts per answer option for each question,
// total submission count, and the list of free-text suggestions.
app.get('/api/analytics', async (req, res) => {
    try {
        const totalResult = await pool.query('SELECT COUNT(*)::int AS total FROM submissions');
        const totalSubmissions = totalResult.rows[0].total;

        const quantitativeData = {};
        for (const col of STEP_COLUMNS) {
            const result = await pool.query(
                `SELECT ${col} AS answer, COUNT(*)::int AS count
                 FROM submissions
                 WHERE ${col} IS NOT NULL
                 GROUP BY ${col}
                 ORDER BY count DESC`
            );
            const counts = {};
            result.rows.forEach(row => {
                counts[row.answer] = row.count;
            });
            quantitativeData[col] = counts;
        }

        const suggestionsResult = await pool.query(
            `SELECT suggestions FROM submissions
             WHERE suggestions IS NOT NULL AND TRIM(suggestions) <> ''
             ORDER BY created_at ASC`
        );
        const qualitativeFeedback = suggestionsResult.rows.map(r => r.suggestions);

        res.json({ totalSubmissions, quantitativeData, qualitativeFeedback });
    } catch (err) {
        console.error('Error computing analytics:', err);
        res.status(500).json({ error: 'Database error' });
    }
});

// --- Start ------------------------------------------------------------
initDb()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch(err => {
        console.error('Failed to initialize database:', err);
        process.exit(1);
    });
