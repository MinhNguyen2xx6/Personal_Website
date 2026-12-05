import { useState } from 'react';
import { Check, Copy, FileCode2, GitBranch, Smartphone, Terminal } from 'lucide-react';

const K3S_MANIFESTS = [
  {
    file: '00-namespace.yaml',
    role: 'Namespace Isolation',
    details: 'Khởi tạo không gian tên cô lập chat-prod cho toàn bộ dịch vụ Production trên K3s.',
  },
  {
    file: '01-secret.yaml',
    role: 'Local Secrets (chmod 600)',
    details:
      'Lưu cục bộ tại ~/k8s-secrets/ (không commit Git): NODE_ENV=production, PORT=5001, MongoDB rs0 URI, JWT, Brevo API, REDIS_URL.',
  },
  {
    file: '02-deployment.yaml',
    role: 'Zero-Downtime RollingUpdate',
    details:
      'maxUnavailable: 0, maxSurge: 1 · 250m–750m CPU, 256Mi–450Mi RAM · readiness/liveness GET /health:5001 · preStop: sleep 5 (30s grace) · Prometheus /metrics.',
  },
  {
    file: '03-service.yaml',
    role: 'ClusterIP + Sticky Cookie',
    details:
      'Ánh xạ cổng 80 → 5001 và kích hoạt Traefik Sticky Session qua cookie HttpOnly chat_affinity.',
  },
  {
    file: '04-ingress.yaml',
    role: 'Traefik Ingress Routing',
    details:
      'ingressClassName: traefik định tuyến toàn bộ api.minhng.id.vn (Prefix /) vào chat-backend-svc.',
  },
  {
    file: '05-hpa.yaml',
    role: 'HorizontalPodAutoscaler v2',
    details:
      'Scale theo CPU 70% & RAM trung bình 350Mi, stabilizationWindowSeconds: 180 (mở 1 → 3 replicas cùng @socket.io/redis-adapter).',
  },
];

const K6_SCRIPT = `import http from 'k6/http';
import ws from 'k6/ws';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '1m', target: 50 },   // Warm-up
    { duration: '3m', target: 200 },  // K3s Local HPA (2-3 Pods)
    { duration: '5m', target: 600 },  // Overload qm-server -> AWS Cloud Bursting
    { duration: '3m', target: 600 },  // Hybrid 50/50 Steady State
    { duration: '2m', target: 0 },    // Ramp-down -> Scale-in AWS ECS to 0
  ],
  thresholds: {
    http_req_duration: ['p(95)<500', 'p(99)<1000'],
    http_req_failed: ['rate<0.01'],
  },
};

const BASE_URL = 'https://api.minhng.id.vn';

export default function () {
  const resHealth = http.get(\`\${BASE_URL}/health\`);
  check(resHealth, { 'health status 200': (r) => r.status === 200 });

  const wsUrl = 'wss://api.minhng.id.vn/socket.io/?EIO=4&transport=websocket';
  const resWs = ws.connect(wsUrl, {}, (socket) => {
    socket.on('open', () => {
      socket.send('40'); // Socket.io default namespace handshake
      socket.setInterval(() => socket.send('2'), 10000); // Engine.io ping
    });
    socket.setTimeout(() => socket.close(), 25000);
  });
  check(resWs, { 'ws connected (101)': (r) => r && r.status === 101 });
  sleep(1);
}`;

const PIPELINES = [
  {
    id: 'backend-cicd',
    icon: GitBranch,
    tag: 'CI/CD & ZERO-DOWNTIME K3S',
    title: 'Backend Delivery Pipeline (GitHub Actions → GHCR → K3s & AWS ECS)',
    color: '#ea580c',
    bgTint: 'bg-orange-50/60 border-orange-200/80',
    badgeTint: 'bg-orange-100 text-orange-700',
    stages: [
      { name: 'Git Push / PR', detail: 'Lint, typecheck & unit tests' },
      { name: 'Multi-Stage Docker', detail: 'node:22-alpine (< 150 MB)' },
      { name: 'Push GHCR', detail: 'ghcr.io/minhnguyen2xx6/my-chat' },
      { name: 'K3s RollingUpdate', detail: 'maxUnavailable: 0, maxSurge: 1' },
      { name: 'Probes + preStop', detail: '/health:5001 & sleep 5 drain' },
    ],
  },
  {
    id: 'android-release',
    icon: Smartphone,
    tag: 'MOBILE RELEASE PIPELINE',
    title: 'Android Dual-Flavor Build Pipeline (Gradle productFlavors)',
    color: '#059669',
    bgTint: 'bg-emerald-50/50 border-emerald-200/80',
    badgeTint: 'bg-emerald-100 text-emerald-700',
    stages: [
      { name: 'RN 0.76.5 + TS', detail: 'DeviceInfo.getBundleId()' },
      { name: 'build.gradle', detail: 'staging vs prod flavors' },
      { name: 'Staging APK (90s)', detail: 'com.mychat.staging → Render' },
      { name: 'Prod APK (38s)', detail: 'com.mychat → api.minhng.id.vn' },
      { name: 'Dual Sandbox', detail: 'Parallel install, zero token clash' },
    ],
  },
  {
    id: 'k6-benchmark',
    icon: Terminal,
    tag: 'LOAD & CHAOS PIPELINE',
    title: 'Grafana k6 4-Phase Verification Pipeline (External EC2 t3.medium)',
    color: '#0284c7',
    bgTint: 'bg-sky-50/50 border-sky-200/80',
    badgeTint: 'bg-sky-100 text-sky-700',
    stages: [
      { name: 'Phase 1 · Smoke', detail: '5 VUs / 1m · REST + WS check' },
      { name: 'Phase 2 · Load', detail: '0→100 VUs · K3s HPA 1→3 Pods' },
      { name: 'Phase 3 · Burst', detail: '100→600 VUs · AWS ECS + 50/50' },
      { name: 'Phase 4 · Chaos', detail: '200 VUs · Kill Tunnel → Measure RTO' },
      { name: 'Prom Remote-Write', detail: 'k6 → Prometheus → Grafana' },
    ],
  },
];

export function PipelinesSection() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(K6_SCRIPT);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be blocked
    }
  };

  return (
    <div className="space-y-8">
      {/* 3 Visual Pipelines */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_12px_36px_-18px_rgba(15,23,42,0.08)] sm:p-8">
        <div className="mb-7">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-orange-600">
            04 · Pipelines (CI/CD, Mobile Release &amp; k6 Load/Chaos)
          </p>
          <h3 className="mt-1 font-display text-2xl font-bold text-slate-950">
            Chuỗi tự động hóa triển khai, đóng gói đa biến thể &amp; kiểm thử chịu tải
          </h3>
        </div>

        <div className="space-y-6">
          {PIPELINES.map((pipe) => {
            const Icon = pipe.icon;
            return (
              <div key={pipe.id} className={`rounded-2xl border p-5 ${pipe.bgTint}`}>
                <div className="mb-4 flex flex-wrap items-center gap-3">
                  <span
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${pipe.badgeTint}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p
                      className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]"
                      style={{ color: pipe.color }}
                    >
                      {pipe.tag}
                    </p>
                    <h4 className="font-display text-base font-bold text-slate-900">
                      {pipe.title}
                    </h4>
                  </div>
                </div>

                {/* Horizontal 5-stage pipeline */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  {pipe.stages.map((st, idx) => (
                    <div
                      key={st.name}
                      className="relative flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-sm"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="font-mono text-[10px] font-bold"
                          style={{ color: pipe.color }}
                        >
                          0{idx + 1}
                        </span>
                        {idx < pipe.stages.length - 1 && (
                          <span className="hidden font-mono text-xs font-bold text-slate-400 lg:inline">
                            →
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 font-display text-sm font-bold text-slate-900">
                        {st.name}
                      </p>
                      <p className="mt-1 font-mono text-[11px] leading-snug text-slate-600">
                        {st.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Standardized 6 K3s Manifests + k6 Script */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* K3s Manifests Table */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_12px_36px_-18px_rgba(15,23,42,0.08)] lg:col-span-6">
          <div className="mb-5 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-orange-200 bg-orange-50 text-orange-600">
              <FileCode2 className="h-5 w-5" />
            </div>
            <div>
              <h4 className="font-display text-lg font-bold text-slate-950">
                Bộ 6 Manifest K3s chuẩn hóa (Helm v3.22.1)
              </h4>
              <p className="font-mono text-xs text-slate-500">Namespace: chat-prod</p>
            </div>
          </div>

          <div className="space-y-3">
            {K3S_MANIFESTS.map((m) => (
              <div
                key={m.file}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 transition-colors hover:border-orange-300 hover:bg-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <code className="rounded bg-orange-50 px-2 py-0.5 font-mono text-xs font-bold text-orange-700">
                    {m.file}
                  </code>
                  <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600">
                    {m.role}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{m.details}</p>
              </div>
            ))}
          </div>
        </div>

        {/* k6 Script Panel (Crisp dark editor window on light whitepaper) */}
        <div className="flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-slate-950 shadow-[0_12px_36px_-18px_rgba(15,23,42,0.2)] lg:col-span-6">
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-5 py-4">
            <div>
              <h4 className="font-display text-base font-bold text-white">
                Kịch bản k6 hỗn hợp (REST + Socket.io)
              </h4>
              <p className="font-mono text-[11px] text-slate-400">
                k6 run --out experimental-prometheus-rw loadtest_hybrid.js
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800 px-3 py-1.5 font-mono text-[11px] font-medium text-slate-200 transition-colors hover:border-orange-400 hover:text-white"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          <pre className="flex-1 overflow-x-auto p-5 font-mono text-[11.5px] leading-relaxed text-slate-200">
            <code>{K6_SCRIPT}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
