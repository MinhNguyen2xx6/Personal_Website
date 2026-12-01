// Topic Detail Page (/learn/topic/?id=<slug>)
// Features: Topic Overview (Intro + Interactive Concept Pipeline SVG + Use Cases + Performance/Security/Reliability)
//           + 8 Detailed Theory Chapters + 200-Question Quiz Engine

(function () {
  const { escapeHtml, renderInlineMarkdown, getBaseUrl, hubUrl, renderSidebar } = window.LearnShell;

  let topicData = null;
  let topicMeta = null;
  let activeTab = 'theory'; // 'theory' | 'quiz'

  // Overview Concept Diagram state
  let selectedConceptNodeId = null;

  // Theory filter state
  let theorySearch = '';
  let theoryOnlyUnread = false;

  // Quiz state
  let quizMode = 'practice'; // 'practice' | 'exam20' | 'exam40' | 'wrong' | 'bookmarked'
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
  let examTimerInterval = null;
  let examSize = 20;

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

  function normalizeParagraphs(content) {
    if (Array.isArray(content)) return content;
    if (typeof content === 'string') {
      return content.split(/\n\s*\n/).map(s => s.trim()).filter(Boolean);
    }
    return [];
  }

  function isExamMode() {
    return quizMode === 'exam20' || quizMode === 'exam40';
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
     Interactive Concept Pipeline SVG Diagram (Per Topic)
     ========================================================= */
  function buildConceptDiagramHtml(diagram) {
    if (!diagram || !Array.isArray(diagram.nodes) || !diagram.nodes.length) return '';

    const nodes = diagram.nodes;
    const edges = diagram.edges || [];
    const nodeMap = Object.fromEntries(nodes.map(n => [n.id, n]));

    if (!selectedConceptNodeId || !nodeMap[selectedConceptNodeId]) {
      selectedConceptNodeId = nodes[0].id;
    }

    // 4-column x 2-row crisp grid math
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

    // Determine active edges & neighbor nodes for selectedConceptNodeId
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
          // Curve gracefully outside the row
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

      return `
        <g class="${cls}" data-concept-node="${escapeHtml(n.id)}" tabindex="0" role="button" aria-label="${escapeHtml(n.label)}">
          <rect class="concept-node-box" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="10" />
          <rect class="concept-node-accent-${escapeHtml(accent)}" x="${r.x}" y="${r.y}" width="${r.w}" height="4" rx="2" />
          <text x="${r.x + 12}" y="${r.y + 34}" style="font-size:17px;">${n.icon || '🔹'}</text>
          <text class="concept-node-title" x="${r.x + 36}" y="${r.y + 33}">${escapeHtml(n.label)}</text>
          <text class="concept-node-sub" x="${r.x + 12}" y="${r.y + 55}">${escapeHtml(n.sub || '')}</text>
        </g>
      `;
    }).join('');

    // Selected node relationship inspector
    const sel = nodeMap[selectedConceptNodeId];
    const targetSec = (topicData.theory || []).find(s => s.id === sel.sectionId);
    const incoming = edges.filter(e => e.to === sel.id && nodeMap[e.from]);
    const outgoing = edges.filter(e => e.from === sel.id && nodeMap[e.to]);

    const relChips = [
      ...incoming.map(e => `
        <button class="concept-rel-chip" type="button" data-concept-node="${escapeHtml(e.from)}">
          <span>← Từ ${nodeMap[e.from].icon || ''} <strong>${escapeHtml(nodeMap[e.from].label)}</strong></span>
          ${e.label ? `<span style="color:var(--text-muted);">(${escapeHtml(e.label)})</span>` : ''}
        </button>
      `),
      ...outgoing.map(e => `
        <button class="concept-rel-chip" type="button" data-concept-node="${escapeHtml(e.to)}">
          <span>→ Tới ${nodeMap[e.to].icon || ''} <strong>${escapeHtml(nodeMap[e.to].label)}</strong></span>
          ${e.label ? `<span style="color:var(--text-muted);">(${escapeHtml(e.label)})</span>` : ''}
        </button>
      `)
    ].join('');

    return `
      <div class="overview-card" id="overview-diagram">
        <div class="overview-card-header">
          <h2 class="overview-card-title">🔗 ${escapeHtml(diagram.title || 'Sơ đồ liên kết kiến thức')}</h2>
          <span class="notion-tag blue">Click vào khối để xem mối quan hệ</span>
        </div>
        ${diagram.subtitle ? `<p class="overview-card-sub">${escapeHtml(diagram.subtitle)}</p>` : ''}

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
          <div style="flex:1;min-width:260px;">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
              <span style="font-size:1.25rem;">${sel.icon || '🔹'}</span>
              <strong style="font-size:0.98rem;">${escapeHtml(sel.label)}</strong>
              ${sel.sub ? `<span class="notion-tag">${escapeHtml(sel.sub)}</span>` : ''}
            </div>
            <p style="font-size:0.89rem;color:var(--text-secondary);line-height:1.65;">${renderInlineMarkdown(sel.relation || '')}</p>
            ${relChips ? `<div class="concept-relations-chips">${relChips}</div>` : ''}
          </div>
          ${targetSec ? `
            <button class="pill-btn primary" type="button" data-jump-section="${escapeHtml(targetSec.id)}" style="flex-shrink:0;">
              📖 Đọc ${escapeHtml(targetSec.title.length > 34 ? targetSec.title.slice(0, 33) + '…' : targetSec.title)} ↓
            </button>
          ` : ''}
        </div>
      </div>
    `;
  }

  function buildOverviewHtml(overview) {
    if (!overview) return '';

    const introParagraphs = normalizeParagraphs(overview.intro)
      .map(p => `<p class="theory-paragraph">${renderInlineMarkdown(p)}</p>`)
      .join('');

    const introCard = introParagraphs ? `
      <div class="overview-card" id="overview-intro">
        <div class="overview-card-header">
          <h2 class="overview-card-title">📌 Giới thiệu tổng quan về ${escapeHtml(topicData.shortTitle)}</h2>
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
          <h2 class="overview-card-title">🎯 Khi nào áp dụng ${escapeHtml(topicData.shortTitle)}?</h2>
          <span class="notion-tag green">Use Cases &amp; Trade-offs</span>
        </div>
        <div class="usecases-grid">
          ${uc.whenToUse && uc.whenToUse.length ? `
            <div class="usecase-box do">
              <div class="usecase-box-title">✅ Khi NÊN áp dụng</div>
              <ul class="usecase-list">
                ${uc.whenToUse.map(item => `<li>${renderInlineMarkdown(item)}</li>`).join('')}
              </ul>
            </div>
          ` : ''}
          ${uc.whenNotToUse && uc.whenNotToUse.length ? `
            <div class="usecase-box dont">
              <div class="usecase-box-title">⚠️ Khi KHÔNG nên áp dụng / Cân nhắc thay thế</div>
              <ul class="usecase-list">
                ${uc.whenNotToUse.map(item => `<li>${renderInlineMarkdown(item)}</li>`).join('')}
              </ul>
            </div>
          ` : ''}
        </div>
        ${uc.realWorldScenarios && uc.realWorldScenarios.length ? `
          <div class="usecase-box scenarios">
            <div class="usecase-box-title">🌍 Kịch bản áp dụng Production thực tế</div>
            <ul class="usecase-list">
              ${uc.realWorldScenarios.map(item => `<li>${renderInlineMarkdown(item)}</li>`).join('')}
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
          <h2 class="overview-card-title">⚙️ Hiệu năng, Bảo mật &amp; Vận hành Production</h2>
          <span class="notion-tag red">Production Engineering</span>
        </div>
        <div class="aspects-grid">
          ${pa.performance && pa.performance.length ? `
            <div class="aspect-card perf">
              <div class="aspect-card-title">⚡ Hiệu năng (Performance)</div>
              <ul class="usecase-list">
                ${pa.performance.map(item => `<li>${renderInlineMarkdown(item)}</li>`).join('')}
              </ul>
            </div>
          ` : ''}
          ${pa.security && pa.security.length ? `
            <div class="aspect-card sec">
              <div class="aspect-card-title">🔒 Bảo mật (Security)</div>
              <ul class="usecase-list">
                ${pa.security.map(item => `<li>${renderInlineMarkdown(item)}</li>`).join('')}
              </ul>
            </div>
          ` : ''}
          ${pa.reliability && pa.reliability.length ? `
            <div class="aspect-card rel">
              <div class="aspect-card-title">🛡️ Vận hành &amp; Độ tin cậy</div>
              <ul class="usecase-list">
                ${pa.reliability.map(item => `<li>${renderInlineMarkdown(item)}</li>`).join('')}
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

    const overviewTocItems = topicData.overview ? `
      <li><a class="toc-link" href="#overview-intro"><span>📌 Giới thiệu tổng quan</span></a></li>
      <li><a class="toc-link" href="#overview-diagram"><span>🔗 Sơ đồ liên kết kiến thức</span></a></li>
      <li><a class="toc-link" href="#overview-usecases"><span>🎯 Khi nào áp dụng?</span></a></li>
      <li><a class="toc-link" href="#overview-production"><span>⚙️ Hiệu năng &amp; Bảo mật</span></a></li>
      <li style="border-bottom:1px solid var(--border);margin:6px 0;"></li>
    ` : '';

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

    const showOverview = !term && !theoryOnlyUnread && topicData.overview;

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
          ${showOverview ? buildOverviewHtml(topicData.overview) : ''}
          ${showOverview ? `<h2 class="section-heading" style="margin:6px 0 16px;">📚 Chi tiết ${topicData.theory.length} chương lí thuyết</h2>` : ''}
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
          <ul class="toc-list">${overviewTocItems}${tocItems}</ul>
        </aside>
      </div>
    `;

    // Bind Concept Diagram interactive events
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

    // Search & filter controls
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
     Tab 2: 200-Question Interactive Quiz Engine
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

  function startExamMode(size = 20) {
    stopExamTimer();
    examSize = size;
    quizMode = size === 40 ? 'exam40' : 'exam20';
    examAnswers = {};
    examSubmitted = false;
    examStartTime = Date.now();
    activeQuestions = shuffleArray(topicData.questions).slice(0, Math.min(size, topicData.questions.length));
    currentIndex = 0;
    navRangePage = 0;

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
    stopExamTimer();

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

    let examBannerHtml = '';
    if (isExamMode() && examSubmitted) {
      const total = activeQuestions.length;
      const correctCount = activeQuestions.filter(q => examAnswers[String(q.id)] === q.answer).length;
      const pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
      const verdict = pct >= 80 ? 'Xuất sắc! Bạn đã nắm rất vững chủ đề này.' : pct >= 60 ? 'Khá tốt! Hãy xem lại các câu sai để lấp lỗ hổng.' : 'Cần ôn thêm lí thuyết và luyện lại bộ câu hỏi nhé!';
      examBannerHtml = `
        <div class="exam-summary-card">
          <div class="notion-tag ${pct >= 80 ? 'green' : pct >= 60 ? 'amber' : 'red'}">Kết quả Thi thử (${total} câu)</div>
          <div class="exam-score-big">${correctCount} / ${total} (${pct}%)</div>
          <p style="color:var(--text-secondary);margin-bottom:14px;">${verdict} · Thời gian: ${formatElapsed(Date.now() - examStartTime)}</p>
          <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
            <button class="pill-btn primary" type="button" id="retake-exam-btn">🎯 Làm đề thi mới (${examSize} câu)</button>
            <button class="pill-btn" type="button" id="back-practice-btn">📚 Về chế độ ôn tập ${topicData.questions.length} câu</button>
          </div>
        </div>
      `;
    }

    const toolbarHtml = `
      <div class="quiz-toolbar">
        <div class="quiz-toolbar-row">
          <div class="quiz-mode-group">
            <button class="flow-pill ${quizMode === 'practice' ? 'active' : ''}" type="button" data-quiz-mode="practice">📚 Ôn tập (${topicData.questions.length})</button>
            <button class="flow-pill ${quizMode === 'exam20' ? 'active' : ''}" type="button" data-quiz-mode="exam20">🎯 Thi thử (20 câu)</button>
            <button class="flow-pill ${quizMode === 'exam40' ? 'active' : ''}" type="button" data-quiz-mode="exam40">🏆 Thi tổng hợp (40 câu)</button>
            <button class="flow-pill ${quizMode === 'wrong' ? 'active' : ''}" type="button" data-quiz-mode="wrong">❌ Câu sai (${stats.wrong})</button>
            <button class="flow-pill ${quizMode === 'bookmarked' ? 'active' : ''}" type="button" data-quiz-mode="bookmarked">🔖 Đánh dấu (${stats.bookmarkCount})</button>
          </div>

          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            ${isExamMode() ? `
              <span class="notion-tag blue"><i class="fa-regular fa-clock"></i> <span id="exam-timer-display">${formatElapsed(Date.now() - examStartTime)}</span></span>
              ${!examSubmitted ? `<button class="pill-btn primary" type="button" id="submit-exam-btn">Nộp bài (${Object.keys(examAnswers).length}/${activeQuestions.length})</button>` : ''}
            ` : `
              <button class="pill-btn ${isShuffled ? 'primary' : ''}" type="button" id="toggle-shuffle-btn" title="Xáo trộn thứ tự câu hỏi">
                <i class="fa-solid fa-shuffle"></i> Xáo trộn
              </button>
              <button class="pill-btn" type="button" id="reset-topic-quiz-btn" title="Xóa lịch sử làm câu hỏi chủ đề này">
                <i class="fa-solid fa-rotate-left"></i> Làm lại
              </button>
            `}
          </div>
        </div>

        ${!isExamMode() ? `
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
    if (isExamMode()) {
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

    // Question Navigator Grid with 50-question pages for clean 200-question UX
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
          ${rangeTabsHtml}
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
        if (mode === 'exam20') {
          startExamMode(20);
        } else if (mode === 'exam40') {
          startExamMode(40);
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
    if (retakeBtn) retakeBtn.addEventListener('click', () => startExamMode(examSize));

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
    const quizPanel = document.getElementById('quiz-tab-content');

    if (theoryPanel) theoryPanel.style.display = tab === 'theory' ? '' : 'none';
    if (quizPanel) quizPanel.style.display = tab === 'quiz' ? '' : 'none';

    document.querySelectorAll('[data-topic-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-topic-tab') === tab);
    });

    if (tab === 'quiz') {
      if (!activeQuestions.length && !isExamMode()) {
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
