// Persistent progress & preferences storage for DevOps Learning Hub

(function () {
  const BASE_STORAGE_KEY = 'minhng_devops_learn_v1';
  let activeStorageKey = BASE_STORAGE_KEY;
  const changeListeners = new Set();

  function getDefaultState() {
    return {
      topics: {} // { [topicId]: { readSections: [], answers: { [qId]: { selected, correct, updatedAt } }, bookmarks: [], examHistory: [] } }
    };
  }

  function normalizeState(parsed) {
    if (!parsed || typeof parsed !== 'object') return getDefaultState();
    const topics = parsed.topics && typeof parsed.topics === 'object' ? { ...parsed.topics } : {};
    if (topics.cloud && !topics.aws) {
      topics.aws = topics.cloud;
      delete topics.cloud;
    }
    return {
      ...getDefaultState(),
      ...parsed,
      topics
    };
  }

  function loadStateByKey(key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      return normalizeState(JSON.parse(raw));
    } catch {
      return null;
    }
  }

  function loadState() {
    return loadStateByKey(activeStorageKey) || getDefaultState();
  }

  function emitChange(state) {
    changeListeners.forEach(fn => {
      try {
        fn(state);
      } catch (err) {
        console.warn('Storage subscriber error:', err);
      }
    });
  }

  function saveState(state, opts = {}) {
    try {
      localStorage.setItem(activeStorageKey, JSON.stringify(state));
      if (opts.silent !== true) {
        emitChange(state);
      }
    } catch (err) {
      console.warn('Could not save learning progress:', err);
    }
  }

  function ensureTopic(state, topicId) {
    if (!state.topics[topicId]) {
      state.topics[topicId] = {
        readSections: [],
        answers: {},
        bookmarks: [],
        examHistory: []
      };
    } else if (!Array.isArray(state.topics[topicId].examHistory)) {
      state.topics[topicId].examHistory = [];
    }
    return state.topics[topicId];
  }

  function mergeTopicObjects(localT, remoteT) {
    const a = localT || { readSections: [], answers: {}, bookmarks: [], examHistory: [] };
    const b = remoteT || { readSections: [], answers: {}, bookmarks: [], examHistory: [] };

    const readSections = Array.from(new Set([...(a.readSections || []), ...(b.readSections || [])]));
    const bookmarks = Array.from(new Set([...(a.bookmarks || []), ...(b.bookmarks || [])]));

    const answers = { ...(a.answers || {}) };
    for (const [qId, rec] of Object.entries(b.answers || {})) {
      const existing = answers[qId];
      if (!existing || Number(rec.updatedAt || 0) >= Number(existing.updatedAt || 0)) {
        answers[qId] = rec;
      }
    }

    const histMap = new Map();
    for (const entry of [...(a.examHistory || []), ...(b.examHistory || [])]) {
      if (entry && entry.createdAt) {
        histMap.set(`${entry.createdAt}_${entry.mode}_${entry.score}`, entry);
      }
    }
    const examHistory = Array.from(histMap.values())
      .sort((x, y) => Number(y.createdAt || 0) - Number(x.createdAt || 0))
      .slice(0, 30);

    return { readSections, answers, bookmarks, examHistory };
  }

  window.LearnStorage = {
    setActiveUser(user) {
      const nextKey = user && user.uid && user.uid !== 'guest'
        ? `${BASE_STORAGE_KEY}_u_${String(user.uid).replace(/[^a-zA-Z0-9_-]/g, '_')}`
        : BASE_STORAGE_KEY;

      if (nextKey !== BASE_STORAGE_KEY && !loadStateByKey(nextKey)) {
        // Migrate existing anonymous local progress on first login so nothing is lost
        const legacy = loadStateByKey(BASE_STORAGE_KEY);
        if (legacy && Object.keys(legacy.topics || {}).length > 0) {
          try {
            localStorage.setItem(nextKey, JSON.stringify(legacy));
          } catch {
            // ignore
          }
        }
      }
      activeStorageKey = nextKey;
    },

    exportState() {
      return loadState();
    },

    mergeRemoteState(remoteRaw) {
      const remote = normalizeState(remoteRaw);
      const local = loadState();
      const mergedTopics = { ...local.topics };
      for (const [topicId, rTopic] of Object.entries(remote.topics || {})) {
        mergedTopics[topicId] = mergeTopicObjects(mergedTopics[topicId], rTopic);
      }
      saveState({ topics: mergedTopics }, { silent: true });
    },

    subscribe(fn) {
      changeListeners.add(fn);
      return () => changeListeners.delete(fn);
    },

    getTopicProgress(topicId) {
      const state = loadState();
      return ensureTopic(state, topicId);
    },

    recordExamResult(topicId, result) {
      const state = loadState();
      const t = ensureTopic(state, topicId);
      t.examHistory.unshift({
        mode: result.mode,
        label: result.label || result.mode,
        score: Number(result.score || 0),
        total: Number(result.total || 0),
        pct: Number(result.pct || 0),
        elapsedMs: Number(result.elapsedMs || 0),
        timedOut: Boolean(result.timedOut),
        createdAt: Date.now()
      });
      t.examHistory = t.examHistory.slice(0, 30);
      saveState(state);
    },

    getExamHistory(topicId) {
      const t = this.getTopicProgress(topicId);
      return Array.isArray(t.examHistory) ? t.examHistory : [];
    },

    toggleSectionRead(topicId, sectionId) {
      const state = loadState();
      const t = ensureTopic(state, topicId);
      const idx = t.readSections.indexOf(sectionId);
      if (idx >= 0) {
        t.readSections.splice(idx, 1);
      } else {
        t.readSections.push(sectionId);
      }
      saveState(state);
      return idx < 0;
    },

    recordAnswer(topicId, questionId, selectedIndex, isCorrect) {
      const state = loadState();
      const t = ensureTopic(state, topicId);
      t.answers[String(questionId)] = {
        selected: selectedIndex,
        correct: Boolean(isCorrect),
        updatedAt: Date.now()
      };
      saveState(state);
    },

    resetTopicQuiz(topicId) {
      const state = loadState();
      const t = ensureTopic(state, topicId);
      t.answers = {};
      saveState(state);
    },

    toggleBookmark(topicId, questionId) {
      const state = loadState();
      const t = ensureTopic(state, topicId);
      const idNum = Number(questionId);
      const idx = t.bookmarks.indexOf(idNum);
      if (idx >= 0) {
        t.bookmarks.splice(idx, 1);
      } else {
        t.bookmarks.push(idNum);
      }
      saveState(state);
      return idx < 0;
    },

    getTopicStats(topicId, totalQuestions = 100) {
      const t = this.getTopicProgress(topicId);
      const entries = Object.values(t.answers || {});
      const answered = entries.length;
      const correct = entries.filter(e => e.correct).length;
      const wrong = answered - correct;
      const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0;
      const masteryPct = totalQuestions > 0 ? Math.round((correct / totalQuestions) * 100) : 0;
      return {
        answered,
        correct,
        wrong,
        accuracy,
        masteryPct,
        readCount: (t.readSections || []).length,
        bookmarkCount: (t.bookmarks || []).length
      };
    },

    getOverallStats() {
      const topics = window.DEVOPS_TOPICS || [];
      let totalQuestions = 0;
      let totalAnswered = 0;
      let totalCorrect = 0;
      let totalRead = 0;
      for (const topic of topics) {
        const qCount = topic.questionCount || 100;
        totalQuestions += qCount;
        const s = this.getTopicStats(topic.id, qCount);
        totalAnswered += s.answered;
        totalCorrect += s.correct;
        totalRead += s.readCount;
      }
      return {
        totalTopics: topics.length,
        totalQuestions,
        totalAnswered,
        totalCorrect,
        totalRead,
        overallPct: totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0
      };
    },

    resetAll() {
      saveState(getDefaultState());
    }
  };

  // Theme manager synced with blog's localStorage.theme
  window.LearnTheme = {
    init() {
      const saved = localStorage.getItem('theme');
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      const theme = saved || (prefersDark ? 'dark' : 'light');
      this.apply(theme);
    },
    apply(theme) {
      document.documentElement.setAttribute('data-theme', theme);
      localStorage.setItem('theme', theme);
      const btns = document.querySelectorAll('[data-theme-toggle]');
      btns.forEach(btn => {
        const icon = btn.querySelector('i');
        const label = btn.querySelector('span');
        if (icon) icon.className = theme === 'dark' ? 'fa-regular fa-sun' : 'fa-regular fa-moon';
        if (label) label.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
      });
    },
    toggle() {
      const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      this.apply(current === 'dark' ? 'light' : 'dark');
    }
  };

  // Persistent reflowable text zoom (scales root rem so text enlarges and fits the viewport cleanly)
  const FONT_SCALE_KEY = 'minhng_learn_font_scale_v1';
  const MIN_FONT_SCALE = 0.85;
  const MAX_FONT_SCALE = 2.0;
  let zoomToastTimer = null;

  function clampScale(val) {
    const n = Number(val);
    if (!Number.isFinite(n)) return 1;
    return Math.round(Math.min(MAX_FONT_SCALE, Math.max(MIN_FONT_SCALE, n)) * 100) / 100;
  }

  function ensureZoomToast() {
    let toast = document.getElementById('learn-zoom-toast');
    if (!toast && document.body) {
      toast = document.createElement('div');
      toast.id = 'learn-zoom-toast';
      toast.className = 'zoom-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      toast.innerHTML = `
        <span id="learn-zoom-toast-text">Cỡ chữ: 100%</span>
        <button class="zoom-toast-reset" type="button" id="learn-zoom-toast-reset">100%</button>
      `;
      document.body.appendChild(toast);
      const resetBtn = document.getElementById('learn-zoom-toast-reset');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => window.LearnFontScale.reset({ showToast: true }));
      }
    }
    return toast;
  }

  function showZoomToast(scale) {
    const toast = ensureZoomToast();
    if (!toast) return;
    const pct = Math.round(scale * 100);
    const textEl = document.getElementById('learn-zoom-toast-text');
    const resetBtn = document.getElementById('learn-zoom-toast-reset');
    if (textEl) textEl.textContent = `Cỡ chữ: ${pct}%`;
    if (resetBtn) resetBtn.style.display = pct === 100 ? 'none' : '';
    toast.classList.add('visible');
    if (zoomToastTimer) clearTimeout(zoomToastTimer);
    zoomToastTimer = setTimeout(() => {
      toast.classList.remove('visible');
    }, 1500);
  }

  window.LearnFontScale = {
    MIN: MIN_FONT_SCALE,
    MAX: MAX_FONT_SCALE,

    get() {
      try {
        const raw = localStorage.getItem(FONT_SCALE_KEY);
        if (raw !== null) return clampScale(parseFloat(raw));
      } catch {
        // ignore
      }
      return 1;
    },

    syncUi(scale) {
      const pct = Math.round(scale * 100);
      document.querySelectorAll('[data-font-scale-label]').forEach(el => {
        el.textContent = `${pct}%`;
      });
      document.querySelectorAll('[data-font-zoom="out"]').forEach(btn => {
        btn.disabled = scale <= MIN_FONT_SCALE + 0.001;
      });
      document.querySelectorAll('[data-font-zoom="in"]').forEach(btn => {
        btn.disabled = scale >= MAX_FONT_SCALE - 0.001;
      });
    },

    apply(scale, opts = {}) {
      const clamped = clampScale(scale);
      document.documentElement.style.setProperty('--learn-font-scale', String(clamped));
      if (opts.persist !== false) {
        try {
          localStorage.setItem(FONT_SCALE_KEY, String(clamped));
        } catch {
          // ignore
        }
      }
      this.syncUi(clamped);
      if (opts.showToast) {
        showZoomToast(clamped);
      }
      return clamped;
    },

    step(delta, opts = {}) {
      const current = clampScale(
        parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--learn-font-scale')) || this.get()
      );
      return this.apply(current + delta, { showToast: true, ...opts });
    },

    reset(opts = {}) {
      return this.apply(1, { showToast: true, ...opts });
    },

    init() {
      return this.apply(this.get(), { persist: false, showToast: false });
    }
  };

  // Apply saved font scale immediately to prevent layout flash
  window.LearnFontScale.init();
})();

