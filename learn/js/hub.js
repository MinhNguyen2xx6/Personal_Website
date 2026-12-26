// DevOps Learning Hub (/learn/) - Roadmap.sh style + Interactive System Architecture

(function () {
  const { escapeHtml, topicUrl, renderSidebar } = window.LearnShell;

  let activeView = 'all'; // 'all' | 'roadmap' | 'architecture' | 'topics'
  let activeFlow = 'all'; // 'all' | 'request' | 'event' | 'cicd' | 'monitor'
  let selectedArchId = 'k8s';

  function renderHeroStats() {
    const overall = window.LearnStorage.getOverallStats();
    const mount = document.getElementById('hub-properties');
    if (!mount) return;

    mount.innerHTML = `
      <div class="prop-item">
        <span class="prop-label">Chủ đề:</span>
        <span class="prop-value">${overall.totalTopics} công cụ cốt lõi</span>
      </div>
      <div class="prop-item">
        <span class="prop-label">Ngân hàng câu hỏi:</span>
        <span class="prop-value">${overall.totalQuestions.toLocaleString('vi-VN')} câu trắc nghiệm</span>
      </div>
      <div class="prop-item">
        <span class="prop-label">Đã trả lời đúng:</span>
        <span class="prop-value" style="color:var(--green);">${overall.totalCorrect}/${overall.totalQuestions} (${overall.overallPct}%)</span>
      </div>
      <div class="prop-item">
        <span class="prop-label">Lí thuyết đã đọc:</span>
        <span class="prop-value">${overall.totalRead} chương</span>
      </div>
    `;
  }

  function renderRoadmap() {
    const mount = document.getElementById('roadmap-mount');
    if (!mount) return;

    const html = (window.ROADMAP_STAGES || []).map(stage => {
      const nodesHtml = stage.nodes.map(node => {
        const topic = window.TOPIC_MAP[node.topicId];
        if (!topic) return '';
        const stats = window.LearnStorage.getTopicStats(topic.id, topic.questionCount);

        return `
          <a class="roadmap-node accent-${topic.accent}" href="${topicUrl(topic.id)}">
            <div class="node-top">
              <div class="node-title-wrap">
                <span class="node-icon">${topic.icon}</span>
                <div>
                  <div class="node-name">${escapeHtml(topic.shortTitle)}</div>
                  <div class="node-role">${escapeHtml(node.role)}</div>
                </div>
              </div>
              <span class="node-arrow"><i class="fa-solid fa-arrow-right"></i></span>
            </div>

            <div class="node-highlights">
              ${node.highlights.map(h => `<span class="node-chip">${escapeHtml(h)}</span>`).join('')}
            </div>

            <div class="node-footer">
              <span>${stats.correct}/${topic.questionCount} câu · ${stats.readCount}/${topic.theoryCount || 8} chương</span>
              <div class="node-mini-bar">
                <div class="node-mini-bar-fill" style="width:${stats.masteryPct}%"></div>
              </div>
            </div>
          </a>
        `;
      }).join('');

      return `
        <div class="roadmap-stage">
          <div class="stage-header-pill">
            <div class="stage-step-badge">
              <span class="stage-step-num">STAGE ${stage.step}</span>
              <span>${escapeHtml(stage.name)}</span>
              <span class="notion-tag ${stage.accent}">${escapeHtml(stage.badge)}</span>
            </div>
            <p class="stage-subtitle">${escapeHtml(stage.subtitle)}</p>
          </div>
          <div class="stage-nodes ${stage.layout}">
            ${nodesHtml}
          </div>
        </div>
      `;
    }).join('');

    mount.innerHTML = `<div class="roadmap-spine">${html}</div>`;
  }

  // Architecture Graph definition for SVG rendering & flow highlighting
  const ARCH_EDGES = [
    { id: 'e-client-edge', d: 'M 178 135 L 235 135', flows: ['request'], type: 'request' },
    { id: 'e-edge-ingress', d: 'M 399 135 L 446 135', flows: ['request'], type: 'request' },
    { id: 'e-ingress-backend', d: 'M 526 170 L 526 236', flows: ['request'], type: 'request' },
    { id: 'e-docker-backend', d: 'M 426 276 L 456 276', flows: ['request', 'cicd'], type: 'request' },
    { id: 'e-backend-redis', d: 'M 492 316 L 492 356 L 351 356 L 351 398', flows: ['request'], type: 'request' },
    { id: 'e-backend-db', d: 'M 558 316 L 558 398', flows: ['request', 'event'], type: 'request' },
    { id: 'e-backend-kafka', d: 'M 636 276 L 690 276', flows: ['event'], type: 'event' },
    { id: 'e-kafka-db', d: 'M 774 316 L 774 424 L 654 424', flows: ['event'], type: 'event' },
    { id: 'e-cicd-docker', d: 'M 188 276 L 266 276', flows: ['cicd'], type: 'cicd' },
    { id: 'e-cicd-k8s', d: 'M 128 232 L 128 189 L 346 189 L 346 236', flows: ['cicd'], type: 'cicd' },
    { id: 'e-tf-cloud', d: 'M 188 434 L 220 434', flows: ['cicd'], type: 'cicd' },
    { id: 'e-k8s-mon', d: 'M 610 236 L 610 184 L 778 184 L 778 170', flows: ['monitor'], type: 'monitor' },
    { id: 'e-kafka-mon', d: 'M 820 236 L 820 170', flows: ['monitor'], type: 'monitor' },
    { id: 'e-db-mon', d: 'M 654 452 L 916 452 L 916 170', flows: ['monitor'], type: 'monitor' }
  ];

  const ARCH_NODE_LAYOUT = [
    { id: 'client', x: 24, y: 100, w: 154, h: 70, flows: ['request'] },
    { id: 'edge', x: 235, y: 100, w: 164, h: 70, flows: ['request'] },
    { id: 'ingress', x: 446, y: 100, w: 164, h: 70, flows: ['request'] },
    { id: 'monitoring', x: 750, y: 100, w: 204, h: 70, flows: ['monitor'] },
    { id: 'cicd', x: 24, y: 232, w: 164, h: 88, flows: ['cicd'] },
    { id: 'docker', x: 266, y: 236, w: 160, h: 80, flows: ['request', 'cicd'] },
    { id: 'backend', x: 456, y: 236, w: 180, h: 80, flows: ['request', 'event', 'monitor'] },
    { id: 'kafka', x: 690, y: 236, w: 168, h: 80, flows: ['event', 'monitor'] },
    { id: 'terraform', x: 24, y: 392, w: 164, h: 84, flows: ['cicd'] },
    { id: 'redis', x: 266, y: 398, w: 170, h: 74, flows: ['request', 'monitor'] },
    { id: 'database', x: 462, y: 398, w: 192, h: 74, flows: ['request', 'event', 'monitor'] }
  ];

  function renderArchitectureDiagram() {
    const mount = document.getElementById('arch-diagram-mount');
    const caption = document.getElementById('arch-flow-caption');
    if (!mount) return;

    const flowInfo = window.ARCH_FLOWS[activeFlow] || window.ARCH_FLOWS.all;
    if (caption) {
      caption.innerHTML = `<span>⚡</span><span>${escapeHtml(flowInfo.description)}</span>`;
    }

    const isK8sDimmed = activeFlow !== 'all' && !['request', 'event', 'cicd', 'monitor'].includes(activeFlow);

    const edgesSvg = ARCH_EDGES.map(e => {
      const isMatch = activeFlow === 'all' || e.flows.includes(activeFlow);
      const cls = [
        'arch-edge',
        activeFlow !== 'all' ? (isMatch ? `highlighted flow-${activeFlow}` : 'dimmed') : ''
      ].filter(Boolean).join(' ');
      const marker = activeFlow !== 'all' && isMatch ? `url(#arrow-${activeFlow})` : 'url(#arrow-default)';
      return `<path id="${e.id}" class="${cls}" d="${e.d}" marker-end="${marker}" />`;
    }).join('');

    const nodesSvg = ARCH_NODE_LAYOUT.map(n => {
      const comp = window.ARCH_COMPONENTS[n.id];
      if (!comp) return '';
      const isDimmed = activeFlow !== 'all' && !n.flows.includes(activeFlow);
      const isSelected = selectedArchId === n.id;
      const cls = ['arch-node-group', isDimmed ? 'dimmed' : '', isSelected ? 'selected' : ''].filter(Boolean).join(' ');

      return `
        <g class="${cls}" data-arch-node="${n.id}" tabindex="0" role="button" aria-label="${escapeHtml(comp.name)}">
          <rect class="arch-node-rect" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="10" />
          <text class="arch-node-icon" x="${n.x + 14}" y="${n.y + 30}">${comp.icon}</text>
          <text class="arch-node-title" x="${n.x + 40}" y="${n.y + 29}">${escapeHtml(comp.diagramTitle || comp.name)}</text>
          <text class="arch-node-sub" x="${n.x + 14}" y="${n.y + 52}">${escapeHtml(comp.short)}</text>
        </g>
      `;
    }).join('');

    mount.innerHTML = `
      <svg class="arch-svg" viewBox="0 0 980 518" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Production DevOps System Architecture">
        <defs>
          <marker id="arrow-default" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--border-strong)" />
          </marker>
          <marker id="arrow-request" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--blue)" />
          </marker>
          <marker id="arrow-event" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--amber)" />
          </marker>
          <marker id="arrow-cicd" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--purple)" />
          </marker>
          <marker id="arrow-monitor" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--green)" />
          </marker>
        </defs>

        <!-- Zone: Cloud VPC -->
        <rect class="arch-zone-cloud" x="220" y="34" width="744" height="464" rx="16" />
        <text class="arch-zone-label" x="238" y="58">☁️ CLOUD INFRASTRUCTURE (AWS / GCP / AZURE · VPC)</text>

        <!-- Zone: Kubernetes Cluster (clickable!) -->
        <g class="arch-node-group ${isK8sDimmed ? 'dimmed' : ''} ${selectedArchId === 'k8s' ? 'selected' : ''}" data-arch-node="k8s" tabindex="0" role="button" aria-label="Kubernetes Cluster">
          <rect class="arch-zone-k8s arch-node-rect" x="246" y="196" width="414" height="154" rx="14" />
          <text class="arch-zone-label" x="264" y="219" style="fill:var(--blue);">☸️ KUBERNETES CLUSTER (EKS / GKE · WORKER NODES &amp; PODS)</text>
        </g>

        <!-- Zone: CI/CD & IaC -->
        <rect class="arch-zone" x="12" y="196" width="190" height="302" rx="14" />
        <text class="arch-zone-label" x="26" y="218">DELIVERY &amp; IaC</text>

        <!-- Zone: Client Edge -->
        <rect class="arch-zone" x="12" y="64" width="190" height="118" rx="14" />
        <text class="arch-zone-label" x="26" y="86">CLIENT / INTERNET</text>

        <!-- Zone: Data & Streaming -->
        <rect class="arch-zone" x="246" y="368" width="430" height="118" rx="14" />
        <text class="arch-zone-label" x="264" y="388">DATA &amp; CACHING TIER</text>

        <!-- Connections -->
        ${edgesSvg}

        <!-- Component Nodes -->
        ${nodesSvg}
      </svg>
    `;

    // Bind click & double-click & keyboard on SVG nodes
    mount.querySelectorAll('[data-arch-node]').forEach(el => {
      const nodeId = el.getAttribute('data-arch-node');
      el.addEventListener('click', e => {
        e.stopPropagation();
        selectedArchId = nodeId;
        renderArchitectureDiagram();
        renderArchInspector();
      });
      el.addEventListener('dblclick', e => {
        e.stopPropagation();
        const comp = window.ARCH_COMPONENTS[nodeId];
        if (comp && comp.topicId) {
          window.location.href = topicUrl(comp.topicId);
        }
      });
      el.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectedArchId = nodeId;
          renderArchitectureDiagram();
          renderArchInspector();
        }
      });
    });
  }

  function renderArchInspector() {
    const mount = document.getElementById('arch-inspector-mount');
    if (!mount) return;
    const comp = window.ARCH_COMPONENTS[selectedArchId] || window.ARCH_COMPONENTS.k8s;
    const primaryTopic = window.TOPIC_MAP[comp.topicId];
    const relatedIds = comp.relatedTopics || [comp.topicId];

    const buttonsHtml = relatedIds
      .map(id => window.TOPIC_MAP[id])
      .filter(Boolean)
      .map((t, idx) => {
        const stats = window.LearnStorage.getTopicStats(t.id, t.questionCount);
        return `
          <a class="pill-btn ${idx === 0 ? 'primary' : ''}" href="${topicUrl(t.id)}" style="justify-content:space-between;padding:9px 13px;">
            <span>${t.icon} Học ${escapeHtml(t.shortTitle)}</span>
            <span style="font-size:0.75rem;opacity:0.9;">${stats.correct}/${t.questionCount} →</span>
          </a>
        `;
      })
      .join('');

    mount.innerHTML = `
      <div>
        <div class="inspector-header">
          <span style="font-size:1.45rem;">${comp.icon}</span>
          <span class="inspector-title">${escapeHtml(comp.name)}</span>
          <span class="notion-tag blue">${escapeHtml(comp.zone)}</span>
          <span class="notion-tag">${escapeHtml(comp.protocol)}</span>
        </div>
        <p class="inspector-summary">${escapeHtml(comp.summary)}</p>
        <ul class="inspector-list">
          ${comp.responsibilities.map(r => `<li>${escapeHtml(r)}</li>`).join('')}
        </ul>
      </div>
      <div class="inspector-actions">
        <div style="font-size:0.75rem;color:var(--text-muted);font-weight:600;text-transform:uppercase;letter-spacing:0.04em;">Lí thuyết &amp; ${primaryTopic ? primaryTopic.questionCount : 200} câu trắc nghiệm</div>
        ${buttonsHtml}
        ${primaryTopic ? `<a class="pill-btn" href="${topicUrl(primaryTopic.id, '#quiz')}" style="justify-content:center;padding:8px 12px;">✍️ Làm trắc nghiệm ngay</a>` : ''}
      </div>
    `;
  }

  function renderTopicsGrid() {
    const mount = document.getElementById('topics-grid-mount');
    if (!mount) return;

    mount.innerHTML = (window.DEVOPS_TOPICS || []).map(t => {
      const stats = window.LearnStorage.getTopicStats(t.id, t.questionCount);
      return `
        <a class="topic-card" href="${topicUrl(t.id)}">
          <div class="topic-card-head">
            <span class="topic-card-icon">${t.icon}</span>
            <span class="notion-tag ${t.accent}">${escapeHtml(t.category)}</span>
          </div>
          <div class="topic-card-title">${escapeHtml(t.title)}</div>
          <p class="topic-card-desc">${escapeHtml(t.description)}</p>
          <div class="node-highlights" style="margin-bottom:12px;">
            ${t.tags.map(tag => `<span class="node-chip">${escapeHtml(tag)}</span>`).join('')}
          </div>
          <div class="topic-card-meta">
            <span>📖 ${stats.readCount}/${t.theoryCount || 8} chương</span>
            <span>✍️ ${stats.correct}/${t.questionCount} câu đúng</span>
          </div>
        </a>
      `;
    }).join('');
  }

  function applyViewFilter() {
    const secRoadmap = document.getElementById('section-roadmap');
    const secArch = document.getElementById('section-architecture');
    const secTopics = document.getElementById('section-topics');

    if (secRoadmap) secRoadmap.style.display = (activeView === 'all' || activeView === 'roadmap') ? '' : 'none';
    if (secArch) secArch.style.display = (activeView === 'all' || activeView === 'architecture') ? '' : 'none';
    if (secTopics) secTopics.style.display = (activeView === 'all' || activeView === 'topics') ? '' : 'none';

    document.querySelectorAll('[data-view-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-view-tab') === activeView);
    });
  }

  function refreshAll() {
    renderSidebar('hub');
    renderHeroStats();
    renderRoadmap();
    renderArchInspector();
    renderTopicsGrid();
  }

  function init() {
    window.LearnTheme.init();
    renderSidebar('hub');
    renderHeroStats();
    renderRoadmap();
    renderArchitectureDiagram();
    renderArchInspector();
    renderTopicsGrid();

    if (window.LearnAuth) {
      window.LearnAuth.onAuthChange(() => refreshAll());
      window.LearnAuth.init();
    }

    // View tabs
    document.querySelectorAll('[data-view-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeView = btn.getAttribute('data-view-tab');
        applyViewFilter();
      });
    });

    // Flow switcher pills
    document.querySelectorAll('[data-flow]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeFlow = btn.getAttribute('data-flow');
        document.querySelectorAll('[data-flow]').forEach(b => b.classList.toggle('active', b === btn));
        renderArchitectureDiagram();
      });
    });

    // Handle deep link #architecture
    if (window.location.hash === '#architecture') {
      setTimeout(() => {
        const el = document.getElementById('section-architecture');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
