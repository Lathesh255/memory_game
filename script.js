const board = document.getElementById("game-board");
const restartBtn = document.getElementById("restart");
const startBtn = document.getElementById("start-game");
const stopBtn = document.getElementById("stop-game");

const cards = ['A','A','B','B','C','C','D','D','E','E','F','F','G','G','H','H'];
let firstCard, secondCard;
let lockBoard = false;
let boardLocked = false;
let gameTime = 0;
let timerInterval;
let startTime;

function shuffle(array) {
  return array.sort(() => 0.5 - Math.random());
}

function createCard(letter) {
  const card = document.createElement("div");
  card.classList.add("card");

  const front = document.createElement("div");
  front.classList.add("front");
  front.textContent = letter;

  const back = document.createElement("div");
  back.classList.add("back");
  back.textContent = "?";

  card.appendChild(front);
  card.appendChild(back);

  card.dataset.letter = letter;
  card.addEventListener("click", handleFlip);
  return card;
}

function handleFlip(e) {
  const card = e.currentTarget;
  const letter = card.dataset.letter;
  flipCard(card, letter);
}

function flipCard(card, letter) {
  if (lockBoard || card.classList.contains("flipped") || boardLocked) return;

  card.classList.add("flipped");

  if (!firstCard) {
    firstCard = { card, letter };
  } else {
    secondCard = { card, letter };
    checkForMatch();
  }
}

function checkForMatch() {
  lockBoard = true;

  if (firstCard.letter === secondCard.letter) {
    resetCards(true);
  } else {
    setTimeout(() => {
      firstCard.card.classList.remove("flipped");
      secondCard.card.classList.remove("flipped");
      resetCards();
    }, 1000);
  }
}

function resetCards(match = false) {
  if (match) {
    firstCard.card.removeEventListener("click", handleFlip);
    secondCard.card.removeEventListener("click", handleFlip);
  }

  [firstCard, secondCard] = [null, null];
  lockBoard = false;

  const allFlipped = [...document.querySelectorAll(".card")].every(card =>
    card.classList.contains("flipped")
  );
  if (allFlipped) {
    const timeTaken = stopTimer();
    endGame(timeTaken);
  }
}

function startGame() {
  board.innerHTML = "";
  let shuffled = shuffle([...cards]);
  shuffled.forEach(letter => {
    const card = createCard(letter);
    board.appendChild(card);
  });

  startTimer();
  document.getElementById('score-submit').style.display = 'none';
  boardLocked = false;
}

// Initially hide restart and stop buttons
restartBtn.style.display = "none";
stopBtn.style.display = "none";

// Start button logic
startBtn.addEventListener("click", () => {
  startGame();
  startBtn.style.display = "none";
  restartBtn.style.display = "inline";
  stopBtn.style.display = "inline";
});

// Restart button logic
restartBtn.addEventListener("click", () => {
  startGame();
  document.getElementById('score-submit').style.display = 'none';
});

// Stop button logic
stopBtn.addEventListener("click", () => {
  stopTimer();
  boardLocked = true;
  stopBtn.style.display = "none";
  startBtn.style.display = "inline";
});

function showLeaderboard() {
  fetch('http://localhost:3000/scores')
    .then(res => res.json())
    .then(data => {
      const leaderboard = document.getElementById('leaderboard');
      leaderboard.innerHTML = '<h2>Leaderboard</h2>';

      if (data.length === 0) {
        leaderboard.innerHTML += '<p>No scores yet.</p>';
        return;
      }

      const list = document.createElement('ol');
      data.forEach(item => {
        const li = document.createElement('li');
        li.textContent = `${item.name} - ${item.time} seconds`;
        list.appendChild(li);
      });
      leaderboard.appendChild(list);
    })
    .catch(err => {
      console.error('Error fetching leaderboard:', err);
      const leaderboard = document.getElementById('leaderboard');
      leaderboard.innerHTML = '<p>Failed to load leaderboard.</p>';
    });
}

function startTimer() {
  startTime = Date.now();
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    document.getElementById('timer').textContent = `Time: ${elapsed}s`;
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
  const finalTime = Math.floor((Date.now() - startTime) / 1000);
  return finalTime;
}

function endGame(finalTimeInSeconds) {
  gameTime = finalTimeInSeconds;
  document.getElementById('finalTime').textContent = gameTime;
  document.getElementById('score-submit').style.display = 'block';

  stopBtn.style.display = "none";
  startBtn.style.display = "inline";
  restartBtn.style.display = "none";
  boardLocked = true;
}

document.getElementById('submitScore').addEventListener('click', () => {
  const name = document.getElementById('playerName').value.trim();

  if (!name) {
    alert('Please enter your name!');
    return;
  }

  fetch('http://localhost:3000/scores', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, time: gameTime }),
  })
    .then(res => res.json())
    .then(() => {
      alert('Score submitted!');
      document.getElementById('score-submit').style.display = 'none';
      showLeaderboard();
    })
    .catch(() => {
      alert('Failed to submit score.');
    });
});

// Show leaderboard on load
window.onload = () => {
  showLeaderboard();
};
