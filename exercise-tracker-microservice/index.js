const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const path = require('path');
require('dotenv').config();

const app = express();
const users = new Map();

app.use(cors());
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

app.post('/api/users', (req, res) => {
  const username = String(req.body.username || '').trim();
  if (!username) return res.status(400).json({ error: 'username is required' });

  const user = {
    _id: crypto.randomBytes(12).toString('hex'),
    username,
    exercises: []
  };
  users.set(user._id, user);

  return res.json({ _id: user._id, username: user.username });
});

app.get('/api/users', (req, res) => {
  return res.json(Array.from(users.values(), ({ _id, username }) => ({ _id, username })));
});

app.post('/api/users/:_id/exercises', (req, res) => {
  const user = users.get(req.params._id);
  if (!user) return res.status(404).json({ error: 'user not found' });

  const description = String(req.body.description || '').trim();
  const duration = Number(req.body.duration);
  const date = req.body.date ? new Date(req.body.date) : new Date();

  if (!description || !Number.isFinite(duration) || Number.isNaN(date.getTime())) {
    return res.status(400).json({ error: 'description, duration, and a valid date are required' });
  }

  const exercise = { description, duration, date };
  user.exercises.push(exercise);

  return res.json({
    username: user.username,
    description,
    duration,
    date: date.toDateString(),
    _id: user._id
  });
});

app.get('/api/users/:_id/logs', (req, res) => {
  const user = users.get(req.params._id);
  if (!user) return res.status(404).json({ error: 'user not found' });

  let log = user.exercises.slice();
  if (req.query.from) {
    const from = new Date(req.query.from);
    if (!Number.isNaN(from.getTime())) {
      log = log.filter((exercise) => exercise.date >= from);
    }
  }
  if (req.query.to) {
    const to = new Date(req.query.to);
    if (!Number.isNaN(to.getTime())) {
      to.setHours(23, 59, 59, 999);
      log = log.filter((exercise) => exercise.date <= to);
    }
  }
  if (req.query.limit !== undefined) {
    const limit = Number.parseInt(req.query.limit, 10);
    if (Number.isFinite(limit) && limit >= 0) log = log.slice(0, limit);
  }

  return res.json({
    username: user.username,
    _id: user._id,
    count: user.exercises.length,
    log: log.map((exercise) => ({
      description: exercise.description,
      duration: exercise.duration,
      date: exercise.date.toDateString()
    }))
  });
});

const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port);
});
