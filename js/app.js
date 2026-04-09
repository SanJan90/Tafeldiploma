// ── Staat ────────────────────────────────────────────────────────────────────
let progress = null;
let activeLevelId = null;
let lastResults = null;
let feedbackTimer = null;

// ── Hulpfuncties ──────────────────────────────────────────────────────────────
function $(id) { return document.getElementById(id); }

function formatTime(secs) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
  $(id).classList.add('active');
}

const positiveMessages = [
  'Super!', 'Geweldig!', 'Top!', 'Goed zo!', 'Bravo!',
  'Prima!', 'Fantastisch!', 'Knap!', 'Excellent!', 'Wauw!',
];
function randomPositive() {
  return positiveMessages[Math.floor(Math.random() * positiveMessages.length)];
}

// ── Initialisatie ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  setupListeners();
  loadProgress();
});

function loadProgress() {
  progress = Storage.get();
  if (progress) {
    showWelcomeBack();
  } else {
    showNewPlayer();
  }
}

// ── Welkomstscherm ────────────────────────────────────────────────────────────
function showNewPlayer() {
  $('player-setup').classList.remove('hidden');
  $('player-welcome').classList.add('hidden');
}

function showWelcomeBack() {
  $('player-setup').classList.add('hidden');
  $('player-welcome').classList.remove('hidden');
  $('welcome-name').textContent = progress.playerName;
  $('stat-completed').textContent = Storage.getCompletedCount();
  $('stat-stars').textContent = progress.totalStars || 0;
  $('stat-diploma').textContent = progress.diplomaEarned ? '✅' : '❌';
}

// ── Levelkaart ────────────────────────────────────────────────────────────────
function renderLevelMap() {
  const container = $('chapters-container');
  container.innerHTML = '';

  CHAPTERS.forEach(chapter => {
    const chapterLevels = LEVELS.filter(l => l.chapter === chapter.id);

    const chEl = document.createElement('div');
    chEl.className = 'chapter';
    chEl.style.setProperty('--ch-color', chapter.color);
    chEl.innerHTML = `
      <div class="chapter-header">
        <span class="chapter-icon">${chapter.icon}</span>
        <div>
          <div class="chapter-name">${chapter.name}</div>
          <div class="chapter-desc">${chapter.description}</div>
        </div>
      </div>
      <div class="level-grid"></div>
    `;

    const grid = chEl.querySelector('.level-grid');
    chapterLevels.forEach(level => {
      const stars = Storage.getLevelStars(level.id);
      const unlocked = Storage.isLevelUnlocked(level.id);
      const completed = stars >= 1;

      const node = document.createElement('button');
      node.className = [
        'level-node',
        unlocked ? 'unlocked' : 'locked',
        completed ? 'completed' : '',
        level.isDiploma ? 'diploma-node' : '',
      ].filter(Boolean).join(' ');
      node.disabled = !unlocked;
      node.setAttribute('aria-label', level.name);

      node.innerHTML = `
        <div class="node-icon">${level.isDiploma ? '🎓' : level.icon}</div>
        <div class="node-name">${level.name}</div>
        <div class="node-stars">
          ${[1,2,3].map(s => `<span class="${stars >= s ? 'star-on' : 'star-off'}">★</span>`).join('')}
        </div>
        ${!unlocked ? '<div class="node-lock">🔒</div>' : ''}
      `;

      if (unlocked) {
        node.addEventListener('click', () => startLevel(level.id));
      }
      grid.appendChild(node);
    });

    container.appendChild(chEl);
  });

  $('total-stars').textContent = progress?.totalStars || 0;
}

// ── Level starten ─────────────────────────────────────────────────────────────
function startLevel(levelId) {
  activeLevelId = levelId;
  const level = LEVELS.find(l => l.id === levelId);

  showScreen('screen-game');
  setupGameUI(level);

  Game.onTimerTick = updateTimerDisplay;
  Game.onTimeUp = handleTimeUp;
  Game.start(level);
  renderQuestion();
}

function setupGameUI(level) {
  $('q-total').textContent = level.count;
  $('q-current').textContent = '1';
  $('score-correct').textContent = '0';
  $('score-wrong').textContent = '0';
  $('progress-bar').style.width = '0%';
  $('level-title').textContent = level.name;

  const timerEl = $('game-timer');
  if (level.timeLimit > 0) {
    timerEl.classList.remove('hidden');
    updateTimerDisplay(level.timeLimit);
    timerEl.classList.remove('warn', 'danger');
  } else {
    timerEl.classList.add('hidden');
  }

  $('feedback-area').classList.add('hidden');
}

// ── Vraag tonen ───────────────────────────────────────────────────────────────
function renderQuestion() {
  const q = Game.currentQuestion();
  if (!q) return;

  const level = Game.level;
  const idx = Game.qIndex;

  $('q-current').textContent = idx + 1;
  $('progress-bar').style.width = `${(idx / level.count) * 100}%`;
  $('question-text').textContent = `${q.a} × ${q.b} = ?`;

  const area = $('answer-area');
  area.innerHTML = '';
  $('feedback-area').classList.add('hidden');

  if (q.type === 'mc') {
    renderMultipleChoice(area, q.choices);
  } else {
    renderInput(area);
  }

  // Korte animatie
  const card = document.querySelector('.game-card');
  card.classList.remove('slide-in');
  void card.offsetWidth;
  card.classList.add('slide-in');
}

function renderMultipleChoice(container, choices) {
  const grid = document.createElement('div');
  grid.className = 'choices-grid';
  choices.forEach(choice => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.textContent = choice;
    btn.addEventListener('click', () => submitAnswer(choice));
    grid.appendChild(btn);
  });
  container.appendChild(grid);
}

function renderInput(container) {
  const wrap = document.createElement('div');
  wrap.className = 'input-wrap';

  const input = document.createElement('input');
  input.type = 'number';
  input.inputMode = 'numeric';
  input.pattern = '[0-9]*';
  input.id = 'answer-input';
  input.className = 'answer-input';
  input.placeholder = '?';
  input.min = '0';
  input.max = '999';
  input.autocomplete = 'off';

  const btn = document.createElement('button');
  btn.className = 'btn btn-check';
  btn.textContent = 'Controleer ✓';

  const doSubmit = () => {
    const val = input.value.trim();
    if (val !== '') submitAnswer(parseInt(val, 10));
  };

  btn.addEventListener('click', doSubmit);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') doSubmit(); });

  wrap.appendChild(input);
  wrap.appendChild(btn);
  container.appendChild(wrap);
  setTimeout(() => input.focus(), 80);
}

// ── Antwoord verwerken ────────────────────────────────────────────────────────
function submitAnswer(answer) {
  // Invoer uitschakelen
  $('answer-area').querySelectorAll('button, input').forEach(el => el.disabled = true);

  const result = Game.checkAnswer(answer);
  if (!result) return;

  $('score-correct').textContent = Game.correct;
  $('score-wrong').textContent = Game.wrong;

  showFeedback(result.isCorrect, result.correctAnswer);

  const delay = result.isCorrect ? 700 : 1600;
  feedbackTimer = setTimeout(() => {
    const more = Game.advance();
    if (more) {
      renderQuestion();
    } else {
      endGame();
    }
  }, delay);
}

function showFeedback(isCorrect, correctAnswer) {
  const area = $('feedback-area');
  const icon = $('feedback-icon');
  const text = $('feedback-text');

  area.classList.remove('hidden', 'fb-correct', 'fb-wrong');
  if (isCorrect) {
    area.classList.add('fb-correct');
    icon.textContent = '✓';
    text.textContent = randomPositive();
  } else {
    area.classList.add('fb-wrong');
    icon.textContent = '✗';
    text.textContent = `Het antwoord is ${correctAnswer}`;
  }
}

// ── Timer ─────────────────────────────────────────────────────────────────────
function updateTimerDisplay(remaining) {
  const el = $('timer-display');
  const wrap = $('game-timer');
  el.textContent = formatTime(remaining);
  wrap.classList.toggle('warn',   remaining <= 60 && remaining > 30);
  wrap.classList.toggle('danger', remaining <= 30);
}

function handleTimeUp() {
  if (feedbackTimer) clearTimeout(feedbackTimer);
  endGame();
}

// ── Einde spel ────────────────────────────────────────────────────────────────
function endGame() {
  Game.stop();
  const results = Game.getResults();
  lastResults = results;

  if (results.passed) {
    progress = Storage.updateLevel(results.level.id, results.stars, results.elapsed, results.correct, results.total);

    if (results.level.isDiploma && results.stars >= 1) {
      Storage.setDiploma(results.elapsed);
      progress = Storage.get();
      showDiploma(results);
      return;
    }
  }

  showResults(results);
}

// ── Resultaten ────────────────────────────────────────────────────────────────
function showResults(results) {
  showScreen('screen-results');

  const p = results.passed;
  $('results-emoji').textContent = p ? (results.stars === 3 ? '🌟' : '🎉') : '😕';
  $('result-title').textContent = p ? starTitle(results.stars) : 'Probeer het opnieuw!';
  $('result-subtitle').textContent = p
    ? `${results.correct} van ${results.total} goed!`
    : `Je had ${results.correct} van ${results.total} goed. Je hebt minimaal ${results.level.stars[0]} nodig.`;

  // Sterren tonen
  [1, 2, 3].forEach(s => {
    const el = $(`star-${s}`);
    el.textContent = results.stars >= s ? '★' : '☆';
    el.className = 'star ' + (results.stars >= s ? 'star-earned' : 'star-empty');
  });
  setTimeout(() => animateStars(results.stars), 200);

  $('result-correct').textContent = results.correct;
  $('result-wrong').textContent = results.wrong;
  $('result-time').textContent = formatTime(results.elapsed);

  // Volgende knop
  const nextBtn = $('btn-next-level');
  const nextId = results.level.id + 1;
  if (p && nextId <= LEVELS.length) {
    nextBtn.style.display = '';
    nextBtn.textContent = 'Volgende →';
  } else if (p && nextId > LEVELS.length) {
    nextBtn.style.display = '';
    nextBtn.textContent = 'Klaar! 🏆';
  } else {
    nextBtn.style.display = 'none';
  }
}

function starTitle(stars) {
  if (stars === 3) return 'Geweldig! Drie sterren! 🌟';
  if (stars === 2) return 'Goed gedaan! Twee sterren!';
  return 'Level gehaald! Eén ster!';
}

function animateStars(count) {
  for (let i = 1; i <= count; i++) {
    setTimeout(() => {
      const el = $(`star-${i}`);
      el.classList.add('pop');
    }, i * 300);
  }
}

// ── Diploma ───────────────────────────────────────────────────────────────────
function showDiploma(results) {
  showScreen('screen-diploma');
  $('diploma-name').textContent = progress.playerName;
  $('diploma-time').textContent = formatTime(results.elapsed);

  const date = new Date();
  $('diploma-date').textContent = date.toLocaleDateString('nl-NL', {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  startConfetti();
}

function startConfetti() {
  const container = $('confetti');
  container.innerHTML = '';
  const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#98D8C8', '#FFA07A', '#DDA0DD'];
  for (let i = 0; i < 120; i++) {
    const el = document.createElement('div');
    el.className = 'confetto';
    el.style.left = `${Math.random() * 100}vw`;
    el.style.animationDelay = `${Math.random() * 4}s`;
    el.style.animationDuration = `${2 + Math.random() * 3}s`;
    el.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    const size = 6 + Math.random() * 10;
    el.style.width = size + 'px';
    el.style.height = size + 'px';
    el.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    container.appendChild(el);
  }
}

// ── Modal ────────────────────────────────────────────────────────────────────
function showModal(message, onConfirm) {
  $('modal-text').textContent = message;
  $('modal-overlay').classList.remove('hidden');

  const old = $('modal-confirm');
  const fresh = old.cloneNode(true);
  old.replaceWith(fresh);
  fresh.addEventListener('click', () => {
    hideModal();
    onConfirm();
  });
}

function hideModal() {
  $('modal-overlay').classList.add('hidden');
}

// ── Event listeners ───────────────────────────────────────────────────────────
function setupListeners() {
  // Welkomstscherm
  $('btn-start-new').addEventListener('click', () => {
    const name = $('player-name-input').value.trim();
    if (name) {
      progress = Storage.createNew(name);
      showWelcomeBack();
    } else {
      $('player-name-input').focus();
      $('player-name-input').classList.add('shake');
      setTimeout(() => $('player-name-input').classList.remove('shake'), 500);
    }
  });

  $('player-name-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') $('btn-start-new').click();
  });

  $('btn-play').addEventListener('click', () => {
    showScreen('screen-levels');
    renderLevelMap();
  });

  $('btn-reset').addEventListener('click', () => {
    showModal('Wil je echt opnieuw beginnen?\nAl je voortgang gaat verloren!', () => {
      Storage.reset();
      progress = null;
      showScreen('screen-welcome');
      showNewPlayer();
      $('player-name-input').value = '';
    });
  });

  // Levelkaart
  $('btn-levels-home').addEventListener('click', () => {
    showScreen('screen-welcome');
    loadProgress();
  });

  // Spelscherm
  $('btn-game-exit').addEventListener('click', () => {
    showModal('Wil je dit level verlaten?\nJe voortgang in dit level gaat verloren.', () => {
      Game.stop();
      if (feedbackTimer) clearTimeout(feedbackTimer);
      showScreen('screen-levels');
      renderLevelMap();
    });
  });

  // Resultaten
  $('btn-retry').addEventListener('click', () => startLevel(activeLevelId));

  $('btn-next-level').addEventListener('click', () => {
    const nextId = activeLevelId + 1;
    if (nextId <= LEVELS.length && Storage.isLevelUnlocked(nextId)) {
      startLevel(nextId);
    } else {
      showScreen('screen-levels');
      renderLevelMap();
    }
  });

  $('btn-to-map').addEventListener('click', () => {
    showScreen('screen-levels');
    renderLevelMap();
  });

  // Diploma
  $('btn-diploma-home').addEventListener('click', () => {
    showScreen('screen-welcome');
    loadProgress();
  });

  // Modal
  $('modal-cancel').addEventListener('click', hideModal);
  $('modal-overlay').addEventListener('click', e => {
    if (e.target === $('modal-overlay')) hideModal();
  });
}
