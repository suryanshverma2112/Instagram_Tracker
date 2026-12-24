const express = require('express');
const { Pool } = require('pg');
const app = express();
const db = new Pool({ connectionString: process.env.DATABASE_URL });
db.on('error', (e) => console.error(e.message));
const { IG_USER_ID, IG_TOKEN } = process.env;

app.use(express.static('public'));

// lets your Vercel site call this server
app.use((req, res, next) => {
    res.set('Access-Control-Allow-Origin', process.env.FRONTEND_URL || '*');
    next();
});

app.get('/api/user/:name', async (req, res) => {
    const { name } = req.params;
    if (!/^[A-Za-z0-9._]{1,30}$/.test(name)) {
        return res.status(400).json({ error: 'Invalid username' });
    }
        if (process.env.DEMO === 'true') {
        return res.json({
            username: name + ' (sample data, not real)',
            followers_count: 1500,
            follows_count: 120,
            media_count: 45
        });
    }
    // save the searched username in Neon
    db.query('INSERT INTO searches (username) VALUES ($1)', [name])
        .catch((e) => console.error(e.message));
    try {
        const fields = `business_discovery.username(${name}){username,followers_count,follows_count,media_count}`;
        const url = `https://graph.facebook.com/v27.0/${IG_USER_ID}?fields=${encodeURIComponent(fields)}&access_token=${IG_TOKEN}`;
        const data = await (await fetch(url)).json();
        if (data.error) {
            console.error(data.error.message);
            return res.status(400).json({ error: 'Could not get this account. It must be a Business or Creator account.' });
        }
        res.json(data.business_discovery);
    } catch {
        res.status(500).json({ error: 'Server error, try again' });
    }
});

app.listen(process.env.PORT || 3000, () => console.log('Running on http://localhost:3000'));
