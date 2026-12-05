const express = require('express');
const app = express();
const cors = require('cors');
const crypto = require('crypto');
require('dotenv').config();

app.use(cors());
app.use(express.static('public'));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html');
});

// In-memory data stores
const users = [];
const exercises = [];

// Create a new user
app.post('/api/users', (req, res) => {
  const { username } = req.body;
  const newUser = {
    username,
    _id: crypto.randomBytes(12).toString('hex')
  };
  users.push(newUser);
  res.json(newUser);
});

// Get all users
app.get('/api/users', (req, res) => {
  res.json(users);
});

// Add an exercise to a user
app.post('/api/users/:_id/exercises', (req, res) => {
  const user = users.find((u) => u._id === req.params._id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const description = req.body.description;
  const duration = Number(req.body.duration);
  const dateObj = req.body.date ? new Date(req.body.date) : new Date();

  const newExercise = {
    userId: user._id,
    description,
    duration,
    dateObj
  };
  exercises.push(newExercise);

  res.json({
    username: user.username,
    description: newExercise.description,
    duration: newExercise.duration,
    date: newExercise.dateObj.toDateString(),
    _id: user._id
  });
});

// Retrieve exercise log for a user (with optional from, to, limit)
app.get('/api/users/:_id/logs', (req, res) => {
  const user = users.find((u) => u._id === req.params._id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  let userExercises = exercises.filter((e) => e.userId === user._id);

  if (req.query.from) {
    const fromDate = new Date(req.query.from);
    userExercises = userExercises.filter((e) => e.dateObj >= fromDate);
  }

  if (req.query.to) {
    const toDate = new Date(req.query.to);
    userExercises = userExercises.filter((e) => e.dateObj <= toDate);
  }

  if (req.query.limit) {
    userExercises = userExercises.slice(0, Number(req.query.limit));
  }

  const log = userExercises.map((e) => ({
    description: e.description,
    duration: e.duration,
    date: e.dateObj.toDateString()
  }));

  res.json({
    username: user.username,
    count: log.length,
    _id: user._id,
    log
  });
});

const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port);
});