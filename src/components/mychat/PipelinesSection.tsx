import { useState } from 'react';
import { Check, Copy, FileCode2, GitBranch, Smartphone, Terminal } from 'lucide-react';
import { useLanguage, type LocalizedText } from '@/context/LanguageContext';

const K3S_MANIFESTS: { file: string; role: string; details: LocalizedText }[] = [
  {
    file: '00-namespace.yaml',
    role: 'Namespace Isolation',
    details: {
      en: 'Creates an isolated chat-prod namespace for all Production services running inside K3s.',
      vi: 'Khởi tạo không gian tên cô lập chat-prod cho toàn bộ dịch vụ Production trên K3s.',
    },
  },
  {
    file: '01-secret.yaml',
    role: 'Local Secrets (chmod 600)',
    details: {
      en: 'Stored strictly locally at ~/k8s-secrets/ (never committed to Git): NODE_ENV, PORT=5001, MongoDB rs0 URI, JWT, Brevo API, REDIS_URL.',
      vi: 'Lưu cục bộ tại ~/k8s-secrets/ (không commit Git): NODE_ENV=production, PORT=5001, MongoDB rs0 URI, JWT, Brevo API, REDIS_URL.',
    },
  },
  {
    file: '02-deployment.yaml',
    role: 'Zero-Downtime RollingUpdate',
    details: {
      en: 'maxUnavailable: 0, maxSurge: 1 · 250m–750m CPU, 256Mi–450Mi RAM · readiness/liveness GET /health:5001 · preStop: sleep 5 (30s grace) · Prometheus /metrics.',
      vi: 'maxUnavailable: 0, maxSurge: 1 · 250m–750m CPU, 256Mi–450Mi RAM · readiness/liveness GET /health:5001 · preStop: sleep 5 (30s grace) · Prometheus /metrics.',
    },
  },
  {
    file: '03-service.yaml',
    role: 'ClusterIP + Sticky Cookie',
    details: {
      en: 'Maps ClusterIP port 80 → 5001 and activates Traefik Sticky Session via HttpOnly cookie chat_affinity.',
      vi: 'Ánh xạ cổng 80 → 5001 và kích hoạt Traefik Sticky Session qua cookie HttpOnly chat_affinity.',
    },
  },
  {
    file: '04-ingress.yaml',
    role: 'Traefik Ingress Routing',
    details: {
      en: 'ingressClassName: traefik routes all api.minhng.id.vn (Prefix /) traffic into chat-backend-svc.',
      vi: 'ingressClassName: traefik định tuyến toàn bộ api.minhng.id.vn (Prefix /) vào chat-backend-svc.',
    },
  },
  {
    file: '05-hpa.yaml',
    role: 'HorizontalPodAutoscaler v2',
    details: {
      en: 'Autoscales on 70% CPU & 350Mi avg RAM, stabilizationWindowSeconds: 180 (scales 1 → 3 replicas with @socket.io/redis-adapter).',
      vi: 'Scale theo CPU 70% & RAM trung bình 350Mi, stabilizationWindowSeconds: 180 (mở 1 → 3 replicas cùng @socket.io/redis-adapter).',
    },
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

const PIPELINES: {
  id: string;
  icon: typeof GitBranch;
  tag: LocalizedText;
  title: LocalizedText;
  color: string;
  bgTint: string;
  badgeTint: string;
  stages: { name: string; detail: LocalizedText }[];
}[] = [
  {
    id: 'backend-cicd',
    icon: GitBranch,
    tag: { en: 'CI/CD & ZERO-DOWNTIME K3S', vi: 'CI/CD & K3S KHÔNG GIÁN ĐOẠN' },
    title: {
      en: 'Backend Delivery Pipeline (GitHub Actions → GHCR → K3s & AWS ECS)',
      vi: 'Pipeline triển khai Backend (GitHub Actions → GHCR → K3s & AWS ECS)',
    },
    color: '#ea580c',
    bgTint: 'bg-orange-50/60 border-orange-200/80',
    badgeTint: 'bg-orange-100 text-orange-700',
    stages: [
      { name: 'Git Push / PR', detail: { en: 'Lint, typecheck & unit tests', vi: 'Lint, typecheck & unit tests' } },
      { name: 'Multi-Stage Docker', detail: { en: 'node:22-alpine (< 150 MB)', vi: 'node:22-alpine (< 150 MB)' } },
      { name: 'Push GHCR', detail: { en: 'ghcr.io/minhnguyen2xx6/my-chat', vi: 'ghcr.io/minhnguyen2xx6/my-chat' } },
      { name: 'K3s RollingUpdate', detail: { en: 'maxUnavailable: 0, maxSurge: 1', vi: 'maxUnavailable: 0, maxSurge: 1' } },
      { name: 'Probes + preStop', detail: { en: '/health:5001 & sleep 5 drain', vi: '/health:5001 & xả kết nối 5s' } },
    ],
  },
  {
    id: 'android-release',
    icon: Smartphone,
    tag: { en: 'MOBILE RELEASE PIPELINE', vi: 'PIPELINE PHÁT HÀNH DI ĐỘNG' },
    title: {
      en: 'Android Dual-Flavor Build Pipeline (Gradle productFlavors)',
      vi: 'Pipeline biên dịch Android đa biến thể (Gradle productFlavors)',
    },
    color: '#059669',
    bgTint: 'bg-emerald-50/50 border-emerald-200/80',
    badgeTint: 'bg-emerald-100 text-emerald-700',
    stages: [
      { name: 'RN 0.76.5 + TS', detail: { en: 'DeviceInfo.getBundleId()', vi: 'DeviceInfo.getBundleId()' } },
      { name: 'build.gradle', detail: { en: 'staging vs prod flavors', vi: 'Biến thể staging vs prod' } },
      { name: 'Staging APK (90s)', detail: { en: 'com.mychat.staging → Render', vi: 'com.mychat.staging → Render' } },
      { name: 'Prod APK (38s)', detail: { en: 'com.mychat → api.minhng.id.vn', vi: 'com.mychat → api.minhng.id.vn' } },
      { name: 'Dual Sandbox', detail: { en: 'Parallel install, zero clash', vi: 'Cài song song, không xung đột' } },
    ],
  },
  {
    id: 'k6-benchmark',
    icon: Terminal,
    tag: { en: 'LOAD & CHAOS PIPELINE', vi: 'PIPELINE KIỂM THỬ TẢI & CHAOS' },
    title: {
      en: 'Grafana k6 4-Phase Verification Pipeline (External EC2 t3.medium)',
      vi: 'Pipeline kiểm thử Grafana k6 4 giai đoạn (EC2 t3.medium độc lập)',
    },
    color: '#0284c7',
    bgTint: 'bg-sky-50/50 border-sky-200/80',
    badgeTint: 'bg-sky-100 text-sky-700',
    stages: [
      { name: 'Phase 1 · Smoke', detail: { en: '5 VUs / 1m · REST + WS check', vi: '5 VUs / 1p · Kiểm tra REST + WS' } },
      { name: 'Phase 2 · Load', detail: { en: '0→100 VUs · K3s HPA 1→3 Pods', vi: '0→100 VUs · K3s HPA 1→3 Pods' } },
      { name: 'Phase 3 · Burst', detail: { en: '100→600 VUs · AWS ECS + 50/50', vi: '100→600 VUs · AWS ECS + 50/50' } },
      { name: 'Phase 4 · Chaos', detail: { en: '200 VUs · Kill Tunnel → RTO', vi: '200 VUs · Ngắt Tunnel → Đo RTO' } },
      { name: 'Prom Remote-Write', detail: { en: 'k6 → Prometheus → Grafana', vi: 'k6 → Prometheus → Grafana' } },
    ],
  },
];

export function PipelinesSection() {
  const { t } = useLanguage();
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
      <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_12px_36px_-18px_rgba(15,23,42,0.08)] sm:p-8">
        <div className="mb-6 sm:mb-7">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-orange-600">
            {t({
              en: '04 · Automated Pipelines (CI/CD, Mobile Release & k6)',
              vi: '04 · Pipelines (CI/CD, Phát hành Mobile & Kiểm thử k6)',
            })}
          </p>
          <h3 className="mt-1 font-display text-xl font-bold text-slate-950 sm:text-2xl">
            {t({
              en: 'End-to-end delivery automation, multi-flavor builds & stress verification',
              vi: 'Chuỗi tự động hóa triển khai, đóng gói đa biến thể & kiểm thử chịu tải',
            })}
          </h3>
        </div>

        <div className="space-y-5 sm:space-y-6">
          {PIPELINES.map((pipe) => {
            const Icon = pipe.icon;
            return (
              <div key={pipe.id} className={`rounded-2xl border p-4 sm:p-5 ${pipe.bgTint}`}>
                <div className="mb-4 flex items-start gap-3">
                  <span
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${pipe.badgeTint}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p
                      className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]"
                      style={{ color: pipe.color }}
                    >
                      {t(pipe.tag)}
                    </p>
                    <h4 className="font-display text-sm font-bold text-slate-900 sm:text-base">
                      {t(pipe.title)}
                    </h4>
                  </div>
                </div>

                {/* Responsive 5-stage pipeline */}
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
                        {t(st.detail)}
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
        <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_12px_36px_-18px_rgba(15,23,42,0.08)] sm:p-6 lg:col-span-6">
          <div className="mb-5 flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-orange-200 bg-orange-50 text-orange-600">
              <FileCode2 className="h-5 w-5" />
            </div>
            <div>
              <h4 className="font-display text-base font-bold text-slate-950 sm:text-lg">
                {t({
                  en: '6 Standardized K3s Manifests (Helm v3.22.1)',
                  vi: 'Bộ 6 Manifest K3s chuẩn hóa (Helm v3.22.1)',
                })}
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
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{t(m.details)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* k6 Script Panel */}
        <div className="flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-slate-950 shadow-[0_12px_36px_-18px_rgba(15,23,42,0.2)] lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-4 py-3.5 sm:px-5 sm:py-4">
            <div className="min-w-0">
              <h4 className="font-display text-sm font-bold text-white sm:text-base">
                {t({
                  en: 'Mixed k6 Benchmark Script (REST + Socket.io)',
                  vi: 'Kịch bản k6 hỗn hợp (REST + Socket.io)',
                })}
              </h4>
              <p className="truncate font-mono text-[10px] text-slate-400 sm:text-[11px]">
                k6 run --out experimental-prometheus-rw loadtest_hybrid.js
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800 px-3 py-1.5 font-mono text-[11px] font-medium text-slate-200 transition-colors hover:border-orange-400 hover:text-white"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span>{t({ en: 'Copied', vi: 'Đã chép' })}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>{t({ en: 'Copy', vi: 'Sao chép' })}</span>
                </>
              )}
            </button>
          </div>

          <pre className="flex-1 overflow-x-auto p-4 font-mono text-[11px] leading-relaxed text-slate-200 sm:p-5 sm:text-[11.5px]">
            <code>{K6_SCRIPT}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
