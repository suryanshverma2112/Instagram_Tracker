// DEMO VERSION: shows sample data, not real Instagram data
const express = require('express');
const app = express();

app.use(express.static('public'));

app.get('/api/user/:name', (req, res) => {
    res.set('Access-Control-Allow-Origin', '*');
    res.json({
        username: req.params.name + ' (sample data, not real)',
        followers_count: 1500,
        follows_count: 120,
        media_count: 45
    });
});

app.listen(process.env.PORT || 3000, () => console.log('Demo server running'));
