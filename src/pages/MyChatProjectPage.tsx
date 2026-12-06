import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Github,
  Globe,
  Layers,
  Menu,
  Server,
  X,
} from 'lucide-react';
import { LanguageToggle } from '@/components/LanguageToggle';
import { ArchitectureDiagram } from '@/components/mychat/ArchitectureDiagram';
import { MetricsCharts } from '@/components/mychat/MetricsCharts';
import { PipelinesSection } from '@/components/mychat/PipelinesSection';
import { SubsystemWorkflows } from '@/components/mychat/SubsystemWorkflows';
import { useLanguage, type LocalizedText } from '@/context/LanguageContext';
import { profile } from '@/data/profile';

interface MyChatProjectPageProps {
  onBackHome: () => void;
}

const OPERATIONAL_SCENARIOS: {
  scenario: LocalizedText;
  trigger: LocalizedText;
  response: LocalizedText;
  sla: LocalizedText;
}[] = [
  {
    scenario: {
      en: '1. Flash Crowd (Traffic Spike)',
      vi: '1. Flash Crowd (Lưu lượng đột biến)',
    },
    trigger: {
      en: 'Peak hours or mass notifications causing a 5–10× connection surge within minutes.',
      vi: 'Giờ cao điểm / thông báo hàng loạt khiến kết nối tăng 5–10× trong vài phút.',
    },
    response: {
      en: 'K3s HPA scales 1 → 3 Pods; when qm-server CPU exceeds 80%, AWS ECS auto-launches and Cloudflare splits traffic 50/50.',
      vi: 'K3s HPA mở rộng 1 → 3 Pods; khi CPU qm-server > 80%, tự động bật AWS ECS và chia tải 50/50.',
    },
    sla: {
      en: 'Error < 1% · p95 < 500 ms · Zero dropped messages',
      vi: 'Error < 1% · p95 < 500 ms · 0 tin nhắn rơi',
    },
  },
  {
    scenario: {
      en: '2. Hardware Resource Saturation',
      vi: '2. Bão hòa tài nguyên phần cứng',
    },
    trigger: {
      en: 'qm-server RAM approaches 85% under concurrent WebSocket sessions and chat history queries.',
      vi: 'RAM qm-server chạm 85% do nhiều WebSocket và truy vấn lịch sử đồng thời.',
    },
    response: {
      en: 'Caps local K3s Pod expansion to protect MongoDB/Redis from OOMKiller and offloads 70% of new connections to AWS.',
      vi: 'Khóa không cho K3s cấp thêm Pod vượt ngưỡng (bảo vệ MongoDB/Redis khỏi OOM); đẩy 70% kết nối mới sang AWS.',
    },
    sla: {
      en: 'qm-server RAM < 85% · 0 OOMKilled',
      vi: 'qm-server RAM < 85% · 0 OOMKilled',
    },
  },
  {
    scenario: {
      en: '3. Planned Maintenance or Power / ISP Outage',
      vi: '3. Bảo trì hoặc mất điện / đứt mạng',
    },
    trigger: {
      en: 'Linux kernel upgrades on qm-server, power outage, or residential fiber ISP cut.',
      vi: 'Cập nhật nhân Linux trên qm-server, mất điện lưới hoặc đứt cáp mạng ISP.',
    },
    response: {
      en: 'Cloudflare Health Check shifts 100% traffic to AWS ALB; switches to Cloud CDC replica if primary DB becomes unreachable.',
      vi: 'Cloudflare Health Check chuyển 100% traffic sang AWS ALB; kích hoạt CSDL dự phòng Cloud (CDC) nếu mất DB gốc.',
    },
    sla: {
      en: 'Maintenance: 0s downtime · Sudden outage: RTO < 30s',
      vi: 'Bảo trì: 0s downtime · Đột ngột: RTO < 30s',
    },
  },
  {
    scenario: {
      en: '4. Post-Incident Recovery (Failback)',
      vi: '4. Hồi phục sau sự cố (Failback)',
    },
    trigger: {
      en: 'Traffic returns to baseline or qm-server regains power and internet connectivity.',
      vi: 'Lưu lượng hạ về mức bình thường hoặc qm-server có điện/mạng trở lại.',
    },
    response: {
      en: 'Reverse-syncs Cloud delta writes back to qm-server; shifts weight 50/50 → 100/0; scales AWS ECS back to 0 after 15 mins idle.',
      vi: 'Đồng bộ ngược delta từ Cloud về qm-server; giảm trọng số 50/50 → 100/0; tắt AWS ECS về 0 sau 15 phút ổn định.',
    },
    sla: {
      en: '100% AWS compute savings at steady state',
      vi: 'Tiết kiệm 100% chi phí compute AWS ở trạng thái tĩnh',
    },
  },
];

export function MyChatProjectPage({ onBackHome }: MyChatProjectPageProps) {
  const { t, lang } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: '#overall', label: t({ en: 'Architecture', vi: 'Tổng thể & Kiến trúc' }) },
    { href: '#workflows', label: t({ en: 'Workflows', vi: 'Workflows' }) },
    { href: '#pipelines', label: t({ en: 'Pipelines & K3s', vi: 'Pipelines & K3s' }) },
    { href: '#metrics', label: t({ en: 'Metrics', vi: 'Biểu đồ số liệu' }) },
    { href: '#scenarios', label: t({ en: 'SLA Matrix', vi: 'Ma trận SLA' }) },
  ];

  return (
    <div
      className="relative min-h-screen overflow-x-hidden bg-[#f8fafc] pb-20 text-slate-900 selection:bg-orange-200 selection:text-slate-950 sm:pb-24"
      style={{
        backgroundImage:
          'radial-gradient(circle at 18% 0%, rgba(249, 115, 22, 0.08) 0%, transparent 42%), radial-gradient(circle at 86% 6%, rgba(14, 165, 233, 0.07) 0%, transparent 38%), radial-gradient(#cbd5e1 1px, transparent 1px)',
        backgroundSize: '100% 100%, 100% 100%, 26px 26px',
      }}
    >
      {/* Top Floating Frosted-White Pill Navbar */}
      <header className="fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-4">
        <nav
          aria-label="Project case study navigation"
          className="mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-full border border-slate-200/90 bg-white/90 px-3 py-2 shadow-[0_8px_30px_rgba(15,23,42,0.08)] backdrop-blur-md sm:px-5 sm:py-2.5"
        >
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onBackHome();
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700 sm:gap-2 sm:px-3.5"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-orange-600" />
            <span className="hidden sm:inline">
              {t({ en: 'Back to Portfolio', vi: 'Về Portfolio' })}
            </span>
            <span className="sm:hidden">{t({ en: 'Back', vi: 'Quay lại' })}</span>
          </a>

          {/* Desktop Jump Links */}
          <div className="hidden items-center gap-1 lg:flex">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950"
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <LanguageToggle variant="light" />

            <a
              href="https://api.minhng.id.vn/health"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-mono text-[11px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 md:inline-flex"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>api.minhng.id.vn</span>
            </a>

            <a
              href={profile.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="hidden h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition-colors hover:border-orange-300 hover:text-orange-600 sm:flex"
            >
              <Github className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle section menu"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:border-orange-300 hover:text-orange-600 lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </nav>

        {/* Mobile / Tablet Section Jump Dropdown */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className="mx-auto mt-2 max-w-6xl rounded-3xl border border-slate-200 bg-white/95 p-3 shadow-xl backdrop-blur-xl lg:hidden"
            >
              <div className="flex flex-col gap-1">
                {navLinks.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-2xl px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-orange-50 hover:text-orange-700"
                  >
                    {item.label}
                  </a>
                ))}
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-2 pt-3">
                  <a
                    href="https://api.minhng.id.vn/health"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-mono text-[11px] font-semibold text-emerald-700"
                  >
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span>api.minhng.id.vn</span>
                  </a>
                  <a
                    href={profile.socials.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    <Github className="h-3.5 w-3.5" />
                    <span>GitHub</span>
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 pt-24 sm:px-8 sm:pt-28">
        {/* Executive Light Whitepaper Hero */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10 rounded-3xl border border-slate-200/90 bg-white/95 p-5 shadow-[0_12px_40px_-16px_rgba(15,23,42,0.08)] sm:mb-12 sm:p-10"
        >
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 font-mono text-[11px] font-bold text-orange-700 sm:px-3.5 sm:text-xs">
              <Layers className="h-3.5 w-3.5 text-orange-600" />
              <span>ARCHITECTURE CASE STUDY · UIT-VNUHCM</span>
            </span>
            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-[11px] font-medium text-slate-600 sm:text-xs">
              {t({
                en: '10/2026 — Present · Cloud & DevOps Engineer',
                vi: '10/2026 — Hiện tại · Kỹ sư Cloud & DevOps',
              })}
            </span>
          </div>

          <h1 className="font-display text-2xl font-bold leading-[1.16] tracking-tight text-slate-950 sm:text-4xl lg:text-5xl lg:leading-[1.1]">
            {lang === 'vi' ? (
              <>
                MyChat — Kiến trúc{' '}
                <span className="bg-gradient-to-r from-orange-600 to-amber-500 bg-clip-text text-transparent">
                  Hybrid Cloud Tự Chủ (K3s + AWS)
                </span>{' '}
                cho Hệ thống Nhắn tin Thời gian thực
              </>
            ) : (
              <>
                MyChat —{' '}
                <span className="bg-gradient-to-r from-orange-600 to-amber-500 bg-clip-text text-transparent">
                  Self-Hosted Hybrid Cloud (K3s + AWS)
                </span>{' '}
                Architecture for Real-Time Messaging
              </>
            )}
          </h1>

          <p className="mt-4 max-w-4xl text-sm leading-relaxed text-slate-600 sm:mt-5 sm:text-base sm:leading-7">
            {lang === 'vi' ? (
              <>
                Thiết kế, triển khai và tối ưu hóa hạ tầng Hybrid Cloud kết hợp cụm Kubernetes nhẹ{' '}
                <strong className="font-semibold text-slate-900">K3s</strong> tự chủ trên máy chủ
                vật lý{' '}
                <code className="whitespace-nowrap rounded-md border border-orange-200 bg-orange-50 px-1.5 py-0.5 font-mono text-xs font-semibold text-orange-700">
                  qm-server
                </code>{' '}
                (Ubuntu 26.04.1 LTS), mạng Zero-Trust không mở cổng qua{' '}
                <strong className="font-semibold text-slate-900">Cloudflare Tunnel (QUIC)</strong>,
                đồng bộ WebSocket đa Pod bằng{' '}
                <strong className="font-semibold text-slate-900">Redis 8.0.5 Pub/Sub</strong> &amp;{' '}
                <strong className="font-semibold text-slate-900">
                  MongoDB 8.0 Replica Set (rs0)
                </strong>{' '}
                qua <strong className="font-semibold text-slate-900">Tailscale VPN</strong>, tự động
                chia tải tràn đám mây (Cloud Bursting) &amp; Failover sang{' '}
                <strong className="font-semibold text-slate-900">AWS (ALB + ECS + Lambda)</strong>{' '}
                và kiểm thử chịu tải bằng{' '}
                <strong className="font-semibold text-slate-900">Grafana k6</strong>.
              </>
            ) : (
              <>
                Designed, deployed, and benchmarked a self-hosted Hybrid Cloud architecture pairing
                lightweight <strong className="font-semibold text-slate-900">K3s</strong> on
                bare-metal{' '}
                <code className="whitespace-nowrap rounded-md border border-orange-200 bg-orange-50 px-1.5 py-0.5 font-mono text-xs font-semibold text-orange-700">
                  qm-server
                </code>{' '}
                (Ubuntu 26.04.1 LTS), zero-open-port networking via{' '}
                <strong className="font-semibold text-slate-900">Cloudflare Tunnel (QUIC)</strong>,
                multi-pod WebSocket synchronization with{' '}
                <strong className="font-semibold text-slate-900">Redis 8.0.5 Pub/Sub</strong> &amp;{' '}
                <strong className="font-semibold text-slate-900">
                  MongoDB 8.0 Replica Set (rs0)
                </strong>{' '}
                over <strong className="font-semibold text-slate-900">Tailscale VPN</strong>,
                automated Cloud Bursting &amp; Failover to{' '}
                <strong className="font-semibold text-slate-900">AWS (ALB + ECS + Lambda)</strong>,
                and end-to-end stress &amp; chaos benchmarking with{' '}
                <strong className="font-semibold text-slate-900">Grafana k6</strong>.
              </>
            )}
          </p>

          {/* 4 High-Contrast KPI Cards */}
          <div className="mt-7 grid grid-cols-1 gap-3.5 sm:mt-8 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
            {[
              {
                label: t({ en: 'BASELINE CLOUD COST', vi: 'CHI PHÍ CLOUD NỀN' }),
                value: '$0 / mo',
                sub: t({
                  en: '100% On-Prem K3s · AWS ECS desiredCount = 0',
                  vi: '100% On-Prem K3s · AWS ECS desiredCount = 0',
                }),
                accent: 'text-emerald-600',
                border: 'border-emerald-200/80 bg-emerald-50/40',
              },
              {
                label: t({ en: 'IN-APP LATENCY / WARM CURL', vi: 'ĐỘ TRỄ APP / WARM CURL' }),
                value: '100–200 ms',
                sub: t({
                  en: 'Warm curl avg 0.672s · MMKV render < 50ms',
                  vi: 'Warm curl TB 0.672s · MMKV < 50ms',
                }),
                accent: 'text-orange-600',
                border: 'border-orange-200/80 bg-orange-50/40',
              },
              {
                label: t({ en: 'FAILOVER & DATA SLA', vi: 'SLA CHUYỂN MẠCH & DỮ LIỆU' }),
                value: '0s / <30s',
                sub: t({
                  en: '0s planned drain · <30s hard RTO · <5s CDC RPO',
                  vi: '0s bảo trì · <30s RTO đột ngột · <5s CDC RPO',
                }),
                accent: 'text-sky-600',
                border: 'border-sky-200/80 bg-sky-50/40',
              },
              {
                label: t({ en: 'K6 HYBRID STRESS TARGET', vi: 'MỤC TIÊU TẢI K6 HYBRID' }),
                value: '600 VUs',
                sub: t({
                  en: 'p95 < 500ms · error < 1% · 0 open NAT ports',
                  vi: 'p95 < 500ms · lỗi < 1% · 0 cổng NAT mở',
                }),
                accent: 'text-violet-600',
                border: 'border-violet-200/80 bg-violet-50/40',
              },
            ].map((kpi) => (
              <div key={kpi.label} className={`rounded-2xl border p-4 sm:p-5 ${kpi.border}`}>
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
        <section id="workflows" className="mt-10 scroll-mt-24 sm:mt-12">
          <SubsystemWorkflows />
        </section>

        {/* Section 4: Pipelines, K3s Manifests & k6 Script */}
        <section id="pipelines" className="mt-10 scroll-mt-24 sm:mt-12">
          <PipelinesSection />
        </section>

        {/* Section 5: Real Experimental Data & Benchmark Charts */}
        <section id="metrics" className="mt-10 scroll-mt-24 sm:mt-12">
          <MetricsCharts />
        </section>

        {/* Section 6: Real-World 4-Scenario SLA Matrix */}
        <section id="scenarios" className="mt-10 scroll-mt-24 sm:mt-12">
          <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_12px_36px_-18px_rgba(15,23,42,0.08)] sm:p-8">
            <div className="mb-6">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-orange-600">
                {t({
                  en: '06 · Real-World Operational SLA Matrix',
                  vi: '06 · Ma trận kịch bản vận hành thực tế (SLA Matrix)',
                })}
              </p>
              <h3 className="mt-1 font-display text-xl font-bold text-slate-950 sm:text-2xl">
                {t({
                  en: '4 Production Scenarios & Automated Self-Healing Responses',
                  vi: '4 bài toán Production thực tế & cơ chế tự phục hồi của hệ thống',
                })}
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {OPERATIONAL_SCENARIOS.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition-colors hover:border-orange-300 hover:bg-white sm:p-5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-display text-base font-bold text-slate-900">
                      {t(item.scenario)}
                    </h4>
                    <Server className="h-4 w-4 shrink-0 text-orange-600" />
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    <strong className="font-semibold text-slate-900">
                      {t({ en: 'Trigger:', vi: 'Tác nhân:' })}
                    </strong>{' '}
                    {t(item.trigger)}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700">
                    <strong className="font-semibold text-orange-700">
                      {t({ en: 'Automated Response:', vi: 'Phản ứng tự động:' })}
                    </strong>{' '}
                    {t(item.response)}
                  </p>
                  <div className="mt-3.5 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{t(item.sla)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Footer CTA back to Portfolio & /learn */}
        <div className="mt-12 flex flex-col gap-4 border-t border-slate-200 pt-8 sm:mt-14 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-orange-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-orange-500/20 transition-all hover:-translate-y-0.5 hover:bg-orange-500 sm:w-auto"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t({ en: 'Back to Main Portfolio', vi: 'Quay về Portfolio chính' })}</span>
          </button>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <a
              href="https://api.minhng.id.vn/health"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
            >
              <Globe className="h-3.5 w-3.5 text-emerald-600" />
              <span>{t({ en: 'Live /health Endpoint', vi: 'API /health trực tiếp' })}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href={profile.learnHubUrl}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-orange-300 hover:text-orange-600"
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
