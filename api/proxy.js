const express = require('express');
const axios = require('axios');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/proxy', async (req, res) => {
    const { url } = req.query;
    if (!url) return res.status(400).json({ error: 'URL wajib' });
    try {
        const resp = await axios.get(url, {
            responseType: 'arraybuffer',
            timeout: 15000,
            headers: { 'User-Agent': 'Mozilla/5.0' }
        });
        res.set('Content-Type', resp.headers['content-type'] || 'image/png');
        res.send(resp.data);
    } catch(e) {
        res.status(500).json({ error: e.message });
    }
});

module.exports = app;
