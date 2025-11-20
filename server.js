const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

let scores = [];

app.use(cors());
app.use(express.json());

// GET /scores - returns top 10 scores sorted by time (ascending)
app.get('/scores', (req, res) => {
  const topScores = scores.sort((a, b) => a.time - b.time).slice(0, 10);
  res.json(topScores);
});

// POST /scores - adds a new score entry
app.post('/scores', (req, res) => {
  const { name, time } = req.body;
  if (!name || time == null) {
    return res.status(400).json({ message: 'Name and time are required.' });
  }
  scores.push({ name, time });
  res.status(201).json({ message: 'Score added.' });
});

// Fix the syntax error in console.log (use backticks for template string)
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
