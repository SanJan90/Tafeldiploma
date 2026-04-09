const STORAGE_KEY = 'tafeldiploma_v1';

const Storage = {
  get() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      return null;
    }
  },

  save(progress) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (e) {
      console.warn('Kon voortgang niet opslaan:', e);
    }
  },

  createNew(playerName) {
    const progress = {
      playerName,
      levelProgress: {},
      diplomaEarned: false,
      diplomaTime: null,
      diplomaDate: null,
      totalStars: 0,
      createdAt: new Date().toISOString(),
      lastPlayedAt: new Date().toISOString(),
    };
    this.save(progress);
    return progress;
  },

  updateLevel(levelId, stars, timeSeconds, correct, total) {
    const progress = this.get();
    if (!progress) return null;

    const existing = progress.levelProgress[levelId];

    // Alleen opslaan als beter (meer sterren, of zelfde sterren maar sneller)
    if (!existing || stars > existing.stars ||
        (stars === existing.stars && timeSeconds < existing.timeSeconds)) {
      progress.levelProgress[levelId] = {
        stars,
        timeSeconds,
        correct,
        total,
        completedAt: new Date().toISOString(),
      };
    }

    // Totaal sterren herberekenen
    progress.totalStars = Object.values(progress.levelProgress)
      .reduce((sum, lp) => sum + (lp.stars || 0), 0);

    progress.lastPlayedAt = new Date().toISOString();
    this.save(progress);
    return progress;
  },

  setDiploma(timeSeconds) {
    const progress = this.get();
    if (!progress) return;
    progress.diplomaEarned = true;
    progress.diplomaTime = timeSeconds;
    progress.diplomaDate = new Date().toISOString();
    this.save(progress);
  },

  getLevelStars(levelId) {
    const progress = this.get();
    return progress?.levelProgress[levelId]?.stars || 0;
  },

  isLevelUnlocked(levelId) {
    if (levelId === 1) return true;
    const progress = this.get();
    if (!progress) return levelId === 1;
    // Level is beschikbaar als het vorige level minimaal 1 ster heeft
    return (progress.levelProgress[levelId - 1]?.stars || 0) >= 1;
  },

  getCompletedCount() {
    const progress = this.get();
    if (!progress) return 0;
    return Object.values(progress.levelProgress).filter(lp => lp.stars >= 1).length;
  },

  reset() {
    localStorage.removeItem(STORAGE_KEY);
  },
};
