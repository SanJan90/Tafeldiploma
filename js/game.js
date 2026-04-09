const Game = {
  level: null,
  questions: [],
  qIndex: 0,
  correct: 0,
  wrong: 0,
  startTime: null,
  timerInterval: null,
  timeElapsed: 0,
  onTimerTick: null, // callback(remaining)
  onTimeUp: null,    // callback()

  start(level) {
    this.level = level;
    this.questions = this._generateQuestions(level);
    this.qIndex = 0;
    this.correct = 0;
    this.wrong = 0;
    this.timeElapsed = 0;
    this.startTime = Date.now();

    if (level.timeLimit > 0) {
      this._startTimer(level.timeLimit);
    }
  },

  currentQuestion() {
    return this.questions[this.qIndex] || null;
  },

  checkAnswer(answer) {
    const q = this.currentQuestion();
    if (!q) return null;
    const isCorrect = parseInt(answer, 10) === q.answer;
    if (isCorrect) this.correct++; else this.wrong++;
    return { isCorrect, correctAnswer: q.answer };
  },

  // Returns true if there are more questions
  advance() {
    this.qIndex++;
    return this.qIndex < this.questions.length;
  },

  getResults() {
    const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
    const { level, correct, wrong, questions } = this;
    const total = questions.length;

    let stars = 0;
    if (correct >= level.stars[2]) stars = 3;
    else if (correct >= level.stars[1]) stars = 2;
    else if (correct >= level.stars[0]) stars = 1;

    return { level, correct, wrong, total, elapsed, stars, passed: stars >= 1 };
  },

  stop() {
    this._clearTimer();
  },

  _startTimer(limit) {
    this._clearTimer();
    this.timerInterval = setInterval(() => {
      this.timeElapsed = Math.floor((Date.now() - this.startTime) / 1000);
      const remaining = Math.max(0, limit - this.timeElapsed);
      if (this.onTimerTick) this.onTimerTick(remaining);
      if (remaining <= 0) {
        this._clearTimer();
        if (this.onTimeUp) this.onTimeUp();
      }
    }, 250);
  },

  _clearTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  },

  _generateQuestions(level) {
    // Genereer alle mogelijke sommen voor de gegeven tafels
    const pool = [];
    for (const t of level.tables) {
      for (let i = 1; i <= 10; i++) {
        pool.push({ a: t, b: i, answer: t * i });
      }
    }

    // Schud en pak het benodigde aantal (met herhaling als nodig)
    const shuffled = this._shuffle([...pool]);
    const questions = [];

    for (let i = 0; i < level.count; i++) {
      const q = shuffled[i % shuffled.length];
      const type = this._getType(level.type, i);
      questions.push({
        a: q.a,
        b: q.b,
        answer: q.answer,
        type,
        choices: type === 'mc' ? this._generateChoices(q.a, q.b, q.answer) : null,
      });
    }

    return questions;
  },

  _getType(levelType, index) {
    switch (levelType) {
      case 'mc':          return 'mc';
      case 'input':       return 'input';
      case 'alternating': return index % 2 === 0 ? 'mc' : 'input';
      case 'input-heavy': return index % 3 === 0 ? 'mc' : 'input';
      default:            return 'mc';
    }
  },

  _generateChoices(a, b, correct) {
    const set = new Set([correct]);

    // Plausibele afleiders: nabijgelegen vermenigvuldigingen
    const candidates = [
      a * (b - 1), a * (b + 1),
      (a - 1) * b, (a + 1) * b,
      correct - 1, correct + 1,
      correct - 2, correct + 2,
      correct + 5, correct - 5,
    ].filter(n => n > 0 && n !== correct);

    const shuffled = this._shuffle(candidates);
    for (const n of shuffled) {
      if (set.size >= 4) break;
      set.add(n);
    }

    // Vul aan met willekeurige getallen als nodig
    let tries = 0;
    while (set.size < 4 && tries < 50) {
      const r = Math.floor(Math.random() * (correct + 20)) + 1;
      if (!set.has(r)) set.add(r);
      tries++;
    }

    return this._shuffle([...set]);
  },

  _shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },
};
