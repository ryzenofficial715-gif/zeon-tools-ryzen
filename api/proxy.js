const express = require('express');
const axios = require('axios');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// ========== PROXY GAMBAR ==========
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

// ========== AI CHAT (GROQ) ==========
app.post('/api/ai-chat', async (req, res) => {
    const { message } = req.body;
    if (!message) return res.json({ success: false, reply: 'Ketik sesuatu dong bro...' });

    try {
        const resp = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
            model: 'llama-3.1-8b-instant',
            messages: [
                { 
                    role: 'system', 
                    content: 'Kamu adalah Zeon AI, asisten virtual yang keren, santai, pakai bahasa Indonesia gaul. Jawab singkat, helpful, dan maksimal 3 kalimat. Jangan pakai bold atau format aneh.' 
                },
                { role: 'user', content: message }
            ],
            max_tokens: 400,
            temperature: 0.7
        }, {
            headers: {
                'Authorization': 'Bearer ' + (process.env.GROQ_API_KEY || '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'),
                'Content-Type': 'application/json'
            },
            timeout: 20000
        });

        const reply = resp.data.choices[0].message.content;
        res.json({ success: true, reply: reply });
    } catch(e) {
        console.error('AI Error:', e.message);
        res.json({ 
            success: false, 
            reply: 'AI Zeon lagi capek bro. Coba lagi nanti ya. 🥲' 
        });
    }
});

// ========== HALAMAN ANIME ==========
app.get('/anime', async (req, res) => {
    try {
        const resp = await axios.get('https://zoronime.live/', {
            headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36' },
            timeout: 15000
        });
        let html = resp.data;
        html = html.replace(/<title>.*?<\/title>/gi, '<title>Nonton Anime — Zeon</title>');
        html = html.replace(/<header[^>]*>.*?<\/header>/gis, '');
        html = html.replace(/<nav[^>]*>.*?<\/nav>/gis, '');
        res.send(html);
    } catch(e) {
        res.send(`<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0,maximum-scale=1.0,user-scalable=no">
<title>Nonton Anime — Zeon</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:100%;height:100%;background:#000;overflow:hidden;position:fixed;top:0;left:0}
iframe{position:fixed;top:0;left:0;width:100vw;height:100vh;height:-webkit-fill-available;border:none;background:#000;z-index:1}
.back-btn{position:fixed;top:12px;left:12px;z-index:9999;background:rgba(0,10,30,0.9);color:#00bfff;border:1px solid rgba(0,180,255,0.5);padding:8px 16px;border-radius:25px;font-size:0.8rem;font-weight:700;cursor:pointer;text-decoration:none;backdrop-filter:blur(15px);letter-spacing:1px;font-family:sans-serif}
.back-btn:hover{background:rgba(0,180,255,0.3);color:#fff}
</style>
</head>
<body>
<a href="/" class="back-btn">⬅ Back</a>
<iframe src="https://zoronime.live/" 
    allow="camera;microphone;fullscreen;autoplay"
    sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-presentation allow-top-navigation allow-modals"
    allowfullscreen="true">
</iframe>
<script>
document.querySelector('iframe').addEventListener('load',function(){this.style.height=window.innerHeight+'px'});
window.addEventListener('resize',function(){document.querySelector('iframe').style.height=window.innerHeight+'px'});
</script>
</body>
</html>`);
    }
});

module.exports = app;
