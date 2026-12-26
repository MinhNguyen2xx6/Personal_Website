// Shared Notion Shell: Sidebar, Quick Search (Cmd/Ctrl+K), Theme Toggle, Utilities

(function () {
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Safely render **bold** and `inline code` inside theory paragraphs/bullets
  function renderInlineMarkdown(text) {
    const safe = escapeHtml(text);
    return safe
      .replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  }

  function getBaseUrl() {
    return (window.LEARN_BASE_URL || '').replace(/\/$/, '');
  }

  function topicUrl(topicId, hash = '') {
    return `${getBaseUrl()}/learn/topic/?id=${encodeURIComponent(topicId)}${hash}`;
  }

  function hubUrl(hash = '') {
    return `${getBaseUrl()}/learn/${hash}`;
  }

  function renderSidebar(activeId = 'hub') {
    const container = document.getElementById('notion-sidebar-mount');
    if (!container) return;

    const topics = window.DEVOPS_TOPICS || [];
    const overall = window.LearnStorage.getOverallStats();
    const base = getBaseUrl();

    const groups = [
      { label: 'Foundations & Scripting', ids: ['linux-networking', 'scripting-git', 'network-security'] },
      { label: 'Containers, Proxy & Data', ids: ['docker', 'reverse-proxy-lb', 'backend-db'] },
      { label: 'CI/CD Pipelines', ids: ['github-actions', 'gitlab-ci', 'jenkins'] },
      { label: 'Cloud, IaC & Config', ids: ['distributed-computing', 'aws', 'terraform', 'ansible'] },
      { label: 'K8s, GitOps & Streaming', ids: ['kubernetes', 'k8s-gitops', 'kafka'] },
      { label: 'Security & Resilience', ids: ['devsecops-secrets', 'caching-backup-dr'] },
      { label: 'Observability & SRE', ids: ['monitoring', 'logging-tracing-sre'] },
      { label: 'FinOps & Platform (IDP)', ids: ['finops', 'idp-platform-eng'] }
    ];

    const groupHtml = groups.map(group => {
      const items = group.ids
        .map(id => window.TOPIC_MAP[id])
        .filter(Boolean)
        .map(t => {
          const stats = window.LearnStorage.getTopicStats(t.id, t.questionCount);
          const badgeClass = stats.correct >= t.questionCount ? 'done' : '';
          const badgeText = stats.answered > 0 ? `${stats.correct}/${t.questionCount}` : `${t.questionCount}`;
          return `
            <a class="sidebar-link ${activeId === t.id ? 'active' : ''}" href="${topicUrl(t.id)}">
              <span class="sidebar-link-left">
                <span>${t.icon}</span>
                <span class="sidebar-link-title">${escapeHtml(t.shortTitle)}</span>
              </span>
              <span class="sidebar-badge ${badgeClass}" title="Đã trả lời đúng ${stats.correct}/${t.questionCount} câu">${badgeText}</span>
            </a>
          `;
        })
        .join('');

      return `
        <div class="sidebar-group-label">${escapeHtml(group.label)}</div>
        ${items}
      `;
    }).join('');

    container.innerHTML = `
      <div class="sidebar-workspace">
        <a href="${hubUrl()}" class="workspace-brand">
          <span class="workspace-logo">M</span>
          <span>DevOps Learn</span>
        </a>
        <button class="icon-btn" id="sidebar-collapse-btn" title="Thu gọn thanh bên" aria-label="Thu gọn thanh bên">
          <i class="fa-solid fa-angles-left"></i>
        </button>
      </div>

      <div class="sidebar-scroll">
        <button class="sidebar-search-btn" id="open-search-btn" type="button">
          <span><i class="fa-solid fa-magnifying-glass" style="margin-right:6px;"></i>Tìm chủ đề...</span>
          <span class="kbd-hint">Ctrl K</span>
        </button>

        <a class="sidebar-link" href="${base || '/'}">
          <span class="sidebar-link-left">
            <i class="fa-solid fa-arrow-left" style="width:18px;text-align:center;font-size:0.8rem;"></i>
            <span class="sidebar-link-title">Về Blog minhng.id.vn</span>
          </span>
        </a>

        <div class="sidebar-group-label">Overview</div>
        <a class="sidebar-link ${activeId === 'hub' ? 'active' : ''}" href="${hubUrl()}">
          <span class="sidebar-link-left">
            <span>🗺️</span>
            <span class="sidebar-link-title">Roadmap & Architecture</span>
          </span>
        </a>
        <a class="sidebar-link" href="${hubUrl('#architecture')}">
          <span class="sidebar-link-left">
            <span>🏗️</span>
            <span class="sidebar-link-title">Mô hình hệ thống</span>
          </span>
        </a>

        ${groupHtml}
      </div>

      <div class="sidebar-footer">
        <div id="sidebar-auth-slot"></div>
        <div class="sidebar-progress-box">
          <div class="sidebar-progress-top">
            <span>Tiến độ tổng</span>
            <strong>${overall.totalCorrect}/${overall.totalQuestions} (${overall.overallPct}%)</strong>
          </div>
          <div class="progress-track">
            <div class="progress-fill green" style="width: ${overall.overallPct}%"></div>
          </div>
        </div>
        <div class="sidebar-footer-actions">
          <button class="sidebar-mini-btn" type="button" data-theme-toggle>
            <i class="fa-regular fa-moon"></i>
            <span>Dark mode</span>
          </button>
          <button class="sidebar-mini-btn" type="button" id="reset-all-progress-btn" title="Đặt lại toàn bộ tiến độ">
            <i class="fa-solid fa-rotate-left"></i>
            <span>Reset</span>
          </button>
        </div>
      </div>
    `;

    bindShellEvents(activeId);
    if (window.LearnAuth && window.LearnAuth.refreshSidebarSlot) {
      window.LearnAuth.refreshSidebarSlot();
    }
  }

  function ensureSearchModal() {
    if (document.getElementById('learn-search-modal')) return;
    const modal = document.createElement('div');
    modal.id = 'learn-search-modal';
    modal.className = 'search-modal-backdrop';
    modal.innerHTML = `
      <div class="search-modal" role="dialog" aria-modal="true" aria-label="Tìm kiếm chủ đề DevOps">
        <div class="search-modal-input-row">
          <i class="fa-solid fa-magnifying-glass" style="color:var(--text-muted)"></i>
          <input type="text" class="search-modal-input" id="quick-search-input" placeholder="Tìm Bash/Git, Ansible, Helm/Argo CD, Nginx, Vault, Loki, FinOps, Backstage..." autocomplete="off">
          <span class="kbd-hint">ESC</span>
        </div>
        <div class="search-modal-results" id="quick-search-results"></div>
      </div>
    `;
    document.body.appendChild(modal);

    const input = document.getElementById('quick-search-input');
    const results = document.getElementById('quick-search-results');

    function renderResults(q) {
      const term = (q || '').trim().toLowerCase();
      const matched = (window.DEVOPS_TOPICS || []).filter(t => {
        if (!term) return true;
        return (
          t.title.toLowerCase().includes(term) ||
          t.shortTitle.toLowerCase().includes(term) ||
          t.category.toLowerCase().includes(term) ||
          t.description.toLowerCase().includes(term) ||
          (t.tags || []).some(tag => tag.toLowerCase().includes(term))
        );
      });

      if (!matched.length) {
        results.innerHTML = `<div style="padding:20px;text-align:center;color:var(--text-muted);font-size:0.88rem;">Không tìm thấy chủ đề phù hợp.</div>`;
        return;
      }

      results.innerHTML = matched.map(t => {
        const stats = window.LearnStorage.getTopicStats(t.id, t.questionCount);
        return `
          <a class="search-result-item" href="${topicUrl(t.id)}">
            <div style="display:flex;align-items:center;gap:10px;min-width:0;">
              <span style="font-size:1.3rem;">${t.icon}</span>
              <div style="min-width:0;">
                <div style="font-weight:600;font-size:0.9rem;">${escapeHtml(t.title)}</div>
                <div style="font-size:0.78rem;color:var(--text-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(t.tags.join(' · '))}</div>
              </div>
            </div>
            <span class="notion-tag ${t.accent}">${stats.correct}/${t.questionCount} câu</span>
          </a>
        `;
      }).join('');
    }

    input.addEventListener('input', () => renderResults(input.value));
    modal.addEventListener('click', e => {
      if (e.target === modal) modal.classList.remove('open');
    });

    window.openQuickSearch = () => {
      modal.classList.add('open');
      input.value = '';
      renderResults('');
      setTimeout(() => input.focus(), 20);
    };
  }

  let globalKeysBound = false;

  function bindShellEvents(activeId) {
    const app = document.querySelector('.notion-app');
    const collapseBtn = document.getElementById('sidebar-collapse-btn');
    const openBtns = document.querySelectorAll('[data-sidebar-toggle]');
    const backdrop = document.querySelector('.sidebar-backdrop');
    const searchBtn = document.getElementById('open-search-btn');
    const resetBtn = document.getElementById('reset-all-progress-btn');

    if (collapseBtn && app) {
      collapseBtn.onclick = () => {
        if (window.innerWidth <= 860) {
          app.classList.remove('mobile-open');
        } else {
          app.classList.toggle('sidebar-collapsed');
        }
      };
    }

    openBtns.forEach(btn => {
      btn.onclick = () => {
        if (!app) return;
        if (window.innerWidth <= 860) {
          app.classList.toggle('mobile-open');
        } else {
          app.classList.toggle('sidebar-collapsed');
        }
      };
    });

    if (backdrop && app) {
      backdrop.onclick = () => app.classList.remove('mobile-open');
    }

    ensureSearchModal();
    if (searchBtn) {
      searchBtn.onclick = () => window.openQuickSearch();
    }

    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      btn.onclick = () => window.LearnTheme.toggle();
    });

    document.querySelectorAll('[data-font-zoom]').forEach(btn => {
      btn.onclick = () => {
        if (!window.LearnFontScale) return;
        const action = btn.getAttribute('data-font-zoom');
        if (action === 'in') window.LearnFontScale.step(0.1);
        else if (action === 'out') window.LearnFontScale.step(-0.1);
        else window.LearnFontScale.reset();
      };
    });

    if (resetBtn) {
      resetBtn.onclick = () => {
        if (confirm('Bạn có chắc muốn xóa toàn bộ tiến độ đọc lí thuyết và lịch sử làm trắc nghiệm trên trình duyệt này không?')) {
          window.LearnStorage.resetAll();
          window.location.reload();
        }
      };
    }

    // Re-sync theme button icons & font scale labels
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    window.LearnTheme.apply(currentTheme);
    if (window.LearnFontScale) {
      window.LearnFontScale.init();
    }

    if (!globalKeysBound) {
      globalKeysBound = true;
      document.addEventListener('keydown', e => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          if (window.openQuickSearch) window.openQuickSearch();
        } else if (e.key === 'Escape') {
          const m = document.getElementById('learn-search-modal');
          if (m) m.classList.remove('open');
        }
      });

      bindPinchTextReflow();
    }
  }

  function isInsideZoomableDiagram(target) {
    return Boolean(target && target.closest && target.closest('.arch-diagram-wrapper, .concept-svg-wrap'));
  }

  function getTouchDistance(t1, t2) {
    const dx = t1.clientX - t2.clientX;
    const dy = t1.clientY - t2.clientY;
    return Math.hypot(dx, dy);
  }

  function bindPinchTextReflow() {
    let pinchActive = false;
    let startDist = 0;
    let startScale = 1;
    let lastAppliedScale = 1;
    let rafPending = false;
    let pendingScale = null;
    let anchorEl = null;
    let anchorOffsetRatio = 0;

    function captureAnchor(midX, midY) {
      const el = document.elementFromPoint(midX, midY);
      const block = el && el.closest
        ? el.closest('.theory-section-card, .overview-card, .question-card, .service-card, .roadmap-node, .topic-card, .theory-paragraph, .page-hero')
        : null;
      anchorEl = block;
      if (block) {
        const rect = block.getBoundingClientRect();
        anchorOffsetRatio = rect.height > 0 ? (midY - rect.top) / rect.height : 0;
      } else {
        anchorOffsetRatio = 0;
      }
    }

    function restoreAnchor(midY) {
      if (!anchorEl || !document.body.contains(anchorEl)) return;
      const rect = anchorEl.getBoundingClientRect();
      const targetTop = midY - anchorOffsetRatio * rect.height;
      const deltaY = rect.top - targetTop;
      if (Math.abs(deltaY) > 1) {
        window.scrollBy(0, deltaY);
      }
    }

    document.addEventListener('touchstart', e => {
      if (!window.LearnFontScale) return;
      if (e.touches.length === 2) {
        if (isInsideZoomableDiagram(e.target)) {
          pinchActive = false;
          return;
        }
        const dist = getTouchDistance(e.touches[0], e.touches[1]);
        if (dist < 10) return;
        pinchActive = true;
        startDist = dist;
        startScale = window.LearnFontScale.get();
        lastAppliedScale = startScale;
        const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        captureAnchor(midX, midY);
      } else {
        pinchActive = false;
      }
    }, { passive: true });

    document.addEventListener('touchmove', e => {
      if (!pinchActive || e.touches.length !== 2 || !window.LearnFontScale) return;
      e.preventDefault();
      const dist = getTouchDistance(e.touches[0], e.touches[1]);
      const ratio = dist / Math.max(startDist, 10);
      const next = startScale * Math.pow(ratio, 0.85);
      const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      pendingScale = { next, midY };

      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(() => {
          rafPending = false;
          if (!pendingScale) return;
          const { next: s, midY: y } = pendingScale;
          pendingScale = null;
          lastAppliedScale = window.LearnFontScale.apply(s, { persist: false, showToast: true });
          restoreAnchor(y);
        });
      }
    }, { passive: false });

    const endPinch = () => {
      if (!pinchActive) return;
      pinchActive = false;
      anchorEl = null;
      if (window.LearnFontScale) {
        window.LearnFontScale.apply(lastAppliedScale, { persist: true, showToast: true });
      }
    };

    document.addEventListener('touchend', endPinch, { passive: true });
    document.addEventListener('touchcancel', endPinch, { passive: true });

    // Prevent iOS Safari native visual-viewport blowout when pinching on text content
    document.addEventListener('gesturestart', e => {
      if (!isInsideZoomableDiagram(e.target)) {
        e.preventDefault();
      }
    }, { passive: false });

    document.addEventListener('gesturechange', e => {
      if (!isInsideZoomableDiagram(e.target)) {
        e.preventDefault();
      }
    }, { passive: false });
  }

  window.LearnShell = {
    escapeHtml,
    renderInlineMarkdown,
    getBaseUrl,
    topicUrl,
    hubUrl,
    renderSidebar
  };
})();
