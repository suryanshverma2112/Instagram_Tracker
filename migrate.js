const { readFileSync } = require('fs');
const { Client } = require('pg');

(async () => {
    const connectionString = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
    if (!connectionString) throw new Error('DATABASE_URL is missing');
    const client = new Client({ connectionString });
    await client.connect();
    await client.query(readFileSync('schema.sql', 'utf8'));
    await client.end();
    console.log('Table ready');
})().catch((e) => { console.error(e.message); process.exit(1); });
