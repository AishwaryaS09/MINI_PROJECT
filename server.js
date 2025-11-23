const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(__dirname));

const leaderboardFile = path.join(__dirname, 'leaderboard.json');

// Get full leaderboard
app.get('/api/leaderboard', (req, res) => {
  fs.readFile(leaderboardFile, 'utf8', (err, data) => {
    if (err) return res.status(500).json({ error: 'Failed to read leaderboard' });

    let leaderboard = [];

    try {
      leaderboard = JSON.parse(data || '[]');
    } catch {
      leaderboard = [];
    }

    res.json(leaderboard.sort((a, b) => b.score - a.score));
  });
});

// ==== SAVE / UPDATE SCORE ====
app.post('/api/leaderboard', (req, res) => {
  const { name, score } = req.body;

  if (!name || typeof score !== 'number') {
    return res.status(400).json({ error: 'Invalid data' });
  }

  fs.readFile(leaderboardFile, 'utf8', (err, data) => {
    let leaderboard = [];

    if (!err && data) {
      try { leaderboard = JSON.parse(data); }
      catch { leaderboard = []; }
    }

    const existing = leaderboard.find(p => p.name === name);

    if (existing) {
      if (score > existing.score) existing.score = score;
    } else {
      leaderboard.push({ name, score });
    }

    leaderboard.sort((a, b) => b.score - a.score);

    fs.writeFile(leaderboardFile, JSON.stringify(leaderboard, null, 2), err => {
      if (err) return res.status(500).json({ error: 'Failed to save leaderboard' });

      res.json({ message: 'Score saved', leaderboard });
    });
  });
});

// Serve main HTML
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
