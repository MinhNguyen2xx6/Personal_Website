// Topic Detail Page (/learn/topic/?id=<slug>)
// Features: Topic Overview (Intro + Interactive Concept Pipeline SVG + Use Cases + Performance/Security/Reliability)
//           + Detailed Theory Chapters + Optional Bilingual (VI/EN) Mode
//           + Optional AWS In-Scope Services Matrix + 200-500 Question Quiz Engine

(function () {
  const { escapeHtml, renderInlineMarkdown, getBaseUrl, hubUrl, renderSidebar } = window.LearnShell;

  const LANG_STORAGE_KEY = 'minhng_learn_topic_lang';

  let topicData = null;
  let topicMeta = null;
  let activeTab = 'theory'; // 'theory' | 'services' | 'quiz'
  let langMode = 'both'; // 'both' | 'vi' | 'en' (only active when topicData.bilingual is true)

  // Overview Concept Diagram state
  let selectedConceptNodeId = null;

  // Theory filter state
  let theorySearch = '';
  let theoryOnlyUnread = false;

  // Services Matrix filter state
  let serviceSearch = '';
  let serviceCategory = 'all';
  let serviceScope = 'all';
  let expandedServiceIds = new Set();
  let servicesExpandAll = false;

  // Glossary Lookup Table filter state
  let glossarySearch = '';
  let glossaryCategory = 'all';
  let glossaryScope = 'all'; // 'all' | 'exam' | 'reference'

  // Quiz state
  let quizMode = 'practice'; // 'practice' | 'exam20' | 'exam30' | 'exam40' | 'exam65' | 'wrong' | 'bookmarked'
  let filterDifficulty = 'all';
  let filterCategory = 'all';
  let isShuffled = false;
  let activeQuestions = [];
  let currentIndex = 0;
  let navRangePage = 0; // 50 questions per page in navigator grid

  // Exam mode ephemeral state
  let examAnswers = {}; // { [qId]: selectedIndex }
  let examSubmitted = false;
  let examStartTime = 0;
  let examEndTime = 0;
  let examDurationMs = 0; // > 0 means countdown mode (e.g. 30m or 40m)
  let examTimedOut = false;
  let examTimerInterval = null;
  let examSize = 20;

  const OPTION_LETTERS = ['A', 'B', 'C', 'D'];
  const DIFF_LABELS = {
    basic: { vi: 'Cơ bản', en: 'Basic', cls: 'green' },
    intermediate: { vi: 'Trung bình', en: 'Intermediate', cls: 'amber' },
    advanced: { vi: 'Nâng cao', en: 'Advanced', cls: 'purple' }
  };

  function isBilingualTopic() {
    return Boolean(topicData && topicData.bilingual);
  }

  function getSavedLangMode() {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'vi' || saved === 'en' || saved === 'both') return saved;
    } catch {
      // ignore
    }
    return 'both';
  }

  function setLangMode(mode) {
    if (!['vi', 'en', 'both'].includes(mode)) return;
    langMode = mode;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, mode);
    } catch {
      // ignore
    }
    renderLangSwitcher();
    renderTopicHeader();
    updateTabLabels();
    if (activeTab === 'theory') renderTheory();
    else if (activeTab === 'services') renderServicesMatrix();
    else if (activeTab === 'glossary') renderGlossary();
    else renderQuiz();
  }

  function ui(vi, en) {
    if (!isBilingualTopic()) return vi;
    if (langMode === 'en') return en;
    if (langMode === 'vi') return vi;
    return `${vi} / ${en}`;
  }

  function uiShort(vi, en) {
    if (!isBilingualTopic()) return vi;
    if (langMode === 'en') return en;
    return vi;
  }

  function renderBiText(vi, en, inline = false) {
    const hasEn = isBilingualTopic() && en && String(en).trim();
    if (!hasEn || langMode === 'vi') return escapeHtml(vi || '');
    if (langMode === 'en') return escapeHtml(en);
    if (inline) {
      return `${escapeHtml(vi || '')}<span class="bi-en-inline"><span class="bi-badge">EN</span>${escapeHtml(en)}</span>`;
    }
    return `<div>${escapeHtml(vi || '')}</div><div class="bi-en-block"><span class="bi-badge">EN</span>${escapeHtml(en)}</div>`;
  }

  function renderBiMd(vi, en, inline = false) {
    const hasEn = isBilingualTopic() && en && String(en).trim();
    if (!hasEn || langMode === 'vi') return renderInlineMarkdown(vi || '');
    if (langMode === 'en') return renderInlineMarkdown(en);
    if (inline) {
      return `${renderInlineMarkdown(vi || '')}<span class="bi-en-inline"><span class="bi-badge">EN</span>${renderInlineMarkdown(en)}</span>`;
    }
    return `<div>${renderInlineMarkdown(vi || '')}</div><div class="bi-en-block"><span class="bi-badge">EN</span>${renderInlineMarkdown(en)}</div>`;
  }

  function renderBiObj(obj, inline = false) {
    if (!obj) return '';
    if (typeof obj === 'string') return renderInlineMarkdown(obj);
    return renderBiMd(obj.vi || '', obj.en || '', inline);
  }

  function renderLangSwitcher() {
    const mount = document.getElementById('topic-lang-switcher');
    if (!mount) return;
    if (!isBilingualTopic()) {
      mount.style.display = 'none';
      return;
    }
    mount.style.display = 'inline-flex';
    mount.innerHTML = `
      <button class="lang-btn ${langMode === 'both' ? 'active' : ''}" type="button" data-lang-mode="both" title="Song ngữ Tiếng Việt + Tiếng Anh">VI+EN</button>
      <button class="lang-btn ${langMode === 'vi' ? 'active' : ''}" type="button" data-lang-mode="vi" title="Chỉ Tiếng Việt">VI</button>
      <button class="lang-btn ${langMode === 'en' ? 'active' : ''}" type="button" data-lang-mode="en" title="English Only">EN</button>
    `;
    mount.querySelectorAll('[data-lang-mode]').forEach(btn => {
      btn.addEventListener('click', () => setLangMode(btn.getAttribute('data-lang-mode')));
    });
  }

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

  function normalizeParagraphs(content) {
    if (Array.isArray(content)) return content;
    if (typeof content === 'string') {
      return content.split(/\n\s*\n/).map(s => s.trim()).filter(Boolean);
    }
    return [];
  }

  function isExamMode() {
    return quizMode === 'exam20' || quizMode === 'exam30' || quizMode === 'exam40' || quizMode === 'exam65';
  }

  function updateTabLabels() {
    const theoryLbl = document.getElementById('tab-theory-label');
    const servicesLbl = document.getElementById('tab-services-label');
    const quizLbl = document.getElementById('tab-quiz-label');
    if (theoryLbl) theoryLbl.textContent = isBilingualTopic() && langMode === 'en' ? '📖 Theory & Diagrams' : '📖 Lí thuyết & Sơ đồ';
    if (servicesLbl) servicesLbl.textContent = isBilingualTopic() && langMode === 'en' ? '🗂️ AWS In-Scope Services' : '🗂️ Danh mục AWS In-Scope';
    if (quizLbl) quizLbl.textContent = isBilingualTopic() && langMode === 'en' ? '✍️ Practice Quiz' : '✍️ Luyện tập trắc nghiệm';

    const servicesBtn = document.getElementById('tab-services-btn');
    const servicesCount = document.getElementById('tab-services-count');
    if (servicesBtn) {
      const hasServices = Array.isArray(topicData && topicData.serviceCatalog) && topicData.serviceCatalog.length > 0;
      servicesBtn.style.display = hasServices ? '' : 'none';
      if (hasServices && servicesCount) {
        servicesCount.textContent = `${topicData.serviceCatalog.length} ${isBilingualTopic() && langMode === 'en' ? 'services' : 'dịch vụ'}`;
      }
    }

    const glossaryBtn = document.getElementById('tab-glossary-btn');
    const glossaryCount = document.getElementById('tab-glossary-count');
    if (glossaryBtn) {
      const hasGlossary = Array.isArray(topicData && topicData.glossary) && topicData.glossary.length > 0;
      glossaryBtn.style.display = hasGlossary ? '' : 'none';
      if (hasGlossary && glossaryCount) {
        glossaryCount.textContent = `${topicData.glossary.length} khái niệm`;
      }
    }
  }

  function updateHeaderStats() {
    if (!topicData) return;
    const totalQ = topicData.questions.length;
    const totalSec = topicData.theory.length;
    const stats = window.LearnStorage.getTopicStats(topicData.id, totalQ);
    const isEn = isBilingualTopic() && langMode === 'en';

    const mount = document.getElementById('topic-properties');
    if (mount) {
      mount.innerHTML = `
        <div class="prop-item">
          <span class="prop-label">${isEn ? 'Theory:' : 'Lí thuyết:'}</span>
          <span class="prop-value">${stats.readCount}/${totalSec} ${isEn ? 'chapters read' : 'chương đã học'}</span>
        </div>
        ${Array.isArray(topicData.serviceCatalog) && topicData.serviceCatalog.length ? `
          <div class="prop-item">
            <span class="prop-label">AWS In-Scope:</span>
            <span class="prop-value">${topicData.serviceCatalog.length} ${isEn ? 'services' : 'dịch vụ'}</span>
          </div>
        ` : ''}
        ${Array.isArray(topicData.glossary) && topicData.glossary.length ? `
          <div class="prop-item">
            <span class="prop-label">Tra cứu:</span>
            <span class="prop-value">${topicData.glossary.length} khái niệm</span>
          </div>
        ` : ''}
        <div class="prop-item">
          <span class="prop-label">${isEn ? 'Quiz:' : 'Trắc nghiệm:'}</span>
          <span class="prop-value">${stats.answered}/${totalQ} ${isEn ? 'answered' : 'câu đã làm'}</span>
        </div>
        <div class="prop-item">
          <span class="prop-label">${isEn ? 'Accuracy:' : 'Chính xác:'}</span>
          <span class="prop-value" style="color:var(--green);">${stats.correct} ${isEn ? 'correct' : 'đúng'} (${stats.accuracy}%)</span>
        </div>
        <div class="prop-item">
          <span class="prop-label">${isEn ? 'Bookmarked:' : 'Đánh dấu:'}</span>
          <span class="prop-value">${stats.bookmarkCount} ${isEn ? 'items' : 'câu'}</span>
        </div>
      `;
    }

    const tabQuizBadge = document.getElementById('tab-quiz-count');
    if (tabQuizBadge) tabQuizBadge.textContent = `${totalQ} ${isEn ? 'Qs' : 'câu'}`;

    const tabTheoryBadge = document.getElementById('tab-theory-count');
    if (tabTheoryBadge) tabTheoryBadge.textContent = `${stats.readCount}/${totalSec}`;

    renderSidebar(topicData.id);
  }

  function renderTopicHeader() {
    const isEn = isBilingualTopic() && langMode === 'en';
    const displayTitle = isEn && topicData.titleEn ? topicData.titleEn : topicData.title;
    const displayShort = isEn && topicData.shortTitleEn ? topicData.shortTitleEn : (topicData.shortTitle || topicData.title);

    const bcCurrent = document.getElementById('breadcrumb-current');
    if (bcCurrent) bcCurrent.textContent = displayShort;

    document.title = `${displayTitle} | DevOps Learn — MinhNG`;

    const hero = document.getElementById('topic-hero');
    if (hero) {
      const accent = topicMeta ? topicMeta.accent : 'blue';
      const hasServices = Array.isArray(topicData.serviceCatalog) && topicData.serviceCatalog.length > 0;
      const hasGlossary = Array.isArray(topicData.glossary) && topicData.glossary.length > 0;
      const refsHtml = Array.isArray(topicData.references) && topicData.references.length
        ? `
          <div class="hero-refs-row">
            ${topicData.references.map(r => `
              <a class="ref-link-pill" href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer">
                <i class="fa-solid fa-arrow-up-right-from-square" style="font-size:0.7rem;"></i>
                <span>${escapeHtml(r.label)}</span>
              </a>
            `).join('')}
          </div>
        `
        : '';

      const langBannerHtml = isBilingualTopic()
        ? `
          <div class="hero-lang-bar">
            <span>🌐 <strong>${isEn ? 'Bilingual Mode (EN · VI):' : 'Chế độ Song ngữ (VI · EN):'}</strong> ${isEn ? 'Switch between Bilingual, Vietnamese, or English for theory, services matrix, and all 500 SAA-C03 questions.' : 'Chuyển đổi linh hoạt giữa Song ngữ, Tiếng Việt hoặc Tiếng Anh cho lí thuyết, danh mục dịch vụ và toàn bộ 500 câu hỏi.'}</span>
            <div class="lang-switcher" role="group" aria-label="Hero language switcher">
              <button class="lang-btn ${langMode === 'both' ? 'active' : ''}" type="button" data-hero-lang="both">Song ngữ (VI+EN)</button>
              <button class="lang-btn ${langMode === 'vi' ? 'active' : ''}" type="button" data-hero-lang="vi">Tiếng Việt</button>
              <button class="lang-btn ${langMode === 'en' ? 'active' : ''}" type="button" data-hero-lang="en">English</button>
            </div>
          </div>
        `
        : '';

      hero.innerHTML = `
        <div class="page-emoji-row">
          <span class="page-emoji">${topicData.icon || '📘'}</span>
          <span class="notion-tag ${accent}">${escapeHtml(topicData.category)}</span>
          <span class="notion-tag">${topicData.theory.length} ${isEn ? 'theory chapters' : 'chương lí thuyết'}</span>
          ${hasServices ? `<span class="notion-tag purple">${topicData.serviceCatalog.length} AWS In-Scope Services</span>` : ''}
          ${hasGlossary ? `<span class="notion-tag blue">${topicData.glossary.length} Khái niệm tra cứu</span>` : ''}
          <span class="notion-tag green">${topicData.questions.length} ${isEn ? 'quiz questions' : 'câu trắc nghiệm'}</span>
          ${isBilingualTopic() ? `<span class="notion-tag blue">VI · EN Bilingual</span>` : ''}
        </div>
        <h1 class="page-title">${escapeHtml(displayTitle)}</h1>
        <div class="page-subtitle">${renderBiText(topicData.description, topicData.descriptionEn, false)}</div>
        ${refsHtml}
        ${langBannerHtml}
        <div class="notion-properties" id="topic-properties"></div>
      `;

      hero.querySelectorAll('[data-hero-lang]').forEach(btn => {
        btn.addEventListener('click', () => setLangMode(btn.getAttribute('data-hero-lang')));
      });
    }
    updateHeaderStats();
  }

  /* =========================================================
     Interactive Concept Pipeline SVG Diagram (Per Topic)
     ========================================================= */
  function buildConceptDiagramHtml(diagram) {
    if (!diagram || !Array.isArray(diagram.nodes) || !diagram.nodes.length) return '';
    const isEn = isBilingualTopic() && langMode === 'en';

    const nodes = diagram.nodes;
    const edges = diagram.edges || [];
    const nodeMap = Object.fromEntries(nodes.map(n => [n.id, n]));

    if (!selectedConceptNodeId || !nodeMap[selectedConceptNodeId]) {
      selectedConceptNodeId = nodes[0].id;
    }

    const BOX_W = 184;
    const BOX_H = 72;
    const COL_STEP = 228;
    const ROW_STEP = 156;
    const ORIGIN_X = 24;
    const ORIGIN_Y = 34;

    const maxRow = Math.max(...nodes.map(n => Number(n.row || 0)));
    const svgHeight = maxRow >= 1 ? 304 : 148;

    function getRect(n) {
      const col = Math.max(0, Math.min(3, Number(n.col || 0)));
      const row = Math.max(0, Math.min(1, Number(n.row || 0)));
      const x = ORIGIN_X + col * COL_STEP;
      const y = ORIGIN_Y + row * ROW_STEP;
      return { x, y, w: BOX_W, h: BOX_H, cx: x + BOX_W / 2, cy: y + BOX_H / 2, row, col };
    }

    const connectedNodeIds = new Set([selectedConceptNodeId]);
    const activeEdgeIndices = new Set();
    edges.forEach((e, idx) => {
      if (e.from === selectedConceptNodeId || e.to === selectedConceptNodeId) {
        activeEdgeIndices.add(idx);
        connectedNodeIds.add(e.from);
        connectedNodeIds.add(e.to);
      }
    });

    const edgesSvg = edges.map((e, idx) => {
      const a = nodeMap[e.from];
      const b = nodeMap[e.to];
      if (!a || !b) return '';
      const ra = getRect(a);
      const rb = getRect(b);
      const isActive = activeEdgeIndices.has(idx);

      let pathD = '';
      let lx = 0;
      let ly = 0;

      if (ra.row === rb.row) {
        const goingRight = rb.col > ra.col;
        const dist = Math.abs(rb.col - ra.col);
        if (dist === 1) {
          const x1 = goingRight ? ra.x + ra.w : ra.x;
          const x2 = goingRight ? rb.x : rb.x + rb.w;
          const y = ra.cy;
          pathD = `M ${x1} ${y} L ${x2} ${y}`;
          lx = (x1 + x2) / 2;
          ly = y - 14;
        } else {
          const x1 = ra.cx;
          const x2 = rb.cx;
          const yEdge = ra.row === 0 ? ra.y : ra.y + ra.h;
          const arcY = ra.row === 0 ? ra.y - 28 : ra.y + ra.h + 28;
          pathD = `M ${x1} ${yEdge} Q ${(x1 + x2) / 2} ${arcY} ${x2} ${yEdge}`;
          lx = (x1 + x2) / 2;
          ly = ra.row === 0 ? arcY + 4 : arcY - 2;
        }
      } else {
        const goingDown = rb.row > ra.row;
        const x1 = ra.cx;
        const y1 = goingDown ? ra.y + ra.h : ra.y;
        const x2 = rb.cx;
        const y2 = goingDown ? rb.y : rb.y + rb.h;
        const midY = (y1 + y2) / 2;
        pathD = `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;
        lx = (x1 + x2) / 2;
        ly = midY;
      }

      const labelText = (e.label || '').trim();
      const pillW = Math.max(54, Math.min(118, labelText.length * 6.3 + 14));
      const edgeCls = `concept-edge ${isActive ? 'active' : 'dimmed'}`;
      const marker = isActive ? 'url(#c-arrow-active)' : 'url(#c-arrow-default)';

      return `
        <g>
          <path class="${edgeCls}" d="${pathD}" marker-end="${marker}" />
          ${labelText ? `
            <rect class="concept-edge-pill ${isActive ? 'active' : ''}" x="${lx - pillW / 2}" y="${ly - 9}" width="${pillW}" height="18" rx="9" />
            <text class="concept-edge-label ${isActive ? 'active' : ''}" x="${lx}" y="${ly + 3.5}">${escapeHtml(labelText)}</text>
          ` : ''}
        </g>
      `;
    }).join('');

    const nodesSvg = nodes.map(n => {
      const r = getRect(n);
      const isSelected = n.id === selectedConceptNodeId;
      const isDimmed = !connectedNodeIds.has(n.id);
      const accent = n.accent || 'blue';
      const cls = ['concept-node-group', isSelected ? 'selected' : '', isDimmed ? 'dimmed' : ''].filter(Boolean).join(' ');
      const nLabel = (isEn && n.labelEn) ? n.labelEn : n.label;
      const nSub = (isEn && n.subEn) ? n.subEn : (n.sub || '');

      return `
        <g class="${cls}" data-concept-node="${escapeHtml(n.id)}" tabindex="0" role="button" aria-label="${escapeHtml(nLabel)}">
          <rect class="concept-node-box" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="10" />
          <rect class="concept-node-accent-${escapeHtml(accent)}" x="${r.x}" y="${r.y}" width="${r.w}" height="4" rx="2" />
          <text x="${r.x + 12}" y="${r.y + 34}" style="font-size:17px;">${n.icon || '🔹'}</text>
          <text class="concept-node-title" x="${r.x + 36}" y="${r.y + 33}">${escapeHtml(nLabel)}</text>
          <text class="concept-node-sub" x="${r.x + 12}" y="${r.y + 55}">${escapeHtml(nSub)}</text>
        </g>
      `;
    }).join('');

    const sel = nodeMap[selectedConceptNodeId];
    const targetSec = (topicData.theory || []).find(s => s.id === sel.sectionId);
    const incoming = edges.filter(e => e.to === sel.id && nodeMap[e.from]);
    const outgoing = edges.filter(e => e.from === sel.id && nodeMap[e.to]);

    const relChips = [
      ...incoming.map(e => `
        <button class="concept-rel-chip" type="button" data-concept-node="${escapeHtml(e.from)}">
          <span>← ${isEn ? 'From' : 'Từ'} ${nodeMap[e.from].icon || ''} <strong>${escapeHtml((isEn && nodeMap[e.from].labelEn) ? nodeMap[e.from].labelEn : nodeMap[e.from].label)}</strong></span>
          ${e.label ? `<span style="color:var(--text-muted);">(${escapeHtml(e.label)})</span>` : ''}
        </button>
      `),
      ...outgoing.map(e => `
        <button class="concept-rel-chip" type="button" data-concept-node="${escapeHtml(e.to)}">
          <span>→ ${isEn ? 'To' : 'Tới'} ${nodeMap[e.to].icon || ''} <strong>${escapeHtml((isEn && nodeMap[e.to].labelEn) ? nodeMap[e.to].labelEn : nodeMap[e.to].label)}</strong></span>
          ${e.label ? `<span style="color:var(--text-muted);">(${escapeHtml(e.label)})</span>` : ''}
        </button>
      `)
    ].join('');

    const targetTitle = targetSec ? ((isEn && targetSec.titleEn) ? targetSec.titleEn : targetSec.title) : '';

    return `
      <div class="overview-card" id="overview-diagram">
        <div class="overview-card-header">
          <h2 class="overview-card-title">🔗 ${renderBiText(diagram.title || 'Sơ đồ liên kết kiến thức', diagram.titleEn || 'Architecture & Concept Diagram', true)}</h2>
          <span class="notion-tag blue">${isEn ? 'Click a node to inspect relationships' : 'Click vào khối để xem mối quan hệ'}</span>
        </div>
        ${diagram.subtitle ? `<p class="overview-card-sub">${renderBiText(diagram.subtitle, diagram.subtitleEn, false)}</p>` : ''}

        <div class="concept-svg-wrap">
          <svg class="concept-svg" viewBox="0 0 920 ${svgHeight}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeHtml(diagram.title || 'Concept Diagram')}">
            <defs>
              <marker id="c-arrow-default" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--border-strong)" />
              </marker>
              <marker id="c-arrow-active" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--blue)" />
              </marker>
            </defs>
            ${edgesSvg}
            ${nodesSvg}
          </svg>
        </div>

        <div class="concept-detail-bar">
          <div class="concept-detail-main">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
              <span style="font-size:1.25rem;">${sel.icon || '🔹'}</span>
              <strong style="font-size:0.98rem;">${escapeHtml((isEn && sel.labelEn) ? sel.labelEn : sel.label)}</strong>
              ${sel.sub ? `<span class="notion-tag">${escapeHtml((isEn && sel.subEn) ? sel.subEn : sel.sub)}</span>` : ''}
            </div>
            <div style="font-size:0.89rem;color:var(--text-secondary);line-height:1.65;">${renderBiMd(sel.relation || '', sel.relationEn || '', false)}</div>
            ${relChips ? `<div class="concept-relations-chips">${relChips}</div>` : ''}
          </div>
          ${targetSec ? `
            <button class="pill-btn primary" type="button" data-jump-section="${escapeHtml(targetSec.id)}" style="flex-shrink:0;">
              📖 ${isEn ? 'Read' : 'Đọc'} ${escapeHtml(targetTitle.length > 34 ? targetTitle.slice(0, 33) + '…' : targetTitle)} ↓
            </button>
          ` : ''}
        </div>
      </div>
    `;
  }

  function renderBiList(viArr, enArr) {
    const list = viArr || [];
    const enList = enArr || [];
    return list.map((item, idx) => `<li>${renderBiMd(item, enList[idx], false)}</li>`).join('');
  }

  function buildOverviewHtml(overview) {
    if (!overview) return '';
    const isEn = isBilingualTopic() && langMode === 'en';

    const introVi = normalizeParagraphs(overview.intro);
    const introEn = normalizeParagraphs(overview.introEn);
    const introParagraphs = introVi
      .map((p, idx) => `<div class="theory-paragraph">${renderBiMd(p, introEn[idx], false)}</div>`)
      .join('');

    const introCard = introParagraphs ? `
      <div class="overview-card" id="overview-intro">
        <div class="overview-card-header">
          <h2 class="overview-card-title">📌 ${isEn ? `Overview of ${escapeHtml(topicData.shortTitleEn || topicData.shortTitle)}` : `Giới thiệu tổng quan về ${escapeHtml(topicData.shortTitle)}`}</h2>
          <span class="notion-tag">Overview</span>
        </div>
        ${introParagraphs}
      </div>
    ` : '';

    const diagramCard = buildConceptDiagramHtml(overview.diagram);

    const uc = overview.useCases || {};
    const hasUseCases = (uc.whenToUse && uc.whenToUse.length) || (uc.whenNotToUse && uc.whenNotToUse.length) || (uc.realWorldScenarios && uc.realWorldScenarios.length);
    const useCasesCard = hasUseCases ? `
      <div class="overview-card" id="overview-usecases">
        <div class="overview-card-header">
          <h2 class="overview-card-title">🎯 ${isEn ? `When to use ${escapeHtml(topicData.shortTitleEn || topicData.shortTitle)}?` : `Khi nào áp dụng ${escapeHtml(topicData.shortTitle)}?`}</h2>
          <span class="notion-tag green">Use Cases &amp; Trade-offs</span>
        </div>
        <div class="usecases-grid">
          ${uc.whenToUse && uc.whenToUse.length ? `
            <div class="usecase-box do">
              <div class="usecase-box-title">✅ ${isEn ? 'When TO Use' : 'Khi NÊN áp dụng'}</div>
              <ul class="usecase-list">
                ${renderBiList(uc.whenToUse, uc.whenToUseEn)}
              </ul>
            </div>
          ` : ''}
          ${uc.whenNotToUse && uc.whenNotToUse.length ? `
            <div class="usecase-box dont">
              <div class="usecase-box-title">⚠️ ${isEn ? 'When NOT to Use / Alternatives' : 'Khi KHÔNG nên áp dụng / Cân nhắc thay thế'}</div>
              <ul class="usecase-list">
                ${renderBiList(uc.whenNotToUse, uc.whenNotToUseEn)}
              </ul>
            </div>
          ` : ''}
        </div>
        ${uc.realWorldScenarios && uc.realWorldScenarios.length ? `
          <div class="usecase-box scenarios">
            <div class="usecase-box-title">🌍 ${isEn ? 'Real-World Production Scenarios' : 'Kịch bản áp dụng Production thực tế'}</div>
            <ul class="usecase-list">
              ${renderBiList(uc.realWorldScenarios, uc.realWorldScenariosEn)}
            </ul>
          </div>
        ` : ''}
      </div>
    ` : '';

    const pa = overview.productionAspects || {};
    const hasAspects = (pa.performance && pa.performance.length) || (pa.security && pa.security.length) || (pa.reliability && pa.reliability.length);
    const aspectsCard = hasAspects ? `
      <div class="overview-card" id="overview-production">
        <div class="overview-card-header">
          <h2 class="overview-card-title">⚙️ ${isEn ? 'Performance, Security & Production Reliability' : 'Hiệu năng, Bảo mật & Vận hành Production'}</h2>
          <span class="notion-tag red">Production Engineering</span>
        </div>
        <div class="aspects-grid">
          ${pa.performance && pa.performance.length ? `
            <div class="aspect-card perf">
              <div class="aspect-card-title">⚡ ${isEn ? 'Performance' : 'Hiệu năng (Performance)'}</div>
              <ul class="usecase-list">
                ${renderBiList(pa.performance, pa.performanceEn)}
              </ul>
            </div>
          ` : ''}
          ${pa.security && pa.security.length ? `
            <div class="aspect-card sec">
              <div class="aspect-card-title">🔒 ${isEn ? 'Security' : 'Bảo mật (Security)'}</div>
              <ul class="usecase-list">
                ${renderBiList(pa.security, pa.securityEn)}
              </ul>
            </div>
          ` : ''}
          ${pa.reliability && pa.reliability.length ? `
            <div class="aspect-card rel">
              <div class="aspect-card-title">🛡️ ${isEn ? 'Reliability & Operations' : 'Vận hành & Độ tin cậy'}</div>
              <ul class="usecase-list">
                ${renderBiList(pa.reliability, pa.reliabilityEn)}
              </ul>
            </div>
          ` : ''}
        </div>
      </div>
    ` : '';

    return `<div class="overview-stack">${introCard}${diagramCard}${useCasesCard}${aspectsCard}</div>`;
  }

  /* =========================================================
     Tab 1: Detailed Theory (Notion Document)
     ========================================================= */
  function renderTheory() {
    const mount = document.getElementById('theory-tab-content');
    if (!mount || !topicData) return;
    const isEn = isBilingualTopic() && langMode === 'en';

    const progress = window.LearnStorage.getTopicProgress(topicData.id);
    const readSet = new Set(progress.readSections || []);
    const term = theorySearch.trim().toLowerCase();

    const filtered = topicData.theory.filter(sec => {
      if (theoryOnlyUnread && readSet.has(sec.id)) return false;
      if (!term) return true;
      const hay = [
        sec.title, sec.titleEn || '',
        sec.summary, sec.summaryEn || '',
        ...normalizeParagraphs(sec.content),
        ...normalizeParagraphs(sec.contentEn),
        ...(sec.keyPoints || []),
        ...(sec.keyPointsEn || []),
        sec.code ? sec.code.snippet : '',
        sec.callout ? (sec.callout.text + ' ' + (sec.callout.textEn || '')) : ''
      ].join(' ').toLowerCase();
      return hay.includes(term);
    });

    const overviewTocItems = topicData.overview ? `
      <li><a class="toc-link" href="#overview-intro"><span>📌 ${isEn ? 'Overview' : 'Giới thiệu tổng quan'}</span></a></li>
      <li><a class="toc-link" href="#overview-diagram"><span>🔗 ${isEn ? 'Architecture Diagram' : 'Sơ đồ liên kết kiến thức'}</span></a></li>
      <li><a class="toc-link" href="#overview-usecases"><span>🎯 ${isEn ? 'When to Use?' : 'Khi nào áp dụng?'}</span></a></li>
      <li><a class="toc-link" href="#overview-production"><span>⚙️ ${isEn ? 'Perf & Security' : 'Hiệu năng & Bảo mật'}</span></a></li>
      <li style="border-bottom:1px solid var(--border);margin:6px 0;"></li>
    ` : '';

    const tocItems = topicData.theory.map(sec => {
      const learned = readSet.has(sec.id);
      const tLabel = (isEn && sec.titleEn) ? sec.titleEn : sec.title;
      return `
        <li>
          <a class="toc-link" href="#${escapeHtml(sec.id)}">
            <span>${escapeHtml(tLabel)}</span>
            ${learned ? '<i class="fa-solid fa-check toc-check"></i>' : ''}
          </a>
        </li>
      `;
    }).join('');

    const sectionsHtml = filtered.length
      ? filtered.map(sec => {
          const learned = readSet.has(sec.id);

          const viParas = normalizeParagraphs(sec.content);
          const enParas = normalizeParagraphs(sec.contentEn);
          const paragraphs = viParas
            .map((p, idx) => `<div class="theory-paragraph">${renderBiMd(p, enParas[idx], false)}</div>`)
            .join('');

          const keyPoints = (sec.keyPoints && sec.keyPoints.length)
            ? `<ul class="theory-keypoints">${sec.keyPoints.map((k, idx) => `<li>${renderBiMd(k, (sec.keyPointsEn || [])[idx], false)}</li>`).join('')}</ul>`
            : '';

          let tableHtml = '';
          if (sec.table && sec.table.headers) {
            const hEn = sec.table.headersEn || [];
            const rEn = sec.table.rowsEn || [];
            tableHtml = `
              <div class="notion-table-wrap">
                <table class="notion-table">
                  <thead>
                    <tr>${sec.table.headers.map((h, ci) => `<th>${renderBiText(h, hEn[ci], true)}</th>`).join('')}</tr>
                  </thead>
                  <tbody>
                    ${(sec.table.rows || []).map((row, ri) => `
                      <tr>${row.map((cell, ci) => `<td>${renderBiMd(cell, (rEn[ri] || [])[ci], true)}</td>`).join('')}</tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            `;
          }

          const codeTitle = sec.code
            ? (isEn && sec.code.titleEn ? sec.code.titleEn : sec.code.title)
            : '';
          const codeHtml = sec.code && sec.code.snippet
            ? `
              <div class="code-block">
                <div class="code-block-header">
                  <span><span class="code-lang">${escapeHtml(sec.code.lang || 'code')}</span> ${codeTitle ? '· ' + escapeHtml(codeTitle) : ''}</span>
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
                  ${sec.callout.title ? `<div class="callout-title">${renderBiText(sec.callout.title, sec.callout.titleEn, true)}</div>` : ''}
                  <div>${renderBiMd(sec.callout.text, sec.callout.textEn, false)}</div>
                </div>
              </div>
            `
            : '';

          return `
            <article class="theory-section-card ${learned ? 'learned' : ''}" id="${escapeHtml(sec.id)}">
              <div class="theory-sec-header">
                <h2 class="theory-sec-title">${renderBiText(sec.title, sec.titleEn, true)}</h2>
                <button class="learned-toggle ${learned ? 'checked' : ''}" type="button" data-toggle-learned="${escapeHtml(sec.id)}">
                  <i class="fa-solid ${learned ? 'fa-circle-check' : 'fa-regular fa-circle'}"></i>
                  <span>${learned ? (isEn ? 'Completed' : 'Đã học') : (isEn ? 'Mark read' : 'Đánh dấu đã học')}</span>
                </button>
              </div>
              ${sec.summary ? `<div class="theory-sec-summary">${renderBiText(sec.summary, sec.summaryEn, false)}</div>` : ''}
              ${paragraphs}
              ${keyPoints}
              ${tableHtml}
              ${codeHtml}
              ${calloutHtml}
            </article>
          `;
        }).join('')
      : `<div class="empty-state">${isEn ? 'No theory chapters match the current filter.' : 'Không có chương lí thuyết nào khớp với bộ lọc hiện tại.'}</div>`;

    const showOverview = !term && !theoryOnlyUnread && topicData.overview;
    const hasServices = Array.isArray(topicData.serviceCatalog) && topicData.serviceCatalog.length > 0;

    mount.innerHTML = `
      <div class="theory-controls">
        <div class="search-input-wrap">
          <i class="fa-solid fa-magnifying-glass"></i>
          <input type="text" class="notion-input" id="theory-search-input" value="${escapeHtml(theorySearch)}" placeholder="${isEn ? `Search ${escapeHtml(topicData.shortTitleEn || topicData.shortTitle)} theory...` : `Tìm trong lí thuyết ${escapeHtml(topicData.shortTitle)}...`}">
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="pill-btn ${theoryOnlyUnread ? 'primary' : ''}" type="button" id="toggle-unread-btn">
            <i class="fa-regular fa-eye"></i> ${isEn ? 'Unread only' : 'Chỉ hiện chưa học'}
          </button>
          ${hasServices ? `
            <button class="pill-btn" type="button" id="jump-to-services-top">
              🗂️ ${topicData.serviceCatalog.length} AWS Services →
            </button>
          ` : ''}
          ${Array.isArray(topicData.glossary) && topicData.glossary.length ? `
            <button class="pill-btn" type="button" id="jump-to-glossary-top">
              🔍 Tra cứu ${topicData.glossary.length} khái niệm →
            </button>
          ` : ''}
          <button class="pill-btn primary" type="button" id="jump-to-quiz-top">
            ✍️ ${isEn ? `Practice ${topicData.questions.length} Qs` : `Luyện tập ${topicData.questions.length} câu`} →
          </button>
        </div>
      </div>

      <div class="theory-layout">
        <div>
          ${showOverview ? buildOverviewHtml(topicData.overview) : ''}
          ${showOverview ? `<h2 class="section-heading" style="margin:6px 0 16px;">📚 ${isEn ? `Detailed ${topicData.theory.length} Theory Chapters` : `Chi tiết ${topicData.theory.length} chương lí thuyết`}</h2>` : ''}
          ${sectionsHtml}
          <div class="notion-callout tip" style="justify-content:space-between;align-items:center;flex-wrap:wrap;margin-top:24px;">
            <div style="display:flex;gap:12px;align-items:center;">
              <span class="callout-icon">🎯</span>
              <div>
                <div class="callout-title">${isEn ? `Ready to test your ${escapeHtml(topicData.shortTitleEn || topicData.shortTitle)} mastery?` : `Sẵn sàng kiểm tra kiến thức ${escapeHtml(topicData.shortTitle)}?`}</div>
                <div>${isEn ? `Switch to the ${topicData.questions.length}-question bank with detailed bilingual explanations.` : `Chuyển sang bộ ${topicData.questions.length} câu hỏi trắc nghiệm có giải thích chi tiết từng câu.`}</div>
              </div>
            </div>
            <button class="pill-btn primary" type="button" id="jump-to-quiz-bottom">${isEn ? 'Start Quiz →' : 'Bắt đầu làm trắc nghiệm →'}</button>
          </div>
        </div>

        <aside class="toc-panel" aria-label="Mục lục lí thuyết">
          <div class="toc-title">${isEn ? 'Contents' : 'Mục lục'} (${readSet.size}/${topicData.theory.length})</div>
          <ul class="toc-list">${overviewTocItems}${tocItems}</ul>
        </aside>
      </div>
    `;

    mount.querySelectorAll('[data-concept-node]').forEach(el => {
      const nodeId = el.getAttribute('data-concept-node');
      const activate = () => {
        selectedConceptNodeId = nodeId;
        const diagContainer = document.getElementById('overview-diagram');
        if (diagContainer && topicData.overview && topicData.overview.diagram) {
          const temp = document.createElement('div');
          temp.innerHTML = buildConceptDiagramHtml(topicData.overview.diagram);
          const newCard = temp.firstElementChild;
          if (newCard) {
            diagContainer.replaceWith(newCard);
            bindConceptDiagramEvents(newCard);
          }
        }
      };
      el.addEventListener('click', activate);
      el.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate();
        }
      });
    });

    bindJumpSectionButtons(mount);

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

    const jumpServicesTop = document.getElementById('jump-to-services-top');
    if (jumpServicesTop) jumpServicesTop.addEventListener('click', () => switchTab('services'));

    const jumpGlossaryTop = document.getElementById('jump-to-glossary-top');
    if (jumpGlossaryTop) jumpGlossaryTop.addEventListener('click', () => switchTab('glossary'));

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

  function bindConceptDiagramEvents(container) {
    container.querySelectorAll('[data-concept-node]').forEach(el => {
      const nodeId = el.getAttribute('data-concept-node');
      const activate = () => {
        selectedConceptNodeId = nodeId;
        const temp = document.createElement('div');
        temp.innerHTML = buildConceptDiagramHtml(topicData.overview.diagram);
        const newCard = temp.firstElementChild;
        if (newCard) {
          container.replaceWith(newCard);
          bindConceptDiagramEvents(newCard);
        }
      };
      el.addEventListener('click', activate);
      el.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate();
        }
      });
    });
    bindJumpSectionButtons(container);
  }

  function bindJumpSectionButtons(scope) {
    scope.querySelectorAll('[data-jump-section]').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-jump-section');
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          el.classList.remove('flash-highlight');
          void el.offsetWidth;
          el.classList.add('flash-highlight');
        }
      });
    });
  }

  /* =========================================================
     Tab 2 (Optional): AWS SAA-C03 In-Scope Services Matrix
     ========================================================= */
  function getScopePillClass(scope) {
    const s = String(scope || '').toLowerCase();
    if (s.includes('global')) return 'scope-pill-global';
    if (s.includes('regional')) return 'scope-pill-regional';
    if (s.includes('az')) return 'scope-pill-az';
    if (s.includes('edge')) return 'scope-pill-edge';
    return 'scope-pill-hybrid';
  }

  function renderServicesMatrix() {
    const mount = document.getElementById('services-tab-content');
    if (!mount || !topicData || !Array.isArray(topicData.serviceCatalog)) return;
    const isEn = isBilingualTopic() && langMode === 'en';
    const catalog = topicData.serviceCatalog;

    if (expandedServiceIds.size === 0 && !servicesExpandAll) {
      catalog.slice(0, 4).forEach(s => expandedServiceIds.add(s.id));
    }

    const categories = Array.from(new Set(catalog.map(s => s.category)));
    const scopes = ['all', 'Global', 'Regional', 'AZ', 'Edge', 'Hybrid'];
    const term = serviceSearch.trim().toLowerCase();

    const filtered = catalog.filter(svc => {
      if (serviceCategory !== 'all' && svc.category !== serviceCategory) return false;
      if (serviceScope !== 'all' && String(svc.scope || '').toLowerCase() !== serviceScope.toLowerCase()) return false;
      if (!term) return true;
      const fields = [
        svc.name, svc.category, svc.scope,
        svc.scopeNote && svc.scopeNote.vi, svc.scopeNote && svc.scopeNote.en,
        svc.problem && svc.problem.vi, svc.problem && svc.problem.en,
        svc.deploymentScaleHa && svc.deploymentScaleHa.vi, svc.deploymentScaleHa && svc.deploymentScaleHa.en,
        svc.siblingDiff && svc.siblingDiff.vi, svc.siblingDiff && svc.siblingDiff.en,
        svc.pricing && svc.pricing.vi, svc.pricing && svc.pricing.en,
        svc.hardLimits && svc.hardLimits.vi, svc.hardLimits && svc.hardLimits.en,
        svc.nativeIntegrations && svc.nativeIntegrations.vi, svc.nativeIntegrations && svc.nativeIntegrations.en,
        svc.networkCrossAccount && svc.networkCrossAccount.vi, svc.networkCrossAccount && svc.networkCrossAccount.en,
        svc.tradeoffKeywords && svc.tradeoffKeywords.vi, svc.tradeoffKeywords && svc.tradeoffKeywords.en
      ];
      return fields.filter(Boolean).join(' ').toLowerCase().includes(term);
    });

    const cardsHtml = filtered.length
      ? filtered.map(svc => {
          const isOpen = servicesExpandAll || expandedServiceIds.has(svc.id) || (filtered.length <= 8);
          const scopeCls = getScopePillClass(svc.scope);
          const previewText = svc.problem
            ? (isEn ? svc.problem.en : svc.problem.vi)
            : '';

          return `
            <article class="service-card ${isOpen ? 'expanded' : ''}" id="svc-${escapeHtml(svc.id)}">
              <button class="service-card-head" type="button" data-toggle-svc="${escapeHtml(svc.id)}" aria-expanded="${isOpen ? 'true' : 'false'}">
                <div class="service-card-head-left">
                  <span class="service-card-name">${escapeHtml(svc.name)}</span>
                  <span class="notion-tag">${escapeHtml(svc.category)}</span>
                  <span class="notion-tag ${scopeCls}">${escapeHtml(svc.scope)}</span>
                </div>
                <i class="fa-solid fa-chevron-${isOpen ? 'up' : 'down'}" style="color:var(--text-muted);font-size:0.85rem;"></i>
              </button>

              ${!isOpen ? `
                <div class="service-card-preview">${renderInlineMarkdown(previewText)}</div>
              ` : `
                <div class="service-card-body">
                  ${svc.scopeNote ? `
                    <div style="font-size:0.82rem;color:var(--text-secondary);">
                      <strong>🌍 ${isEn ? 'Scope Detail:' : 'Phạm vi chi tiết:'}</strong> ${renderBiObj(svc.scopeNote, true)}
                    </div>
                  ` : ''}

                  <div class="service-qa-grid">
                    <div class="service-qa-box q-problem">
                      <div class="service-qa-label">🎯 ${ui('1. Bài toán giải quyết', '1. Problem Solved')}</div>
                      <div>${renderBiObj(svc.problem, false)}</div>
                    </div>
                    <div class="service-qa-box q-scale">
                      <div class="service-qa-label">📈 ${ui('2. Triển khai, Mở rộng & HA', '2. Deployment, Scalability & HA')}</div>
                      <div>${renderBiObj(svc.deploymentScaleHa, false)}</div>
                    </div>
                    <div class="service-qa-box q-sibling">
                      <div class="service-qa-label">⚖️ ${ui('3. Khác biệt với dịch vụ anh em', '3. Closest Sibling Comparison')}</div>
                      <div>${renderBiObj(svc.siblingDiff, false)}</div>
                    </div>
                    <div class="service-qa-box q-pricing">
                      <div class="service-qa-label">💰 ${ui('4. Cơ chế tính phí', '4. Pricing Factors')}</div>
                      <div>${renderBiObj(svc.pricing, false)}</div>
                    </div>
                  </div>

                  <div class="service-pillars-grid">
                    <div class="service-pillar-box">
                      <div class="service-pillar-title">🚧 ${ui('Giới hạn kỹ thuật cứng (Hard Limits / Quotas)', 'Hard Limits & Quotas')}</div>
                      <div>${renderBiObj(svc.hardLimits, false)}</div>
                    </div>
                    <div class="service-pillar-box">
                      <div class="service-pillar-title">🔗 ${ui('Tích hợp trực tiếp (Native Integrations)', 'Native Integrations')}</div>
                      <div>${renderBiObj(svc.nativeIntegrations, false)}</div>
                    </div>
                    <div class="service-pillar-box">
                      <div class="service-pillar-title">🛡️ ${ui('Đường đi gói tin & Phân quyền chéo', 'Network Path & Cross-Account')}</div>
                      <div>${renderBiObj(svc.networkCrossAccount, false)}</div>
                    </div>
                    <div class="service-pillar-box p-keywords">
                      <div class="service-pillar-title">🔑 ${ui('Từ khóa đánh đổi (Trade-off Keywords)', 'SAA-C03 Trade-off Keywords')}</div>
                      <div>${renderBiObj(svc.tradeoffKeywords, false)}</div>
                    </div>
                  </div>
                </div>
              `}
            </article>
          `;
        }).join('')
      : `<div class="empty-state">${isEn ? 'No AWS services match your filter.' : 'Không có dịch vụ AWS nào khớp với bộ lọc hiện tại.'}</div>`;

    mount.innerHTML = `
      <div class="services-header-card">
        <div class="overview-card-header" style="margin-bottom:6px;">
          <h2 class="overview-card-title">🗂️ ${ui('Ma trận dịch vụ AWS SAA-C03 In-Scope (4 Câu hỏi + 5 Trụ cột)', 'AWS SAA-C03 In-Scope Services Matrix (4 Core Questions + 5 Pillars)')}</h2>
          <span class="notion-tag purple">${catalog.length} Services</span>
        </div>
        <div style="font-size:0.88rem;color:var(--text-secondary);">
          ${renderBiText(
            'Mỗi dịch vụ trong danh sách AWS SAA-C03 In-Scope được tổng hợp trực tiếp theo chuẩn AWS Documentation & Tutorials Dojo: trả lời đúng 4 câu hỏi cốt lõi (Bài toán, Triển khai/Scale/HA, So sánh anh em, Tính phí) kèm 5 trụ cột kỹ thuật (Hard Limits, Native Integrations, Scope, Network/Cross-Account, Từ khóa đánh đổi).',
            'Every service in the official AWS SAA-C03 In-Scope list is structured from AWS Documentation & Tutorials Dojo: answering the 4 core questions (Problem Solved, Deployment/Scalability/HA, Closest Sibling Diff, Pricing) plus 5 mastery pillars (Hard Limits, Native Integrations, Scope, Network/Cross-Account, Trade-off Keywords).',
            false
          )}
        </div>
      </div>

      <div class="services-toolbar">
        <div class="services-toolbar-row">
          <div class="search-input-wrap">
            <i class="fa-solid fa-magnifying-glass"></i>
            <input type="text" class="notion-input" id="services-search-input" value="${escapeHtml(serviceSearch)}" placeholder="${isEn ? 'Search by service name, hard limit (e.g. 15 min, 256 KB), keyword, sibling...' : 'Tìm theo tên dịch vụ, hard limit (vd: 15 phút, 256 KB, 400 KB), từ khóa đánh đổi...'}">
          </div>
          <select class="quiz-select" id="services-category-select" aria-label="Filter by AWS Category">
            <option value="all" ${serviceCategory === 'all' ? 'selected' : ''}>${isEn ? `All Categories (${catalog.length})` : `Tất cả nhóm (${catalog.length})`}</option>
            ${categories.map(cat => {
              const cnt = catalog.filter(s => s.category === cat).length;
              return `<option value="${escapeHtml(cat)}" ${serviceCategory === cat ? 'selected' : ''}>${escapeHtml(cat)} (${cnt})</option>`;
            }).join('')}
          </select>
          <button class="pill-btn ${servicesExpandAll ? 'primary' : ''}" type="button" id="toggle-expand-all-svc">
            <i class="fa-solid fa-${servicesExpandAll ? 'compress' : 'expand'}"></i>
            <span>${servicesExpandAll ? (isEn ? 'Collapse all' : 'Thu gọn tất cả') : (isEn ? 'Expand all' : 'Mở rộng tất cả')}</span>
          </button>
        </div>

        <div class="services-toolbar-row">
          <div class="services-scope-pills" role="group" aria-label="Filter by Scope">
            <span style="font-size:0.78rem;color:var(--text-muted);font-weight:600;margin-right:4px;">Scope:</span>
            ${scopes.map(sc => `
              <button class="flow-pill ${serviceScope === sc ? 'active' : ''}" type="button" data-svc-scope="${sc}">
                ${sc === 'all' ? (isEn ? 'All' : 'Tất cả') : sc}
              </button>
            `).join('')}
          </div>
          <div style="font-size:0.82rem;color:var(--text-muted);">
            ${isEn ? `Showing ${filtered.length} / ${catalog.length} services` : `Đang hiển thị ${filtered.length} / ${catalog.length} dịch vụ`}
          </div>
        </div>
      </div>

      <div class="service-cards-stack">
        ${cardsHtml}
      </div>
    `;

    const sInput = document.getElementById('services-search-input');
    if (sInput) {
      sInput.addEventListener('input', e => {
        serviceSearch = e.target.value;
        const pos = e.target.selectionStart;
        renderServicesMatrix();
        const next = document.getElementById('services-search-input');
        if (next) {
          next.focus();
          next.setSelectionRange(pos, pos);
        }
      });
    }

    const catSel = document.getElementById('services-category-select');
    if (catSel) {
      catSel.addEventListener('change', e => {
        serviceCategory = e.target.value;
        renderServicesMatrix();
      });
    }

    mount.querySelectorAll('[data-svc-scope]').forEach(btn => {
      btn.addEventListener('click', () => {
        serviceScope = btn.getAttribute('data-svc-scope');
        renderServicesMatrix();
      });
    });

    const expandAllBtn = document.getElementById('toggle-expand-all-svc');
    if (expandAllBtn) {
      expandAllBtn.addEventListener('click', () => {
        servicesExpandAll = !servicesExpandAll;
        if (!servicesExpandAll) expandedServiceIds.clear();
        renderServicesMatrix();
      });
    }

    mount.querySelectorAll('[data-toggle-svc]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-toggle-svc');
        if (servicesExpandAll) {
          servicesExpandAll = false;
          expandedServiceIds = new Set(filtered.map(s => s.id));
          expandedServiceIds.delete(id);
        } else if (expandedServiceIds.has(id)) {
          expandedServiceIds.delete(id);
        } else {
          expandedServiceIds.add(id);
        }
        renderServicesMatrix();
      });
    });
  }

  /* =========================================================
     Tab 2B (Optional): Interactive Concept Glossary Lookup Table
     ========================================================= */
  function renderGlossary() {
    const mount = document.getElementById('glossary-tab-content');
    if (!mount || !topicData || !Array.isArray(topicData.glossary)) return;

    const list = topicData.glossary;
    const categories = Array.from(new Set(list.map(g => g.category)));
    const examCount = list.filter(g => g.scope !== 'reference').length;
    const refCount = list.filter(g => g.scope === 'reference').length;
    const term = glossarySearch.trim().toLowerCase();

    const filtered = list.filter(item => {
      if (glossaryCategory !== 'all' && item.category !== glossaryCategory) return false;
      if (glossaryScope === 'exam' && item.scope === 'reference') return false;
      if (glossaryScope === 'reference' && item.scope !== 'reference') return false;
      if (!term) return true;
      const hay = [
        item.term, item.abbr, item.category, item.chapter, item.definition, item.note
      ].filter(Boolean).join(' ').toLowerCase();
      return hay.includes(term);
    });

    const rowsHtml = filtered.length
      ? filtered.map(item => {
          const isRef = item.scope === 'reference';
          const badge = isRef
            ? `<span class="notion-tag amber" style="margin-top:4px;display:inline-block;">📚 Tham khảo thêm</span>`
            : `<span class="notion-tag green" style="margin-top:4px;display:inline-block;">🎯 Trọng tâm thi</span>`;

          return `
            <tr>
              <td style="min-width:190px;vertical-align:top;">
                <div style="font-weight:700;color:var(--text-primary);">${escapeHtml(item.term)}</div>
                ${item.abbr ? `<div style="font-size:0.78rem;color:var(--text-muted);margin-top:2px;">${escapeHtml(item.abbr)}</div>` : ''}
                ${badge}
              </td>
              <td style="min-width:150px;vertical-align:top;">
                <div style="font-size:0.8rem;font-weight:600;color:var(--text-secondary);">${escapeHtml(item.category)}</div>
                ${item.sectionId ? `
                  <button class="pill-btn" type="button" data-glossary-jump="${escapeHtml(item.sectionId)}" style="margin-top:6px;padding:4px 9px;font-size:0.75rem;">
                    📖 ${escapeHtml(item.chapter || 'Xem chương')} →
                  </button>
                ` : `<div style="font-size:0.78rem;color:var(--text-muted);margin-top:4px;">${escapeHtml(item.chapter || '')}</div>`}
              </td>
              <td style="min-width:260px;vertical-align:top;line-height:1.6;">
                ${renderInlineMarkdown(item.definition || '')}
              </td>
              <td style="min-width:220px;vertical-align:top;line-height:1.6;color:var(--text-secondary);">
                ${renderInlineMarkdown(item.note || '')}
              </td>
            </tr>
          `;
        }).join('')
      : `<tr><td colspan="4" style="text-align:center;padding:28px;color:var(--text-muted);">Không tìm thấy khái niệm nào khớp với bộ lọc hiện tại.</td></tr>`;

    mount.innerHTML = `
      <div class="services-header-card">
        <div class="overview-card-header" style="margin-bottom:6px;">
          <h2 class="overview-card-title">🔍 Bảng tra cứu khái niệm &amp; Công thức cốt lõi</h2>
          <span class="notion-tag green">${examCount} Trọng tâm thi · ${refCount} Tham khảo thêm</span>
        </div>
        <div style="font-size:0.88rem;color:var(--text-secondary);">
          Tra cứu nhanh định nghĩa, từ viết tắt, công thức tính toán và điểm phân biệt hay ra thi của toàn bộ chủ đề <strong>${escapeHtml(topicData.shortTitle)}</strong>. Bấm vào nút chương ở cột <em>Nhóm &amp; Chương</em> để nhảy thẳng đến bài giảng chi tiết.
        </div>
      </div>

      <div class="services-toolbar">
        <div class="services-toolbar-row">
          <div class="search-input-wrap">
            <i class="fa-solid fa-magnifying-glass"></i>
            <input type="text" class="notion-input" id="glossary-search-input" value="${escapeHtml(glossarySearch)}" placeholder="Tìm nhanh khái niệm, công thức, tên dịch vụ (VD: Amdahl, DRBD, VXLAN, OpenStack, Azure, HDFS, HBase, Hysteresis)...">
          </div>
          <select class="quiz-select" id="glossary-category-select" aria-label="Lọc theo nhóm khái niệm">
            <option value="all" ${glossaryCategory === 'all' ? 'selected' : ''}>Tất cả nhóm (${list.length})</option>
            ${categories.map(cat => {
              const cnt = list.filter(g => g.category === cat).length;
              return `<option value="${escapeHtml(cat)}" ${glossaryCategory === cat ? 'selected' : ''}>${escapeHtml(cat)} (${cnt})</option>`;
            }).join('')}
          </select>
        </div>

        <div class="services-toolbar-row">
          <div class="services-scope-pills" role="group" aria-label="Lọc theo phạm vi thi">
            <span style="font-size:0.78rem;color:var(--text-muted);font-weight:600;margin-right:4px;">Phạm vi:</span>
            <button class="flow-pill ${glossaryScope === 'all' ? 'active' : ''}" type="button" data-glossary-scope="all">Tất cả (${list.length})</button>
            <button class="flow-pill ${glossaryScope === 'exam' ? 'active' : ''}" type="button" data-glossary-scope="exam">🎯 Trọng tâm thi (${examCount})</button>
            ${refCount > 0 ? `<button class="flow-pill ${glossaryScope === 'reference' ? 'active' : ''}" type="button" data-glossary-scope="reference">📚 Tham khảo thêm (${refCount})</button>` : ''}
          </div>
          <div style="font-size:0.82rem;color:var(--text-muted);">
            Đang hiển thị ${filtered.length} / ${list.length} khái niệm
          </div>
        </div>
      </div>

      <div class="notion-table-wrap" style="margin-top:14px;">
        <table class="notion-table">
          <thead>
            <tr>
              <th>Khái niệm / Thuật ngữ</th>
              <th>Nhóm &amp; Chương</th>
              <th>Định nghĩa &amp; Công thức cốt lõi</th>
              <th>Ghi nhớ &amp; Phân biệt nhanh</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
      </div>
    `;

    const gSearch = document.getElementById('glossary-search-input');
    if (gSearch) {
      gSearch.addEventListener('input', e => {
        glossarySearch = e.target.value;
        const pos = e.target.selectionStart;
        renderGlossary();
        const next = document.getElementById('glossary-search-input');
        if (next) {
          next.focus();
          next.setSelectionRange(pos, pos);
        }
      });
    }

    const gCat = document.getElementById('glossary-category-select');
    if (gCat) {
      gCat.addEventListener('change', e => {
        glossaryCategory = e.target.value;
        renderGlossary();
      });
    }

    mount.querySelectorAll('[data-glossary-scope]').forEach(btn => {
      btn.addEventListener('click', () => {
        glossaryScope = btn.getAttribute('data-glossary-scope');
        renderGlossary();
      });
    });

    mount.querySelectorAll('[data-glossary-jump]').forEach(btn => {
      btn.addEventListener('click', () => {
        const secId = btn.getAttribute('data-glossary-jump');
        theorySearch = '';
        theoryOnlyUnread = false;
        switchTab('theory');
        setTimeout(() => {
          const target = document.getElementById(secId);
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      });
    });
  }

  /* =========================================================
     Tab 3: Interactive Quiz Engine (200–500 Questions)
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

  function getExamRemainingMs() {
    if (!examDurationMs) return 0;
    const refTime = examSubmitted && examEndTime ? examEndTime : Date.now();
    return Math.max(0, examDurationMs - (refTime - examStartTime));
  }

  function getExamTimerText() {
    if (examDurationMs > 0) {
      return formatElapsed(getExamRemainingMs());
    }
    const refTime = examSubmitted && examEndTime ? examEndTime : Date.now();
    return formatElapsed(refTime - examStartTime);
  }

  function getExamTimerTagClass() {
    if (!examDurationMs || examSubmitted) return 'blue';
    const rem = getExamRemainingMs();
    if (rem <= 60 * 1000) return 'red';
    if (rem <= 5 * 60 * 1000) return 'amber';
    return 'blue';
  }

  function startExamMode(size = 20, minutes = 0) {
    stopExamTimer();
    examSize = size;
    examDurationMs = minutes > 0 ? minutes * 60 * 1000 : 0;
    examTimedOut = false;
    quizMode = size === 65 ? 'exam65' : size === 40 ? 'exam40' : size === 30 ? 'exam30' : 'exam20';
    examAnswers = {};
    examSubmitted = false;
    examStartTime = Date.now();
    examEndTime = 0;

    // For real-exam countdown modes (30p/40p), prefer examStyle questions if available, and exclude reference-only questions
    let pool = topicData.questions.slice();
    if (quizMode === 'exam30' || quizMode === 'exam40') {
      const examStylePool = pool.filter(q => q.examStyle === true);
      if (examStylePool.length >= size) {
        pool = examStylePool;
      } else {
        const nonRef = pool.filter(q => !String(q.category || '').toLowerCase().includes('tham khảo'));
        if (nonRef.length >= size) pool = nonRef;
      }
    }

    activeQuestions = shuffleArray(pool).slice(0, Math.min(size, pool.length));
    currentIndex = 0;
    navRangePage = 0;

    examTimerInterval = setInterval(() => {
      if (examSubmitted) return;
      const timerEl = document.getElementById('exam-timer-display');
      const timerTag = document.getElementById('exam-timer-tag');
      if (timerEl) {
        timerEl.textContent = getExamTimerText();
      }
      if (timerTag) {
        timerTag.className = `notion-tag ${getExamTimerTagClass()}`;
      }
      if (examDurationMs > 0 && getExamRemainingMs() <= 0) {
        examTimedOut = true;
        submitExam();
      }
    }, 1000);

    renderQuiz();
  }

  function rebuildQuizList(keepIndex = false) {
    if (!topicData) return;
    if (isExamMode()) return;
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
    navRangePage = Math.floor(currentIndex / 50);
  }

  function handleAnswer(q, optIndex) {
    if (isExamMode()) {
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
    examEndTime = Date.now();
    stopExamTimer();

    let correctCount = 0;
    for (const q of activeQuestions) {
      const sel = examAnswers[String(q.id)];
      if (typeof sel === 'number') {
        const ok = sel === q.answer;
        if (ok) correctCount++;
        window.LearnStorage.recordAnswer(topicData.id, q.id, sel, ok);
      }
    }

    const total = activeQuestions.length;
    const pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    if (window.LearnStorage && window.LearnStorage.recordExamResult) {
      const modeLabel =
        quizMode === 'exam30' ? 'Đề chuẩn 30 câu (30p)' :
        quizMode === 'exam40' ? 'Đề chuẩn 40 câu (40p)' :
        quizMode === 'exam65' ? 'SAA-C03 (65 câu)' : 'Thi thử 20 câu';
      window.LearnStorage.recordExamResult(topicData.id, {
        mode: quizMode,
        label: modeLabel,
        score: correctCount,
        total,
        pct,
        elapsedMs: examEndTime - examStartTime,
        timedOut: examTimedOut
      });
    }

    updateHeaderStats();
    renderQuiz();
  }

  function renderQuiz() {
    const mount = document.getElementById('quiz-tab-content');
    if (!mount || !topicData) return;
    const isEn = isBilingualTopic() && langMode === 'en';

    const progress = window.LearnStorage.getTopicProgress(topicData.id);
    const answersMap = progress.answers || {};
    const bookmarkSet = new Set(progress.bookmarks || []);
    const stats = window.LearnStorage.getTopicStats(topicData.id, topicData.questions.length);

    const categories = Array.from(new Set(topicData.questions.map(q => q.category))).sort();
    const has65Exam = topicData.id === 'aws' && topicData.questions.length >= 65;
    const examHistory = window.LearnStorage.getExamHistory ? window.LearnStorage.getExamHistory(topicData.id) : [];

    let examBannerHtml = '';
    if (isExamMode() && examSubmitted) {
      const total = activeQuestions.length;
      const correctCount = activeQuestions.filter(q => examAnswers[String(q.id)] === q.answer).length;
      const pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
      const spentMs = (examEndTime || Date.now()) - examStartTime;
      const examScoreOn6 = ((correctCount / Math.max(1, total)) * 6).toFixed(2);
      const verdict = isEn
        ? (pct >= 80 ? 'Excellent! Ready for exam level.' : pct >= 72 ? 'Passing range! Review missed questions to lock it in.' : 'Review the explanations and theory, then try again!')
        : (pct >= 80 ? 'Xuất sắc! Bạn đã sẵn sàng bước vào phòng thi.' : pct >= 65 ? 'Khá tốt! Hãy xem lại kỹ các câu sai bên dưới để đạt điểm tối đa.' : 'Cần ôn thêm lí thuyết, bảng tra cứu khái niệm và làm lại đề nhé!');
      examBannerHtml = `
        <div class="exam-summary-card">
          <div style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
            <span class="notion-tag ${pct >= 80 ? 'green' : pct >= 65 ? 'amber' : 'red'}">${isEn ? `Mock Exam Result (${total} Qs)` : `Kết quả Thi thử (${total} câu)`}</span>
            ${examTimedOut ? `<span class="notion-tag red">⏰ Hết giờ — tự động nộp bài</span>` : ''}
            ${examDurationMs > 0 ? `<span class="notion-tag blue">Quy đổi phần TN (6đ): ${examScoreOn6} / 6.00đ</span>` : ''}
          </div>
          <div class="exam-score-big">${correctCount} / ${total} (${pct}%)</div>
          <p style="color:var(--text-secondary);margin-bottom:14px;">${verdict} · ${isEn ? 'Time spent' : 'Thời gian làm'}: ${formatElapsed(spentMs)}${examDurationMs > 0 ? ` / ${formatElapsed(examDurationMs)}` : ''}</p>
          <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
            <button class="pill-btn primary" type="button" id="retake-exam-btn">🎯 ${isEn ? `New Mock Exam (${examSize} Qs)` : `Làm đề mới (${examSize} câu${examDurationMs > 0 ? ` · ${Math.round(examDurationMs / 60000)}p` : ''})`}</button>
            <button class="pill-btn" type="button" id="back-practice-btn">📚 ${isEn ? `Back to Practice (${topicData.questions.length})` : `Về chế độ ôn tập ${topicData.questions.length} câu`}</button>
          </div>
        </div>
      `;
    }

    const recentHistoryHtml = examHistory.length && !isExamMode()
      ? `
        <div class="quiz-toolbar-row" style="padding-top:6px;border-top:1px dashed var(--border);">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:0.78rem;color:var(--text-secondary);">
            <span style="font-weight:600;color:var(--text-muted);">🏅 Lịch sử thi gần nhất:</span>
            ${examHistory.slice(0, 4).map(h => `
              <span class="notion-tag ${h.pct >= 80 ? 'green' : h.pct >= 65 ? 'amber' : 'red'}" title="Thời gian làm: ${formatElapsed(h.elapsedMs || 0)}">
                ${escapeHtml(h.label)}: <strong>${h.score}/${h.total}</strong> (${h.pct}%)
              </span>
            `).join('')}
          </div>
        </div>
      `
      : '';

    const toolbarHtml = `
      <div class="quiz-toolbar">
        <div class="quiz-toolbar-row">
          <div class="quiz-mode-group">
            <button class="flow-pill ${quizMode === 'practice' ? 'active' : ''}" type="button" data-quiz-mode="practice">📚 ${isEn ? 'Practice' : 'Ôn tập'} (${topicData.questions.length})</button>
            <button class="flow-pill ${quizMode === 'exam30' ? 'active' : ''}" type="button" data-quiz-mode="exam30">⏱️ ${isEn ? 'Timed 30 (30m)' : 'Đề chuẩn 30 câu (30p)'}</button>
            <button class="flow-pill ${quizMode === 'exam40' ? 'active' : ''}" type="button" data-quiz-mode="exam40">⏱️ ${isEn ? 'Timed 40 (40m)' : 'Đề chuẩn 40 câu (40p)'}</button>
            <button class="flow-pill ${quizMode === 'exam20' ? 'active' : ''}" type="button" data-quiz-mode="exam20">🎯 ${isEn ? 'Quick 20' : 'Thi nhanh (20 câu)'}</button>
            ${has65Exam ? `<button class="flow-pill ${quizMode === 'exam65' ? 'active' : ''}" type="button" data-quiz-mode="exam65">🏆 ${isEn ? 'SAA-C03 Full (65)' : 'Đề chuẩn SAA-C03 (65 câu)'}</button>` : ''}
            <button class="flow-pill ${quizMode === 'wrong' ? 'active' : ''}" type="button" data-quiz-mode="wrong">❌ ${isEn ? 'Wrong' : 'Câu sai'} (${stats.wrong})</button>
            <button class="flow-pill ${quizMode === 'bookmarked' ? 'active' : ''}" type="button" data-quiz-mode="bookmarked">🔖 ${isEn ? 'Bookmarked' : 'Đánh dấu'} (${stats.bookmarkCount})</button>
          </div>

          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            ${isExamMode() ? `
              <span class="notion-tag ${getExamTimerTagClass()}" id="exam-timer-tag" title="${examDurationMs > 0 ? 'Đếm ngược thời gian làm bài' : 'Thời gian đã trôi qua'}">
                <i class="fa-regular fa-clock"></i>
                ${examDurationMs > 0 ? 'Còn lại: ' : ''}<span id="exam-timer-display">${getExamTimerText()}</span>
              </span>
              ${!examSubmitted ? `<button class="pill-btn primary" type="button" id="submit-exam-btn">${isEn ? 'Submit' : 'Nộp bài'} (${Object.keys(examAnswers).length}/${activeQuestions.length})</button>` : ''}
            ` : `
              <button class="pill-btn ${isShuffled ? 'primary' : ''}" type="button" id="toggle-shuffle-btn" title="${isEn ? 'Shuffle questions' : 'Xáo trộn thứ tự câu hỏi'}">
                <i class="fa-solid fa-shuffle"></i> ${isEn ? 'Shuffle' : 'Xáo trộn'}
              </button>
              <button class="pill-btn" type="button" id="reset-topic-quiz-btn" title="${isEn ? 'Reset quiz progress for this topic' : 'Xóa lịch sử làm câu hỏi chủ đề này'}">
                <i class="fa-solid fa-rotate-left"></i> ${isEn ? 'Reset' : 'Làm lại'}
              </button>
            `}
          </div>
        </div>

        ${!isExamMode() ? `
          <div class="quiz-toolbar-row">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <select class="quiz-select" id="filter-difficulty" aria-label="Filter difficulty">
                <option value="all" ${filterDifficulty === 'all' ? 'selected' : ''}>${isEn ? 'Difficulty: All' : 'Độ khó: Tất cả'}</option>
                <option value="basic" ${filterDifficulty === 'basic' ? 'selected' : ''}>${isEn ? 'Basic' : 'Cơ bản'}</option>
                <option value="intermediate" ${filterDifficulty === 'intermediate' ? 'selected' : ''}>${isEn ? 'Intermediate' : 'Trung bình'}</option>
                <option value="advanced" ${filterDifficulty === 'advanced' ? 'selected' : ''}>${isEn ? 'Advanced' : 'Nâng cao'}</option>
              </select>

              <select class="quiz-select" id="filter-category" aria-label="Filter category">
                <option value="all" ${filterCategory === 'all' ? 'selected' : ''}>${isEn ? 'Category: All' : 'Chuyên mục: Tất cả'}</option>
                ${categories.map(c => `<option value="${escapeHtml(c)}" ${filterCategory === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
              </select>
            </div>
            <div class="quiz-shortcuts-hint" style="font-size:0.8rem;color:var(--text-muted);">
              ${isEn ? 'Shortcuts:' : 'Phím tắt:'} <span class="kbd-hint">A-D</span> ${isEn ? 'select' : 'chọn'} · <span class="kbd-hint">←</span> <span class="kbd-hint">→</span> ${isEn ? 'navigate' : 'chuyển câu'}
            </div>
          </div>
          ${recentHistoryHtml}
        ` : ''}
      </div>
    `;

    if (!activeQuestions.length) {
      mount.innerHTML = `
        ${toolbarHtml}
        <div class="empty-state">
          <div style="font-size:2rem;margin-bottom:8px;">✨</div>
          <p style="font-weight:600;margin-bottom:6px;">${isEn ? 'No questions in this filter.' : 'Không có câu hỏi nào trong mục này.'}</p>
          <p style="font-size:0.86rem;margin-bottom:16px;">${isEn ? 'Try switching mode or clearing difficulty/category filters.' : 'Thử đổi chế độ hoặc bỏ bộ lọc độ khó / chuyên mục.'}</p>
          <button class="pill-btn primary" type="button" id="clear-quiz-filters-btn">${isEn ? `Back to all ${topicData.questions.length} Qs` : `Quay lại bộ ${topicData.questions.length} câu`}</button>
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
    if (isExamMode()) {
      selectedIdx = typeof examAnswers[String(q.id)] === 'number' ? examAnswers[String(q.id)] : null;
      showResult = examSubmitted;
    } else {
      const rec = answersMap[String(q.id)];
      selectedIdx = rec ? rec.selected : null;
      showResult = rec !== undefined;
    }

    const optionsEn = q.optionsEn || [];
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
          <span>${renderBiMd(opt, optionsEn[idx], true)}</span>
        </button>
      `;
    }).join('');

    let explanationHtml = '';
    if (showResult) {
      const isRight = selectedIdx === q.answer;
      explanationHtml = `
        <div class="explanation-box ${isRight ? 'is-correct' : 'is-wrong'}">
          <div class="explanation-heading">
            <span>${isRight
              ? (isEn ? '✅ Correct!' : '✅ Chính xác!')
              : (isEn ? `❌ Incorrect — Correct answer is ${OPTION_LETTERS[q.answer]}` : `❌ Chưa đúng — Đáp án đúng là ${OPTION_LETTERS[q.answer]}`)
            }</span>
          </div>
          <div>${renderBiMd(q.explanation, q.explanationEn, false)}</div>
        </div>
      `;
    }

    const PAGE_SIZE = 50;
    const totalPages = Math.ceil(activeQuestions.length / PAGE_SIZE);
    if (navRangePage >= totalPages) navRangePage = 0;

    const rangeTabsHtml = totalPages > 1
      ? `<div class="q-range-tabs">${Array.from({ length: totalPages }, (_, p) => {
          const start = p * PAGE_SIZE + 1;
          const end = Math.min((p + 1) * PAGE_SIZE, activeQuestions.length);
          return `<button class="q-range-btn ${p === navRangePage ? 'active' : ''}" type="button" data-range-page="${p}">${start}–${end}</button>`;
        }).join('')}</div>`
      : '';

    const pageStart = navRangePage * PAGE_SIZE;
    const pageEnd = Math.min(pageStart + PAGE_SIZE, activeQuestions.length);

    const dotsHtml = activeQuestions.slice(pageStart, pageEnd).map((item, offset) => {
      const i = pageStart + offset;
      const classes = ['q-dot'];
      if (i === currentIndex) classes.push('current');
      if (bookmarkSet.has(item.id)) classes.push('bookmarked');

      if (isExamMode()) {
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

      return `<button class="${classes.join(' ')}" type="button" data-goto-idx="${i}" title="${isEn ? 'Question' : 'Câu'} ${i + 1} (#${item.id})">${i + 1}</button>`;
    }).join('');

    mount.innerHTML = `
      ${examBannerHtml}
      ${toolbarHtml}
      <div class="quiz-workspace">
        <div class="question-card">
          <div class="question-meta-bar">
            <div class="question-badges">
              <span class="question-num">${isEn ? 'Question' : 'Câu'} ${currentIndex + 1} / ${activeQuestions.length}</span>
              <span class="notion-tag">#${q.id}</span>
              <span class="notion-tag ${diff.cls}">${isEn ? diff.en : diff.vi}</span>
              <span class="notion-tag blue">${escapeHtml(q.category)}</span>
            </div>
            <button class="bookmark-btn ${isBookmarked ? 'active' : ''}" type="button" id="toggle-bookmark-btn">
              <i class="fa-${isBookmarked ? 'solid' : 'regular'} fa-bookmark"></i>
              <span>${isBookmarked ? (isEn ? 'Saved' : 'Đã lưu') : (isEn ? 'Bookmark' : 'Đánh dấu')}</span>
            </button>
          </div>

          <div class="question-text">${renderBiMd(q.question, q.questionEn, false)}</div>

          <div class="options-list">
            ${optionsHtml}
          </div>

          ${explanationHtml}

          <div class="question-nav-footer">
            <button class="pill-btn" type="button" id="prev-q-btn" ${currentIndex === 0 ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ''}>
              <i class="fa-solid fa-arrow-left"></i> ${isEn ? 'Previous' : 'Câu trước'}
            </button>
            <span style="font-size:0.8rem;color:var(--text-muted);">${currentIndex + 1} / ${activeQuestions.length}</span>
            <button class="pill-btn primary" type="button" id="next-q-btn" ${currentIndex >= activeQuestions.length - 1 ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ''}>
              ${isEn ? 'Next' : 'Câu tiếp'} <i class="fa-solid fa-arrow-right"></i>
            </button>
          </div>
        </div>

        <aside class="quiz-sidebar-card">
          <div class="quiz-sidebar-title">
            <span>${isEn ? 'Question Navigator' : 'Danh sách câu hỏi'}</span>
            <span style="color:var(--text-muted);font-weight:500;">${activeQuestions.length} ${isEn ? 'Qs' : 'câu'}</span>
          </div>
          ${rangeTabsHtml}
          <div class="q-grid">${dotsHtml}</div>
          <div class="q-legend">
            <span><i class="legend-dot" style="background:var(--green);"></i> ${isEn ? 'Correct' : 'Đúng'}</span>
            <span><i class="legend-dot" style="background:var(--red);"></i> ${isEn ? 'Wrong' : 'Sai'}</span>
            <span><i class="legend-dot" style="background:var(--amber);"></i> ${isEn ? 'Saved' : 'Đánh dấu'}</span>
          </div>
        </aside>
      </div>
    `;

    bindQuizEvents();
  }

  function bindQuizEvents() {
    const mount = document.getElementById('quiz-tab-content');
    if (!mount) return;
    const isEn = isBilingualTopic() && langMode === 'en';

    mount.querySelectorAll('[data-quiz-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-quiz-mode');
        if (mode === 'exam20') {
          startExamMode(20, 0);
        } else if (mode === 'exam30') {
          startExamMode(30, 30);
        } else if (mode === 'exam40') {
          startExamMode(40, 40);
        } else if (mode === 'exam65') {
          startExamMode(65, 130);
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
        const msg = isEn
          ? `Reset all quiz history for ${topicData.shortTitleEn || topicData.shortTitle}?`
          : `Đặt lại toàn bộ lịch sử làm trắc nghiệm của chủ đề ${topicData.shortTitle}?`;
        if (confirm(msg)) {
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
    if (retakeBtn) retakeBtn.addEventListener('click', () => startExamMode(examSize, Math.round(examDurationMs / 60000)));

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
          navRangePage = Math.floor(currentIndex / 50);
          renderQuiz();
        }
      });
    }

    const nextBtn = document.getElementById('next-q-btn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (currentIndex < activeQuestions.length - 1) {
          currentIndex++;
          navRangePage = Math.floor(currentIndex / 50);
          renderQuiz();
        }
      });
    }

    mount.querySelectorAll('[data-range-page]').forEach(btn => {
      btn.addEventListener('click', () => {
        navRangePage = Number(btn.getAttribute('data-range-page'));
        renderQuiz();
      });
    });

    mount.querySelectorAll('[data-goto-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentIndex = Number(btn.getAttribute('data-goto-idx'));
        navRangePage = Math.floor(currentIndex / 50);
        renderQuiz();
      });
    });
  }

  function switchTab(tab) {
    activeTab = tab;
    const theoryPanel = document.getElementById('theory-tab-content');
    const servicesPanel = document.getElementById('services-tab-content');
    const glossaryPanel = document.getElementById('glossary-tab-content');
    const quizPanel = document.getElementById('quiz-tab-content');

    if (theoryPanel) theoryPanel.style.display = tab === 'theory' ? '' : 'none';
    if (servicesPanel) servicesPanel.style.display = tab === 'services' ? '' : 'none';
    if (glossaryPanel) glossaryPanel.style.display = tab === 'glossary' ? '' : 'none';
    if (quizPanel) quizPanel.style.display = tab === 'quiz' ? '' : 'none';

    document.querySelectorAll('[data-topic-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-topic-tab') === tab);
    });

    if (tab === 'quiz') {
      if (!activeQuestions.length && !isExamMode()) {
        rebuildQuizList(false);
      }
      renderQuiz();
    } else if (tab === 'services') {
      renderServicesMatrix();
    } else if (tab === 'glossary') {
      renderGlossary();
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
        navRangePage = Math.floor(currentIndex / 50);
        renderQuiz();
      }
    } else if (key === 'arrowleft') {
      if (currentIndex > 0) {
        currentIndex--;
        navRangePage = Math.floor(currentIndex / 50);
        renderQuiz();
      }
    } else if (['a', 'b', 'c', 'd', '1', '2', '3', '4'].includes(key)) {
      const idx = { a: 0, b: 1, c: 2, d: 3, '1': 0, '2': 1, '3': 2, '4': 3 }[key];
      handleAnswer(q, idx);
    }
  });

  async function init() {
    window.LearnTheme.init();
    const rawId = getTopicIdFromUrl();
    const id = rawId === 'cloud' ? 'aws' : rawId;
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
      const res = await fetch(`${base}/learn/data/${encodeURIComponent(id)}.json?v=20261226`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      topicData = await res.json();

      langMode = topicData.bilingual ? getSavedLangMode() : 'vi';

      if (statusEl) statusEl.style.display = 'none';
      if (workspaceEl) workspaceEl.style.display = '';

      renderLangSwitcher();
      updateTabLabels();
      renderTopicHeader();
      rebuildQuizList(false);

      document.querySelectorAll('[data-topic-tab]').forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.getAttribute('data-topic-tab')));
      });

      const hash = window.location.hash;
      const hasServices = Array.isArray(topicData.serviceCatalog) && topicData.serviceCatalog.length > 0;
      const hasGlossary = Array.isArray(topicData.glossary) && topicData.glossary.length > 0;
      const initialTab = hash === '#quiz'
        ? 'quiz'
        : (hash === '#services' && hasServices
          ? 'services'
          : (hash === '#glossary' && hasGlossary ? 'glossary' : 'theory'));
      switchTab(initialTab);

      if (window.LearnAuth) {
        window.LearnAuth.onAuthChange(() => {
          if (!topicData) return;
          updateHeaderStats();
          if (!isExamMode()) {
            rebuildQuizList(true);
          }
          if (activeTab === 'theory') renderTheory();
          else if (activeTab === 'services') renderServicesMatrix();
          else if (activeTab === 'glossary') renderGlossary();
          else if (!isExamMode()) renderQuiz();
        });
        window.LearnAuth.init();
      }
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
