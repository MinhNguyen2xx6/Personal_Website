// Topic Detail Page (/learn/topic/?id=<slug>) - Detailed Theory + 100-Question Quiz Engine

(function () {
  const { escapeHtml, renderInlineMarkdown, getBaseUrl, hubUrl, topicUrl, renderSidebar } = window.LearnShell;

  let topicData = null;
  let topicMeta = null;
  let activeTab = 'theory'; // 'theory' | 'quiz'

  // Theory filter state
  let theorySearch = '';
  let theoryOnlyUnread = false;

  // Quiz state
  let quizMode = 'practice'; // 'practice' | 'exam' | 'wrong' | 'bookmarked'
  let filterDifficulty = 'all';
  let filterCategory = 'all';
  let isShuffled = false;
  let activeQuestions = [];
  let currentIndex = 0;

  // Exam mode ephemeral state
  let examAnswers = {}; // { [qId]: selectedIndex }
  let examSubmitted = false;
  let examStartTime = 0;
  let examTimerInterval = null;

  const OPTION_LETTERS = ['A', 'B', 'C', 'D'];
  const DIFF_LABELS = {
    basic: { text: 'Cơ bản', cls: 'green' },
    intermediate: { text: 'Trung bình', cls: 'amber' },
    advanced: { text: 'Nâng cao', cls: 'purple' }
  };

  function getTopicIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return (params.get('id') || 'docker').trim();
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function updateHeaderStats() {
    if (!topicData) return;
    const totalQ = topicData.questions.length;
    const totalSec = topicData.theory.length;
    const stats = window.LearnStorage.getTopicStats(topicData.id, totalQ);

    const mount = document.getElementById('topic-properties');
    if (mount) {
      mount.innerHTML = `
        <div class="prop-item">
          <span class="prop-label">Lí thuyết:</span>
          <span class="prop-value">${stats.readCount}/${totalSec} chương đã học</span>
        </div>
        <div class="prop-item">
          <span class="prop-label">Trắc nghiệm:</span>
          <span class="prop-value">${stats.answered}/${totalQ} câu đã làm</span>
        </div>
        <div class="prop-item">
          <span class="prop-label">Chính xác:</span>
          <span class="prop-value" style="color:var(--green);">${stats.correct} đúng (${stats.accuracy}%)</span>
        </div>
        <div class="prop-item">
          <span class="prop-label">Đánh dấu:</span>
          <span class="prop-value">${stats.bookmarkCount} câu</span>
        </div>
      `;
    }

    const tabQuizBadge = document.getElementById('tab-quiz-count');
    if (tabQuizBadge) tabQuizBadge.textContent = `${totalQ} câu`;

    const tabTheoryBadge = document.getElementById('tab-theory-count');
    if (tabTheoryBadge) tabTheoryBadge.textContent = `${stats.readCount}/${totalSec}`;

    // Refresh sidebar progress badges too
    renderSidebar(topicData.id);
  }

  function renderTopicHeader() {
    const bcCurrent = document.getElementById('breadcrumb-current');
    if (bcCurrent) bcCurrent.textContent = topicData.shortTitle || topicData.title;

    document.title = `${topicData.title} | DevOps Learn — MinhNG`;

    const hero = document.getElementById('topic-hero');
    if (hero) {
      const accent = topicMeta ? topicMeta.accent : 'blue';
      hero.innerHTML = `
        <div class="page-emoji-row">
          <span class="page-emoji">${topicData.icon || '📘'}</span>
          <span class="notion-tag ${accent}">${escapeHtml(topicData.category)}</span>
          <span class="notion-tag">${topicData.theory.length} chương lí thuyết</span>
          <span class="notion-tag green">${topicData.questions.length} câu trắc nghiệm</span>
        </div>
        <h1 class="page-title">${escapeHtml(topicData.title)}</h1>
        <p class="page-subtitle">${escapeHtml(topicData.description)}</p>
        <div class="notion-properties" id="topic-properties"></div>
      `;
    }
    updateHeaderStats();
  }

  /* =========================================================
     Tab 1: Detailed Theory (Notion Document)
     ========================================================= */
  function normalizeParagraphs(content) {
    if (Array.isArray(content)) return content;
    if (typeof content === 'string') {
      return content.split(/\n\s*\n/).map(s => s.trim()).filter(Boolean);
    }
    return [];
  }

  function renderTheory() {
    const mount = document.getElementById('theory-tab-content');
    if (!mount || !topicData) return;

    const progress = window.LearnStorage.getTopicProgress(topicData.id);
    const readSet = new Set(progress.readSections || []);
    const term = theorySearch.trim().toLowerCase();

    const filtered = topicData.theory.filter(sec => {
      if (theoryOnlyUnread && readSet.has(sec.id)) return false;
      if (!term) return true;
      const hay = [
        sec.title,
        sec.summary,
        ...normalizeParagraphs(sec.content),
        ...(sec.keyPoints || []),
        sec.code ? sec.code.snippet : '',
        sec.callout ? sec.callout.text : ''
      ].join(' ').toLowerCase();
      return hay.includes(term);
    });

    const tocItems = topicData.theory.map(sec => {
      const learned = readSet.has(sec.id);
      return `
        <li>
          <a class="toc-link" href="#${escapeHtml(sec.id)}">
            <span>${escapeHtml(sec.title)}</span>
            ${learned ? '<i class="fa-solid fa-check toc-check"></i>' : ''}
          </a>
        </li>
      `;
    }).join('');

    const sectionsHtml = filtered.length
      ? filtered.map(sec => {
          const learned = readSet.has(sec.id);

          const paragraphs = normalizeParagraphs(sec.content)
            .map(p => `<p class="theory-paragraph">${renderInlineMarkdown(p)}</p>`)
            .join('');

          const keyPoints = (sec.keyPoints && sec.keyPoints.length)
            ? `<ul class="theory-keypoints">${sec.keyPoints.map(k => `<li>${renderInlineMarkdown(k)}</li>`).join('')}</ul>`
            : '';

          const tableHtml = sec.table && sec.table.headers
            ? `
              <div class="notion-table-wrap">
                <table class="notion-table">
                  <thead>
                    <tr>${sec.table.headers.map(h => `<th>${escapeHtml(h)}</th>`).join('')}</tr>
                  </thead>
                  <tbody>
                    ${(sec.table.rows || []).map(row => `<tr>${row.map(cell => `<td>${renderInlineMarkdown(cell)}</td>`).join('')}</tr>`).join('')}
                  </tbody>
                </table>
              </div>
            `
            : '';

          const codeHtml = sec.code && sec.code.snippet
            ? `
              <div class="code-block">
                <div class="code-block-header">
                  <span><span class="code-lang">${escapeHtml(sec.code.lang || 'code')}</span> ${sec.code.title ? '· ' + escapeHtml(sec.code.title) : ''}</span>
                  <button class="copy-code-btn" type="button" data-copy-code="${escapeHtml(sec.id)}">
                    <i class="fa-regular fa-copy"></i> Copy
                  </button>
                </div>
                <pre><code id="code-${escapeHtml(sec.id)}">${escapeHtml(sec.code.snippet)}</code></pre>
              </div>
            `
            : '';

          const calloutIcon = sec.callout
            ? (sec.callout.type === 'warning' ? '⚠️' : sec.callout.type === 'tip' ? '💡' : '📌')
            : '';

          const calloutHtml = sec.callout
            ? `
              <div class="notion-callout ${escapeHtml(sec.callout.type || 'info')}">
                <div class="callout-icon">${calloutIcon}</div>
                <div>
                  ${sec.callout.title ? `<div class="callout-title">${escapeHtml(sec.callout.title)}</div>` : ''}
                  <div>${renderInlineMarkdown(sec.callout.text)}</div>
                </div>
              </div>
            `
            : '';

          return `
            <article class="theory-section-card ${learned ? 'learned' : ''}" id="${escapeHtml(sec.id)}">
              <div class="theory-sec-header">
                <h2 class="theory-sec-title">${escapeHtml(sec.title)}</h2>
                <button class="learned-toggle ${learned ? 'checked' : ''}" type="button" data-toggle-learned="${escapeHtml(sec.id)}">
                  <i class="fa-solid ${learned ? 'fa-circle-check' : 'fa-regular fa-circle'}"></i>
                  <span>${learned ? 'Đã học' : 'Đánh dấu đã học'}</span>
                </button>
              </div>
              ${sec.summary ? `<p class="theory-sec-summary">${escapeHtml(sec.summary)}</p>` : ''}
              ${paragraphs}
              ${keyPoints}
              ${tableHtml}
              ${codeHtml}
              ${calloutHtml}
            </article>
          `;
        }).join('')
      : `<div class="empty-state">Không có chương lí thuyết nào khớp với bộ lọc hiện tại.</div>`;

    mount.innerHTML = `
      <div class="theory-controls">
        <div class="search-input-wrap">
          <i class="fa-solid fa-magnifying-glass"></i>
          <input type="text" class="notion-input" id="theory-search-input" value="${escapeHtml(theorySearch)}" placeholder="Tìm trong lí thuyết ${escapeHtml(topicData.shortTitle)}...">
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="pill-btn ${theoryOnlyUnread ? 'primary' : ''}" type="button" id="toggle-unread-btn">
            <i class="fa-regular fa-eye"></i> Chỉ hiện chưa học
          </button>
          <button class="pill-btn primary" type="button" id="jump-to-quiz-top">
            ✍️ Luyện tập ${topicData.questions.length} câu →
          </button>
        </div>
      </div>

      <div class="theory-layout">
        <div>
          ${sectionsHtml}
          <div class="notion-callout tip" style="justify-content:space-between;align-items:center;flex-wrap:wrap;margin-top:24px;">
            <div style="display:flex;gap:12px;align-items:center;">
              <span class="callout-icon">🎯</span>
              <div>
                <div class="callout-title">Sẵn sàng kiểm tra kiến thức ${escapeHtml(topicData.shortTitle)}?</div>
                <div>Chuyển sang bộ ${topicData.questions.length} câu hỏi trắc nghiệm có giải thích chi tiết từng câu.</div>
              </div>
            </div>
            <button class="pill-btn primary" type="button" id="jump-to-quiz-bottom">Bắt đầu làm trắc nghiệm →</button>
          </div>
        </div>

        <aside class="toc-panel" aria-label="Mục lục lí thuyết">
          <div class="toc-title">Mục lục (${readSet.size}/${topicData.theory.length})</div>
          <ul class="toc-list">${tocItems}</ul>
        </aside>
      </div>
    `;

    // Bind events
    const searchInput = document.getElementById('theory-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', e => {
        theorySearch = e.target.value;
        const pos = e.target.selectionStart;
        renderTheory();
        const nextInput = document.getElementById('theory-search-input');
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(pos, pos);
        }
      });
    }

    const unreadBtn = document.getElementById('toggle-unread-btn');
    if (unreadBtn) {
      unreadBtn.addEventListener('click', () => {
        theoryOnlyUnread = !theoryOnlyUnread;
        renderTheory();
      });
    }

    ['jump-to-quiz-top', 'jump-to-quiz-bottom'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', () => switchTab('quiz'));
    });

    mount.querySelectorAll('[data-toggle-learned]').forEach(btn => {
      btn.addEventListener('click', () => {
        const secId = btn.getAttribute('data-toggle-learned');
        window.LearnStorage.toggleSectionRead(topicData.id, secId);
        updateHeaderStats();
        renderTheory();
      });
    });

    mount.querySelectorAll('[data-copy-code]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const secId = btn.getAttribute('data-copy-code');
        const codeEl = document.getElementById(`code-${secId}`);
        if (!codeEl) return;
        try {
          await navigator.clipboard.writeText(codeEl.textContent);
          btn.innerHTML = '<i class="fa-solid fa-check"></i> Copied';
          setTimeout(() => {
            btn.innerHTML = '<i class="fa-regular fa-copy"></i> Copy';
          }, 1400);
        } catch {
          btn.textContent = 'Copy failed';
        }
      });
    });
  }

  /* =========================================================
     Tab 2: 100-Question Interactive Quiz Engine
     ========================================================= */
  function stopExamTimer() {
    if (examTimerInterval) {
      clearInterval(examTimerInterval);
      examTimerInterval = null;
    }
  }

  function formatElapsed(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const m = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const s = String(totalSec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function startExamMode() {
    stopExamTimer();
    quizMode = 'exam';
    examAnswers = {};
    examSubmitted = false;
    examStartTime = Date.now();
    activeQuestions = shuffleArray(topicData.questions).slice(0, Math.min(20, topicData.questions.length));
    currentIndex = 0;

    examTimerInterval = setInterval(() => {
      const timerEl = document.getElementById('exam-timer-display');
      if (timerEl && !examSubmitted) {
        timerEl.textContent = formatElapsed(Date.now() - examStartTime);
      }
    }, 1000);

    renderQuiz();
  }

  function rebuildQuizList(keepIndex = false) {
    if (!topicData) return;
    if (quizMode === 'exam') return;
    stopExamTimer();

    const progress = window.LearnStorage.getTopicProgress(topicData.id);
    const answersMap = progress.answers || {};
    const bookmarkSet = new Set(progress.bookmarks || []);

    let list = topicData.questions.slice();

    if (quizMode === 'wrong') {
      list = list.filter(q => {
        const rec = answersMap[String(q.id)];
        return rec && !rec.correct;
      });
    } else if (quizMode === 'bookmarked') {
      list = list.filter(q => bookmarkSet.has(q.id));
    }

    if (filterDifficulty !== 'all') {
      list = list.filter(q => q.difficulty === filterDifficulty);
    }

    if (filterCategory !== 'all') {
      list = list.filter(q => q.category === filterCategory);
    }

    if (isShuffled) {
      list = shuffleArray(list);
    }

    activeQuestions = list;
    if (!keepIndex || currentIndex >= activeQuestions.length) {
      currentIndex = 0;
    }
  }

  function handleAnswer(q, optIndex) {
    if (quizMode === 'exam') {
      if (examSubmitted) return;
      examAnswers[String(q.id)] = optIndex;
      renderQuiz();
      return;
    }

    const isCorrect = optIndex === q.answer;
    window.LearnStorage.recordAnswer(topicData.id, q.id, optIndex, isCorrect);
    updateHeaderStats();
    renderQuiz();
  }

  function submitExam() {
    if (examSubmitted) return;
    examSubmitted = true;
    stopExamTimer();

    // Persist exam answers into main stats too
    for (const q of activeQuestions) {
      const sel = examAnswers[String(q.id)];
      if (typeof sel === 'number') {
        window.LearnStorage.recordAnswer(topicData.id, q.id, sel, sel === q.answer);
      }
    }
    updateHeaderStats();
    renderQuiz();
  }

  function renderQuiz() {
    const mount = document.getElementById('quiz-tab-content');
    if (!mount || !topicData) return;

    const progress = window.LearnStorage.getTopicProgress(topicData.id);
    const answersMap = progress.answers || {};
    const bookmarkSet = new Set(progress.bookmarks || []);
    const stats = window.LearnStorage.getTopicStats(topicData.id, topicData.questions.length);

    const categories = Array.from(new Set(topicData.questions.map(q => q.category))).sort();

    // Exam Summary Banner if submitted
    let examBannerHtml = '';
    if (quizMode === 'exam' && examSubmitted) {
      const total = activeQuestions.length;
      const correctCount = activeQuestions.filter(q => examAnswers[String(q.id)] === q.answer).length;
      const pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
      const verdict = pct >= 80 ? 'Xuất sắc! Bạn đã nắm rất vững chủ đề này.' : pct >= 60 ? 'Khá tốt! Hãy xem lại các câu sai để lấp lỗ hổng.' : 'Cần ôn thêm lí thuyết và luyện lại bộ câu hỏi nhé!';
      examBannerHtml = `
        <div class="exam-summary-card">
          <div class="notion-tag ${pct >= 80 ? 'green' : pct >= 60 ? 'amber' : 'red'}">Kết quả Thi thử (20 câu)</div>
          <div class="exam-score-big">${correctCount} / ${total} (${pct}%)</div>
          <p style="color:var(--text-secondary);margin-bottom:14px;">${verdict} · Thời gian: ${formatElapsed(Date.now() - examStartTime)}</p>
          <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
            <button class="pill-btn primary" type="button" id="retake-exam-btn">🎯 Làm đề thi mới (20 câu)</button>
            <button class="pill-btn" type="button" id="back-practice-btn">📚 Về chế độ ôn tập 100 câu</button>
          </div>
        </div>
      `;
    }

    // Toolbar
    const toolbarHtml = `
      <div class="quiz-toolbar">
        <div class="quiz-toolbar-row">
          <div class="quiz-mode-group">
            <button class="flow-pill ${quizMode === 'practice' ? 'active' : ''}" type="button" data-quiz-mode="practice">📚 Ôn tập (${topicData.questions.length})</button>
            <button class="flow-pill ${quizMode === 'exam' ? 'active' : ''}" type="button" data-quiz-mode="exam">🎯 Thi thử (20 câu)</button>
            <button class="flow-pill ${quizMode === 'wrong' ? 'active' : ''}" type="button" data-quiz-mode="wrong">❌ Câu sai (${stats.wrong})</button>
            <button class="flow-pill ${quizMode === 'bookmarked' ? 'active' : ''}" type="button" data-quiz-mode="bookmarked">🔖 Đánh dấu (${stats.bookmarkCount})</button>
          </div>

          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            ${quizMode === 'exam' ? `
              <span class="notion-tag blue"><i class="fa-regular fa-clock"></i> <span id="exam-timer-display">${formatElapsed(Date.now() - examStartTime)}</span></span>
              ${!examSubmitted ? `<button class="pill-btn primary" type="button" id="submit-exam-btn">Nộp bài (${Object.keys(examAnswers).length}/${activeQuestions.length})</button>` : ''}
            ` : `
              <button class="pill-btn ${isShuffled ? 'primary' : ''}" type="button" id="toggle-shuffle-btn" title="Xáo trộn thứ tự câu hỏi">
                <i class="fa-solid fa-shuffle"></i> Xáo trộn
              </button>
              <button class="pill-btn" type="button" id="reset-topic-quiz-btn" title="Xóa lịch sử làm câu hỏi chủ đề này">
                <i class="fa-solid fa-rotate-left"></i> Làm lại từ đầu
              </button>
            `}
          </div>
        </div>

        ${quizMode !== 'exam' ? `
          <div class="quiz-toolbar-row">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <select class="quiz-select" id="filter-difficulty" aria-label="Lọc theo độ khó">
                <option value="all" ${filterDifficulty === 'all' ? 'selected' : ''}>Độ khó: Tất cả</option>
                <option value="basic" ${filterDifficulty === 'basic' ? 'selected' : ''}>Cơ bản</option>
                <option value="intermediate" ${filterDifficulty === 'intermediate' ? 'selected' : ''}>Trung bình</option>
                <option value="advanced" ${filterDifficulty === 'advanced' ? 'selected' : ''}>Nâng cao</option>
              </select>

              <select class="quiz-select" id="filter-category" aria-label="Lọc theo chuyên mục">
                <option value="all" ${filterCategory === 'all' ? 'selected' : ''}>Chuyên mục: Tất cả</option>
                ${categories.map(c => `<option value="${escapeHtml(c)}" ${filterCategory === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
              </select>
            </div>
            <div style="font-size:0.8rem;color:var(--text-muted);">
              Phím tắt: <span class="kbd-hint">A-D</span> chọn · <span class="kbd-hint">←</span> <span class="kbd-hint">→</span> chuyển câu
            </div>
          </div>
        ` : ''}
      </div>
    `;

    // Empty state if filter matches nothing
    if (!activeQuestions.length) {
      mount.innerHTML = `
        ${toolbarHtml}
        <div class="empty-state">
          <div style="font-size:2rem;margin-bottom:8px;">✨</div>
          <p style="font-weight:600;margin-bottom:6px;">Không có câu hỏi nào trong mục này.</p>
          <p style="font-size:0.86rem;margin-bottom:16px;">Thử đổi chế độ hoặc bỏ bộ lọc độ khó / chuyên mục.</p>
          <button class="pill-btn primary" type="button" id="clear-quiz-filters-btn">Quay lại bộ ${topicData.questions.length} câu</button>
        </div>
      `;
      bindQuizEvents();
      return;
    }

    const q = activeQuestions[currentIndex];
    const diff = DIFF_LABELS[q.difficulty] || DIFF_LABELS.basic;
    const isBookmarked = bookmarkSet.has(q.id);

    let selectedIdx = null;
    let showResult = false;
    if (quizMode === 'exam') {
      selectedIdx = typeof examAnswers[String(q.id)] === 'number' ? examAnswers[String(q.id)] : null;
      showResult = examSubmitted;
    } else {
      const rec = answersMap[String(q.id)];
      selectedIdx = rec ? rec.selected : null;
      showResult = rec !== undefined;
    }

    const optionsHtml = q.options.map((opt, idx) => {
      let cls = 'option-btn';
      if (showResult) {
        if (idx === q.answer) cls += ' correct';
        else if (idx === selectedIdx && selectedIdx !== q.answer) cls += ' wrong';
      } else if (idx === selectedIdx) {
        cls += ' selected';
      }
      return `
        <button class="${cls}" type="button" data-option-idx="${idx}">
          <span class="option-key">${OPTION_LETTERS[idx]}</span>
          <span>${renderInlineMarkdown(opt)}</span>
        </button>
      `;
    }).join('');

    let explanationHtml = '';
    if (showResult) {
      const isRight = selectedIdx === q.answer;
      explanationHtml = `
        <div class="explanation-box ${isRight ? 'is-correct' : 'is-wrong'}">
          <div class="explanation-heading">
            <span>${isRight ? '✅ Chính xác!' : `❌ Chưa đúng — Đáp án đúng là ${OPTION_LETTERS[q.answer]}`}</span>
          </div>
          <div>${renderInlineMarkdown(q.explanation)}</div>
        </div>
      `;
    }

    // Question Navigator Grid
    const dotsHtml = activeQuestions.map((item, i) => {
      const classes = ['q-dot'];
      if (i === currentIndex) classes.push('current');
      if (bookmarkSet.has(item.id)) classes.push('bookmarked');

      if (quizMode === 'exam') {
        const sel = examAnswers[String(item.id)];
        if (examSubmitted) {
          if (sel === item.answer) classes.push('correct');
          else classes.push('wrong');
        } else if (typeof sel === 'number') {
          classes.push('answered');
        }
      } else {
        const rec = answersMap[String(item.id)];
        if (rec) classes.push(rec.correct ? 'correct' : 'wrong');
      }

      return `<button class="${classes.join(' ')}" type="button" data-goto-idx="${i}" title="Câu ${i + 1} (#${item.id})">${i + 1}</button>`;
    }).join('');

    mount.innerHTML = `
      ${examBannerHtml}
      ${toolbarHtml}
      <div class="quiz-workspace">
        <div class="question-card">
          <div class="question-meta-bar">
            <div class="question-badges">
              <span class="question-num">Câu ${currentIndex + 1} / ${activeQuestions.length}</span>
              <span class="notion-tag">#${q.id}</span>
              <span class="notion-tag ${diff.cls}">${diff.text}</span>
              <span class="notion-tag blue">${escapeHtml(q.category)}</span>
            </div>
            <button class="bookmark-btn ${isBookmarked ? 'active' : ''}" type="button" id="toggle-bookmark-btn">
              <i class="fa-${isBookmarked ? 'solid' : 'regular'} fa-bookmark"></i>
              <span>${isBookmarked ? 'Đã lưu' : 'Đánh dấu'}</span>
            </button>
          </div>

          <div class="question-text">${renderInlineMarkdown(q.question)}</div>

          <div class="options-list">
            ${optionsHtml}
          </div>

          ${explanationHtml}

          <div class="question-nav-footer">
            <button class="pill-btn" type="button" id="prev-q-btn" ${currentIndex === 0 ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ''}>
              <i class="fa-solid fa-arrow-left"></i> Câu trước
            </button>
            <span style="font-size:0.8rem;color:var(--text-muted);">${currentIndex + 1} / ${activeQuestions.length}</span>
            <button class="pill-btn primary" type="button" id="next-q-btn" ${currentIndex >= activeQuestions.length - 1 ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ''}>
              Câu tiếp <i class="fa-solid fa-arrow-right"></i>
            </button>
          </div>
        </div>

        <aside class="quiz-sidebar-card">
          <div class="quiz-sidebar-title">
            <span>Danh sách câu hỏi</span>
            <span style="color:var(--text-muted);font-weight:500;">${activeQuestions.length} câu</span>
          </div>
          <div class="q-grid">${dotsHtml}</div>
          <div class="q-legend">
            <span><i class="legend-dot" style="background:var(--green);"></i> Đúng</span>
            <span><i class="legend-dot" style="background:var(--red);"></i> Sai</span>
            <span><i class="legend-dot" style="background:var(--amber);"></i> Đánh dấu</span>
          </div>
        </aside>
      </div>
    `;

    bindQuizEvents();
  }

  function bindQuizEvents() {
    const mount = document.getElementById('quiz-tab-content');
    if (!mount) return;

    mount.querySelectorAll('[data-quiz-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-quiz-mode');
        if (mode === 'exam') {
          startExamMode();
        } else {
          quizMode = mode;
          rebuildQuizList(false);
          renderQuiz();
        }
      });
    });

    const diffSel = document.getElementById('filter-difficulty');
    if (diffSel) {
      diffSel.addEventListener('change', e => {
        filterDifficulty = e.target.value;
        rebuildQuizList(false);
        renderQuiz();
      });
    }

    const catSel = document.getElementById('filter-category');
    if (catSel) {
      catSel.addEventListener('change', e => {
        filterCategory = e.target.value;
        rebuildQuizList(false);
        renderQuiz();
      });
    }

    const shuffleBtn = document.getElementById('toggle-shuffle-btn');
    if (shuffleBtn) {
      shuffleBtn.addEventListener('click', () => {
        isShuffled = !isShuffled;
        rebuildQuizList(false);
        renderQuiz();
      });
    }

    const resetBtn = document.getElementById('reset-topic-quiz-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (confirm(`Đặt lại toàn bộ lịch sử làm trắc nghiệm của chủ đề ${topicData.shortTitle}?`)) {
          window.LearnStorage.resetTopicQuiz(topicData.id);
          updateHeaderStats();
          rebuildQuizList(false);
          renderQuiz();
        }
      });
    }

    const clearBtn = document.getElementById('clear-quiz-filters-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        quizMode = 'practice';
        filterDifficulty = 'all';
        filterCategory = 'all';
        rebuildQuizList(false);
        renderQuiz();
      });
    }

    const submitExamBtn = document.getElementById('submit-exam-btn');
    if (submitExamBtn) submitExamBtn.addEventListener('click', submitExam);

    const retakeBtn = document.getElementById('retake-exam-btn');
    if (retakeBtn) retakeBtn.addEventListener('click', startExamMode);

    const backPracticeBtn = document.getElementById('back-practice-btn');
    if (backPracticeBtn) {
      backPracticeBtn.addEventListener('click', () => {
        quizMode = 'practice';
        rebuildQuizList(false);
        renderQuiz();
      });
    }

    const q = activeQuestions[currentIndex];
    if (q) {
      mount.querySelectorAll('[data-option-idx]').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-option-idx'));
          handleAnswer(q, idx);
        });
      });

      const bmBtn = document.getElementById('toggle-bookmark-btn');
      if (bmBtn) {
        bmBtn.addEventListener('click', () => {
          window.LearnStorage.toggleBookmark(topicData.id, q.id);
          updateHeaderStats();
          if (quizMode === 'bookmarked') rebuildQuizList(true);
          renderQuiz();
        });
      }
    }

    const prevBtn = document.getElementById('prev-q-btn');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (currentIndex > 0) {
          currentIndex--;
          renderQuiz();
        }
      });
    }

    const nextBtn = document.getElementById('next-q-btn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (currentIndex < activeQuestions.length - 1) {
          currentIndex++;
          renderQuiz();
        }
      });
    }

    mount.querySelectorAll('[data-goto-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentIndex = Number(btn.getAttribute('data-goto-idx'));
        renderQuiz();
      });
    });
  }

  function switchTab(tab) {
    activeTab = tab;
    const theoryPanel = document.getElementById('theory-tab-content');
    const quizPanel = document.getElementById('quiz-tab-content');

    if (theoryPanel) theoryPanel.style.display = tab === 'theory' ? '' : 'none';
    if (quizPanel) quizPanel.style.display = tab === 'quiz' ? '' : 'none';

    document.querySelectorAll('[data-topic-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-topic-tab') === tab);
    });

    if (tab === 'quiz') {
      if (!activeQuestions.length && quizMode !== 'exam') {
        rebuildQuizList(false);
      }
      renderQuiz();
    } else {
      renderTheory();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Keyboard shortcuts for fast quiz practice
  document.addEventListener('keydown', e => {
    if (activeTab !== 'quiz' || !activeQuestions.length) return;
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    const modal = document.getElementById('learn-search-modal');
    if (modal && modal.classList.contains('open')) return;

    const key = e.key.toLowerCase();
    const q = activeQuestions[currentIndex];
    if (!q) return;

    if (key === 'arrowright') {
      if (currentIndex < activeQuestions.length - 1) {
        currentIndex++;
        renderQuiz();
      }
    } else if (key === 'arrowleft') {
      if (currentIndex > 0) {
        currentIndex--;
        renderQuiz();
      }
    } else if (['a', 'b', 'c', 'd', '1', '2', '3', '4'].includes(key)) {
      const idx = { a: 0, b: 1, c: 2, d: 3, '1': 0, '2': 1, '3': 2, '4': 3 }[key];
      handleAnswer(q, idx);
    }
  });

  async function init() {
    window.LearnTheme.init();
    const id = getTopicIdFromUrl();
    topicMeta = window.TOPIC_MAP[id];
    renderSidebar(id);

    const statusEl = document.getElementById('topic-loading');
    const workspaceEl = document.getElementById('topic-workspace');

    if (!topicMeta) {
      if (statusEl) {
        statusEl.innerHTML = `
          <div class="empty-state">
            <div style="font-size:2rem;margin-bottom:8px;">🧭</div>
            <h2 style="margin-bottom:6px;">Không tìm thấy chủ đề "${escapeHtml(id)}"</h2>
            <p style="margin-bottom:16px;">Hãy quay về DevOps Roadmap để chọn một chủ đề hợp lệ.</p>
            <a class="pill-btn primary" href="${hubUrl()}">← Quay lại DevOps Roadmap</a>
          </div>
        `;
      }
      return;
    }

    try {
      const base = getBaseUrl();
      const res = await fetch(`${base}/learn/data/${encodeURIComponent(id)}.json`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      topicData = await res.json();

      if (statusEl) statusEl.style.display = 'none';
      if (workspaceEl) workspaceEl.style.display = '';

      renderTopicHeader();
      rebuildQuizList(false);

      document.querySelectorAll('[data-topic-tab]').forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.getAttribute('data-topic-tab')));
      });

      const initialTab = window.location.hash === '#quiz' ? 'quiz' : 'theory';
      switchTab(initialTab);
    } catch (err) {
      console.error('Failed to load topic data:', err);
      if (statusEl) {
        statusEl.innerHTML = `
          <div class="empty-state">
            <div style="font-size:2rem;margin-bottom:8px;">⚠️</div>
            <h2 style="margin-bottom:6px;">Không thể tải dữ liệu cho ${escapeHtml(topicMeta.title)}</h2>
            <p style="margin-bottom:16px;font-size:0.88rem;">Chi tiết: ${escapeHtml(err.message)}</p>
            <a class="pill-btn primary" href="${hubUrl()}">← Quay lại DevOps Roadmap</a>
          </div>
        `;
      }
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
