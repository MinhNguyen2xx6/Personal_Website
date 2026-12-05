import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Github,
  Globe,
  Layers,
  Server,
} from 'lucide-react';
import { ArchitectureDiagram } from '@/components/mychat/ArchitectureDiagram';
import { MetricsCharts } from '@/components/mychat/MetricsCharts';
import { PipelinesSection } from '@/components/mychat/PipelinesSection';
import { SubsystemWorkflows } from '@/components/mychat/SubsystemWorkflows';
import { profile } from '@/data/profile';

interface MyChatProjectPageProps {
  onBackHome: () => void;
}

const OPERATIONAL_SCENARIOS = [
  {
    scenario: '1. Flash Crowd (Lưu lượng đột biến)',
    trigger: 'Giờ cao điểm / thông báo hàng loạt khiến kết nối tăng 5–10× trong vài phút.',
    response:
      'K3s HPA mở rộng 1 → 3 Pods; khi CPU qm-server > 80%, tự động bật AWS ECS và chia tải 50/50.',
    sla: 'Error < 1% · p95 < 500 ms · 0 tin nhắn rơi',
  },
  {
    scenario: '2. Bão hòa tài nguyên phần cứng',
    trigger: 'RAM qm-server chạm 85% do nhiều WebSocket và truy vấn lịch sử đồng thời.',
    response:
      'Khóa không cho K3s cấp thêm Pod vượt ngưỡng (bảo vệ MongoDB/Redis khỏi OOM); đẩy 70% kết nối mới sang AWS.',
    sla: 'qm-server RAM < 85% · 0 OOMKilled',
  },
  {
    scenario: '3. Bảo trì hoặc mất điện / đứt mạng',
    trigger: 'Cập nhật nhân Linux trên qm-server, mất điện lưới hoặc đứt cáp mạng ISP.',
    response:
      'Cloudflare Health Check chuyển 100% traffic sang AWS ALB; kích hoạt CSDL dự phòng Cloud (CDC) nếu mất DB gốc.',
    sla: 'Bảo trì: 0s downtime · Đột ngột: RTO < 30s',
  },
  {
    scenario: '4. Hồi phục sau sự cố (Failback)',
    trigger: 'Lưu lượng hạ về mức bình thường hoặc qm-server có điện/mạng trở lại.',
    response:
      'Đồng bộ ngược delta từ Cloud về qm-server; giảm trọng số 50/50 → 100/0; tắt AWS ECS về 0 sau 15 phút ổn định.',
    sla: 'Tiết kiệm 100% chi phí compute AWS ở trạng thái tĩnh',
  },
];

export function MyChatProjectPage({ onBackHome }: MyChatProjectPageProps) {
  return (
    <div
      className="relative min-h-screen bg-[#f8fafc] pb-24 text-slate-900 selection:bg-orange-200 selection:text-slate-950"
      style={{
        backgroundImage:
          'radial-gradient(circle at 18% 0%, rgba(249, 115, 22, 0.08) 0%, transparent 42%), radial-gradient(circle at 86% 6%, rgba(14, 165, 233, 0.07) 0%, transparent 38%), radial-gradient(#cbd5e1 1px, transparent 1px)',
        backgroundSize: '100% 100%, 100% 100%, 26px 26px',
      }}
    >
      {/* Top Floating Frosted-White Pill Navbar */}
      <header className="fixed inset-x-0 top-4 z-50 px-4">
        <nav
          aria-label="Project case study navigation"
          className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full border border-slate-200/90 bg-white/85 px-4 py-2.5 shadow-[0_8px_30px_rgba(15,23,42,0.08)] backdrop-blur-md sm:px-5"
        >
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onBackHome();
            }}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-orange-600" />
            <span>Back to Portfolio</span>
          </a>

          <div className="hidden items-center gap-1 md:flex">
            {[
              { href: '#overall', label: 'Tổng thể & Kiến trúc' },
              { href: '#workflows', label: 'Workflows' },
              { href: '#pipelines', label: 'Pipelines & K3s' },
              { href: '#metrics', label: 'Biểu đồ số liệu' },
              { href: '#scenarios', label: 'Ma trận SLA' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950"
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <a
              href="https://api.minhng.id.vn/health"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-mono text-[11px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 sm:inline-flex"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>api.minhng.id.vn</span>
            </a>
            <a
              href={profile.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition-colors hover:border-orange-300 hover:text-orange-600"
            >
              <Github className="h-4 w-4" />
            </a>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-5 pt-28 sm:px-8">
        {/* Executive Light Whitepaper Hero */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-12 rounded-3xl border border-slate-200/90 bg-white/95 p-7 shadow-[0_12px_40px_-16px_rgba(15,23,42,0.08)] sm:p-10"
        >
          <div className="mb-4 flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1 font-mono text-xs font-bold text-orange-700">
              <Layers className="h-3.5 w-3.5 text-orange-600" />
              <span>ARCHITECTURE CASE STUDY · UIT-VNUHCM</span>
            </span>
            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-xs font-medium text-slate-600">
              10/2026 — Present · Cloud &amp; DevOps Engineer
            </span>
          </div>

          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-5xl lg:leading-[1.1]">
            MyChat — Kiến trúc{' '}
            <span className="bg-gradient-to-r from-orange-600 to-amber-500 bg-clip-text text-transparent">
              Hybrid Cloud Tự Chủ (K3s + AWS)
            </span>{' '}
            cho Hệ thống Nhắn tin Thời gian thực
          </h1>

          <p className="mt-5 max-w-4xl text-sm leading-relaxed text-slate-600 sm:text-base sm:leading-7">
            Thiết kế, triển khai và tối ưu hóa hạ tầng Hybrid Cloud kết hợp cụm Kubernetes nhẹ{' '}
            <strong className="font-semibold text-slate-900">K3s</strong> tự chủ trên máy chủ vật lý{' '}
            <code className="whitespace-nowrap rounded-md border border-orange-200 bg-orange-50 px-1.5 py-0.5 font-mono text-xs font-semibold text-orange-700">
              qm-server
            </code>{' '}
            (Ubuntu 26.04.1 LTS), mạng Zero-Trust không mở cổng qua{' '}
            <strong className="font-semibold text-slate-900">Cloudflare Tunnel (QUIC)</strong>, đồng
            bộ WebSocket đa Pod bằng{' '}
            <strong className="font-semibold text-slate-900">Redis 8.0.5 Pub/Sub</strong> &amp;{' '}
            <strong className="font-semibold text-slate-900">MongoDB 8.0 Replica Set (rs0)</strong>{' '}
            qua <strong className="font-semibold text-slate-900">Tailscale VPN</strong>, tự động
            chia tải tràn đám mây (Cloud Bursting) &amp; Failover sang{' '}
            <strong className="font-semibold text-slate-900">AWS (ALB + ECS + Lambda)</strong> và
            kiểm thử chịu tải bằng{' '}
            <strong className="font-semibold text-slate-900">Grafana k6</strong>.
          </p>

          {/* 4 High-Contrast KPI Cards */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: 'BASELINE CLOUD COST',
                value: '$0 / mo',
                sub: '100% On-Prem K3s · AWS ECS desiredCount = 0',
                accent: 'text-emerald-600',
                border: 'border-emerald-200/80 bg-emerald-50/40',
              },
              {
                label: 'IN-APP LATENCY / WARM CURL',
                value: '100–200 ms',
                sub: 'Warm curl avg 0.672s · MMKV render < 50ms',
                accent: 'text-orange-600',
                border: 'border-orange-200/80 bg-orange-50/40',
              },
              {
                label: 'FAILOVER & DATA SLA',
                value: '0s / <30s',
                sub: '0s planned drain · <30s hard RTO · <5s CDC RPO',
                accent: 'text-sky-600',
                border: 'border-sky-200/80 bg-sky-50/40',
              },
              {
                label: 'K6 HYBRID STRESS TARGET',
                value: '600 VUs',
                sub: 'p95 < 500ms · error < 1% · 0 open NAT ports',
                accent: 'text-violet-600',
                border: 'border-violet-200/80 bg-violet-50/40',
              },
            ].map((kpi) => (
              <div key={kpi.label} className={`rounded-2xl border p-5 ${kpi.border}`}>
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {kpi.label}
                </p>
                <p className={`mt-1.5 font-display text-2xl font-bold sm:text-3xl ${kpi.accent}`}>
                  {kpi.value}
                </p>
                <p className="mt-1 text-xs leading-snug text-slate-600">{kpi.sub}</p>
              </div>
            ))}
          </div>
        </motion.section>

        {/* Section 1 & 2: Overall Model & Interactive System Architecture */}
        <section id="overall" className="scroll-mt-24">
          <ArchitectureDiagram />
        </section>

        {/* Section 3: Per-Subsystem Workflows */}
        <section id="workflows" className="mt-12 scroll-mt-24">
          <SubsystemWorkflows />
        </section>

        {/* Section 4: Pipelines, K3s Manifests & k6 Script */}
        <section id="pipelines" className="mt-12 scroll-mt-24">
          <PipelinesSection />
        </section>

        {/* Section 5: Real Experimental Data & Benchmark Charts */}
        <section id="metrics" className="mt-12 scroll-mt-24">
          <MetricsCharts />
        </section>

        {/* Section 6: Real-World 4-Scenario SLA Matrix */}
        <section id="scenarios" className="mt-12 scroll-mt-24">
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_12px_36px_-18px_rgba(15,23,42,0.08)] sm:p-8">
            <div className="mb-6">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-orange-600">
                06 · Ma trận kịch bản vận hành thực tế (Real-World SLA Matrix)
              </p>
              <h3 className="mt-1 font-display text-2xl font-bold text-slate-950">
                4 bài toán Production thực tế &amp; cơ chế tự phục hồi của hệ thống
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {OPERATIONAL_SCENARIOS.map((item) => (
                <div
                  key={item.scenario}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 transition-colors hover:border-orange-300 hover:bg-white"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-display text-base font-bold text-slate-900">
                      {item.scenario}
                    </h4>
                    <Server className="h-4 w-4 shrink-0 text-orange-600" />
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    <strong className="font-semibold text-slate-900">Tác nhân:</strong>{' '}
                    {item.trigger}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700">
                    <strong className="font-semibold text-orange-700">Phản ứng tự động:</strong>{' '}
                    {item.response}
                  </p>
                  <div className="mt-3.5 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    <span>{item.sla}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Footer CTA back to Portfolio & /learn */}
        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-8">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 rounded-full bg-orange-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-orange-500/20 transition-all hover:-translate-y-0.5 hover:bg-orange-500"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Quay về Portfolio chính</span>
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="https://api.minhng.id.vn/health"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
            >
              <Globe className="h-3.5 w-3.5 text-emerald-600" />
              <span>Live /health Endpoint</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href={profile.learnHubUrl}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-orange-300 hover:text-orange-600"
            >
              <BookOpen className="h-3.5 w-3.5 text-orange-600" />
              <span>DevOps Learning Hub (/learn)</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
