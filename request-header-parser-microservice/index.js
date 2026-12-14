require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

app.use(cors({ optionsSuccessStatus: 200 }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

app.get('/api/whoami', (req, res) => {
  const forwardedFor = req.get('x-forwarded-for');
  const ipaddress = forwardedFor
    ? forwardedFor.split(',')[0].trim()
    : req.ip;

  res.json({
    ipaddress,
    language: req.get('accept-language') || '',
    software: req.get('user-agent') || ''
  });
});

const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port);
});
