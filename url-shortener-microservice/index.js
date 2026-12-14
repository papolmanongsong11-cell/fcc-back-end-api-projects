require('dotenv').config();

const express = require('express');
const cors = require('cors');
const dns = require('dns');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;
const urls = new Map();
let nextShortUrl = 1;

app.use(cors());
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use('/public', express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

app.post('/api/shorturl', (req, res) => {
  const originalUrl = req.body.url;
  let parsedUrl;

  try {
    parsedUrl = new URL(originalUrl);
    if (!['http:', 'https:'].includes(parsedUrl.protocol) || !parsedUrl.hostname) {
      return res.json({ error: 'invalid url' });
    }
  } catch (_error) {
    return res.json({ error: 'invalid url' });
  }

  dns.lookup(parsedUrl.hostname, (error) => {
    if (error) {
      return res.json({ error: 'invalid url' });
    }

    const shortUrl = nextShortUrl++;
    urls.set(shortUrl, originalUrl);
    return res.json({ original_url: originalUrl, short_url: shortUrl });
  });
});

app.get('/api/shorturl/:shortUrl', (req, res) => {
  const shortUrl = Number(req.params.shortUrl);
  const originalUrl = urls.get(shortUrl);

  if (!originalUrl) {
    return res.json({ error: 'No short URL found for the given input' });
  }

  return res.redirect(originalUrl);
});

app.listen(port, () => {
  console.log(`Listening on port ${port}`);
});
