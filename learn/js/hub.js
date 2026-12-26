// DevOps Learning Hub (/learn/) - Roadmap.sh style + Interactive System Architecture

(function () {
  const { escapeHtml, topicUrl, renderSidebar } = window.LearnShell;

  let activeView = 'all'; // 'all' | 'roadmap' | 'architecture' | 'topics'
  let activeFlow = 'all'; // 'all' | 'request' | 'event' | 'cicd' | 'security' | 'monitor'
  let selectedArchId = 'k8s';

  function renderHeroStats() {
    const overall = window.LearnStorage.getOverallStats();
    const mount = document.getElementById('hub-properties');
    if (!mount) return;

    mount.innerHTML = `
      <div class="prop-item">
        <span class="prop-label">Chủ đề:</span>
        <span class="prop-value">${overall.totalTopics} mảng kiến thức cốt lõi</span>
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

  // Architecture Graph definition for SVG rendering & flow highlighting (viewBox 1080 x 592)
  const ARCH_EDGES = [
    // Request Flow
    { id: 'e-client-edge', d: 'M 206 102 L 254 102', flows: ['request'] },
    { id: 'e-edge-ingress', d: 'M 424 102 L 454 102', flows: ['request', 'security'] },
    { id: 'e-ingress-backend', d: 'M 544 136 L 544 156 L 610 156 L 610 214', flows: ['request'] },
    { id: 'e-docker-backend', d: 'M 496 252 L 532 252', flows: ['request', 'cicd'] },
    { id: 'e-backend-redis', d: 'M 590 290 L 590 352 L 382 352 L 382 418', flows: ['request'] },
    { id: 'e-backend-db', d: 'M 644 290 L 644 418', flows: ['request', 'event'] },

    // Event-Driven Kafka Flow
    { id: 'e-backend-kafka', d: 'M 768 252 L 826 252', flows: ['event'] },
    { id: 'e-kafka-db', d: 'M 884 290 L 884 358 L 690 358 L 690 418', flows: ['event'] },

    // IDP -> CI/CD -> GitOps -> K8s & Terraform/Ansible
    { id: 'e-idp-cicd', d: 'M 115 268 L 115 288', flows: ['cicd'] },
    { id: 'e-cicd-gitops', d: 'M 115 358 L 115 378', flows: ['cicd'] },
    { id: 'e-cicd-docker', d: 'M 206 323 L 228 323 L 228 242 L 272 242', flows: ['cicd', 'security'] },
    { id: 'e-gitops-k8s', d: 'M 206 413 L 242 413 L 242 268 L 272 268', flows: ['cicd'] },
    { id: 'e-tf-cloud', d: 'M 206 503 L 236 503', flows: ['cicd'] },

    // DevSecOps, Vault, RBAC & DR Flow
    { id: 'e-secrets-ingress', d: 'M 664 102 L 634 102', flows: ['security'] },
    { id: 'e-secrets-k8s', d: 'M 724 136 L 724 214', flows: ['security'] },
    { id: 'e-secrets-db', d: 'M 756 136 L 756 164 L 806 164 L 806 346 L 726 346 L 726 418', flows: ['security'] },
    { id: 'e-db-backup', d: 'M 762 457 L 796 457', flows: ['security'] },

    // Observability, Logging, Tracing & FinOps Flow
    { id: 'e-backend-mon', d: 'M 684 214 L 684 152 L 908 152 L 908 136', flows: ['monitor'] },
    { id: 'e-kafka-mon', d: 'M 946 214 L 946 136', flows: ['monitor'] },
    { id: 'e-data-mon', d: 'M 644 496 L 644 522 L 1042 522 L 1042 136', flows: ['monitor'] }
  ];

  const ARCH_NODE_LAYOUT = [
    // Left Column: Client + Platform / CI/CD / GitOps / IaC
    { id: 'client', x: 24, y: 68, w: 182, h: 68, flows: ['request'] },
    { id: 'idp', x: 24, y: 198, w: 182, h: 70, flows: ['cicd'] },
    { id: 'cicd', x: 24, y: 288, w: 182, h: 70, flows: ['cicd', 'security'] },
    { id: 'gitops', x: 24, y: 378, w: 182, h: 70, flows: ['cicd'] },
    { id: 'terraform', x: 24, y: 468, w: 182, h: 70, flows: ['cicd', 'monitor'] },

    // Row 1 inside Cloud VPC: Edge, Proxy/LB, Secrets/Vault, Observability/FinOps
    { id: 'edge', x: 254, y: 68, w: 170, h: 68, flows: ['request', 'security'] },
    { id: 'ingress', x: 454, y: 68, w: 180, h: 68, flows: ['request', 'security'] },
    { id: 'secrets', x: 664, y: 68, w: 176, h: 68, flows: ['security'] },
    { id: 'monitoring', x: 868, y: 68, w: 184, h: 68, flows: ['monitor'] },

    // Row 2 inside Cloud VPC: Kubernetes (Docker + Backend) & Kafka
    { id: 'docker', x: 272, y: 214, w: 224, h: 76, flows: ['request', 'cicd', 'security'] },
    { id: 'backend', x: 532, y: 214, w: 236, h: 76, flows: ['request', 'event', 'security', 'monitor'] },
    { id: 'kafka', x: 826, y: 214, w: 200, h: 76, flows: ['event', 'monitor'] },

    // Row 3 inside Cloud VPC: Data, Caching, Object Storage & DR
    { id: 'redis', x: 272, y: 418, w: 220, h: 78, flows: ['request', 'monitor'] },
    { id: 'database', x: 526, y: 418, w: 236, h: 78, flows: ['request', 'event', 'security', 'monitor'] },
    { id: 'backup', x: 796, y: 418, w: 230, h: 78, flows: ['security', 'monitor'] }
  ];

  function renderArchitectureDiagram() {
    const mount = document.getElementById('arch-diagram-mount');
    const caption = document.getElementById('arch-flow-caption');
    if (!mount) return;

    const flowInfo = window.ARCH_FLOWS[activeFlow] || window.ARCH_FLOWS.all;
    if (caption) {
      caption.innerHTML = `<span>⚡</span><span>${escapeHtml(flowInfo.description)}</span>`;
    }

    const isK8sDimmed = activeFlow !== 'all' && !['request', 'event', 'cicd', 'security', 'monitor'].includes(activeFlow);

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
          <text class="arch-node-icon" x="${n.x + 13}" y="${n.y + 30}">${comp.icon}</text>
          <text class="arch-node-title" x="${n.x + 38}" y="${n.y + 29}">${escapeHtml(comp.diagramTitle || comp.name)}</text>
          <text class="arch-node-sub" x="${n.x + 13}" y="${n.y + 52}">${escapeHtml(comp.short)}</text>
        </g>
      `;
    }).join('');

    mount.innerHTML = `
      <svg class="arch-svg" viewBox="0 0 1080 592" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Production DevOps & Platform Engineering System Architecture">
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
          <marker id="arrow-security" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--red)" />
          </marker>
          <marker id="arrow-monitor" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--green)" />
          </marker>
        </defs>

        <!-- Zone: Cloud VPC -->
        <rect class="arch-zone-cloud" x="236" y="28" width="832" height="542" rx="16" />
        <text class="arch-zone-label" x="254" y="52">☁️ CLOUD INFRASTRUCTURE (AWS / GCP / AZURE · MULTI-AZ VPC)</text>

        <!-- Zone: Kubernetes Cluster (clickable!) -->
        <g class="arch-node-group ${isK8sDimmed ? 'dimmed' : ''} ${selectedArchId === 'k8s' ? 'selected' : ''}" data-arch-node="k8s" tabindex="0" role="button" aria-label="Kubernetes Cluster">
          <rect class="arch-zone-k8s arch-node-rect" x="254" y="176" width="534" height="156" rx="14" />
          <text class="arch-zone-label" x="272" y="199" style="fill:var(--blue);">☸️ KUBERNETES CLUSTER (EKS / GKE · KARPENTER · PODS &amp; WORKLOADS)</text>
        </g>

        <!-- Zone: Client Edge -->
        <rect class="arch-zone" x="12" y="38" width="206" height="110" rx="14" />
        <text class="arch-zone-label" x="24" y="58">CLIENT / INTERNET</text>

        <!-- Zone: Platform, CI/CD, GitOps & IaC -->
        <rect class="arch-zone" x="12" y="166" width="206" height="404" rx="14" />
        <text class="arch-zone-label" x="24" y="186">PLATFORM · CI/CD · GITOPS</text>

        <!-- Zone: Data, Caching, Storage & DR -->
        <rect class="arch-zone" x="254" y="372" width="798" height="166" rx="14" />
        <text class="arch-zone-label" x="272" y="396">DATA, CACHING, OBJECT STORAGE &amp; DISASTER RECOVERY</text>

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
