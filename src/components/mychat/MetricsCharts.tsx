import { useState } from 'react';
import { Activity, Clock, Cpu, ShieldAlert } from 'lucide-react';

interface LatencyDatum {
  label: string;
  sub: string;
  seconds: number;
  color: string;
  note: string;
}

const LATENCY_DATA: LatencyDatum[] = [
  {
    label: 'Initial Cold Start',
    sub: 'curl #0 (HTTP 401)',
    seconds: 2.884,
    color: '#e11d48',
    note: 'DNS resolution + fresh TCP/TLS handshake + initial Cloudflare Tunnel stream setup.',
  },
  {
    label: 'Run 1 (Cold Series)',
    sub: 'curl #1 (HTTP 401)',
    seconds: 2.29,
    color: '#ea580c',
    note: 'TCP/TLS 3-way handshake round-trips via Cloudflare Edge PoP Singapore (SIN).',
  },
  {
    label: 'Warm Curl (Max)',
    sub: 'Runs 2–6 upper bound',
    seconds: 0.955,
    color: '#d97706',
    note: 'DNS cached; standalone curl still opens a new TCP/TLS socket per invocation.',
  },
  {
    label: 'Warm Curl (Avg)',
    sub: 'Runs 2–6 mean',
    seconds: 0.672,
    color: '#f59e0b',
    note: 'Average total response time across warm runs 2–6 at api.minhng.id.vn/api/auth/refresh.',
  },
  {
    label: 'Warm Curl (Min)',
    sub: 'Runs 2–6 best',
    seconds: 0.353,
    color: '#0284c7',
    note: 'Fastest standalone curl measurement through Cloudflare SIN QUIC tunnel.',
  },
  {
    label: 'In-App HTTP/2 Keep-Alive',
    sub: 'Persistent mobile socket',
    seconds: 0.15,
    color: '#059669',
    note: 'Eliminates repeated TLS handshakes inside the mobile app (real latency 100–200 ms).',
  },
  {
    label: 'MMKV Local-First UI',
    sub: 'Cold app launch render',
    seconds: 0.045,
    color: '#7c3aed',
    note: 'Instant local cache render (<50 ms) followed by background Delta Sync via WebSocket.',
  },
];

interface K6Point {
  minute: number;
  vus: number;
  k3sPods: number;
  awsTasks: number;
  cfWeight: string;
  stage: string;
}

const K6_TIMELINE: K6Point[] = [
  { minute: 0, vus: 0, k3sPods: 1, awsTasks: 0, cfWeight: '100 / 0', stage: 'Start' },
  { minute: 1, vus: 50, k3sPods: 1, awsTasks: 0, cfWeight: '100 / 0', stage: 'Warm-up (50 VUs)' },
  { minute: 4, vus: 200, k3sPods: 3, awsTasks: 0, cfWeight: '100 / 0', stage: 'Local K3s HPA (1→3 Pods)' },
  { minute: 7, vus: 450, k3sPods: 3, awsTasks: 2, cfWeight: '50 / 50', stage: 'CPU > 80% → AWS ECS Burst' },
  { minute: 9, vus: 600, k3sPods: 3, awsTasks: 2, cfWeight: '50 / 50', stage: 'Peak Load (600 VUs Hybrid)' },
  { minute: 12, vus: 600, k3sPods: 3, awsTasks: 2, cfWeight: '50 / 50', stage: 'Steady Hybrid State (p95 < 500ms)' },
  { minute: 14, vus: 0, k3sPods: 1, awsTasks: 0, cfWeight: '100 / 0', stage: 'Ramp-down → AWS Scale-to-Zero' },
];

const MEMORY_CAPS = [
  {
    name: 'MongoDB 8.0 Replica Set (rs0)',
    capLabel: '512 MiB (0.5 GB WiredTiger Cache)',
    mib: 512,
    color: '#d97706',
    extra: 'Host systemd · auth + keyFile chmod 400',
  },
  {
    name: 'K3s chat-backend Pod (Limit)',
    capLabel: '450 MiB RAM · 750m CPU (Req 256Mi / 250m)',
    mib: 450,
    color: '#059669',
    extra: 'HPA v2 triggers at 350 MiB / 70% CPU',
  },
  {
    name: 'cloudflared Tunnel (2× Replicas)',
    capLabel: '160 MiB total (2 × 80 MiB · 2 × 200m CPU)',
    mib: 160,
    color: '#ea580c',
    extra: 'Zero-downtime HA QUIC outbound tunnel',
  },
  {
    name: 'Redis 8.0.5 Pub/Sub Broker',
    capLabel: '64 MiB (maxmemory-policy allkeys-lru)',
    mib: 64,
    color: '#dc2626',
    extra: 'Host systemd · protected-mode + requirepass',
  },
];

const RTO_SLA_ITEMS = [
  { label: 'Planned Maintenance (Graceful Drain)', valueSec: 0, display: '≈ 0 s', color: '#059669' },
  { label: 'Data Loss Window (CDC Oplog RPO)', valueSec: 5, display: '< 5 s', color: '#7c3aed' },
  { label: 'Warm Standby Burst (1 AWS Task)', valueSec: 10, display: '< 10 s', color: '#0284c7' },
  { label: 'Cold Fargate Burst (<150MB Alpine)', valueSec: 20, display: '15–25 s', color: '#ea580c' },
  { label: 'Sudden Power/ISP Outage (Hard Failover)', valueSec: 30, display: '< 30 s', color: '#e11d48' },
];

export function MetricsCharts() {
  const [hoveredLatency, setHoveredLatency] = useState<LatencyDatum | null>(LATENCY_DATA[3]);
  const [selectedK6Idx, setSelectedK6Idx] = useState<number>(4);

  const maxLatency = 3.0;
  const maxMem = 550;
  const activeK6 = K6_TIMELINE[selectedK6Idx] ?? K6_TIMELINE[4];

  const chartW = 540;
  const chartH = 175;
  const padL = 56;
  const padT = 42;

  const toX = (min: number) => padL + (min / 14) * chartW;
  const toY = (vus: number) => padT + chartH - (vus / 650) * chartH;

  const vuPoints = K6_TIMELINE.map((p) => `${toX(p.minute).toFixed(1)},${toY(p.vus).toFixed(1)}`).join(' ');
  const vuArea = `${toX(0)},${padT + chartH} ${vuPoints} ${toX(14)},${padT + chartH}`;

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-orange-600">
          05 · Biểu đồ số liệu thực nghiệm &amp; Hiệu năng (Experimental Metrics &amp; Benchmarks)
        </p>
        <h3 className="mt-1 font-display text-2xl font-bold text-slate-950 sm:text-3xl">
          Đo lường độ trễ thực tế tại <span className="text-orange-600">api.minhng.id.vn</span>, tải
          k6 &amp; giới hạn tài nguyên
        </h3>
      </div>

      {/* ROW 1: Latency Chart + k6 Load Ramp Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Chart 1: Endpoint Latency Breakdown */}
        <div className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_12px_36px_-18px_rgba(15,23,42,0.08)] lg:col-span-6">
          <div>
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-orange-200 bg-orange-50 text-orange-600">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-display text-lg font-bold text-slate-950">
                    Độ trễ phản hồi thực nghiệm (time_total)
                  </h4>
                  <p className="font-mono text-[11px] text-slate-500">
                    Endpoint: /api/auth/refresh · Edge PoP SIN
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-700">
                Real Measurements
              </span>
            </div>

            <div className="space-y-2.5">
              {LATENCY_DATA.map((d) => {
                const widthPct = Math.max(4, (d.seconds / maxLatency) * 100);
                const isSelected = hoveredLatency?.label === d.label;
                return (
                  <button
                    key={d.label}
                    type="button"
                    onMouseEnter={() => setHoveredLatency(d)}
                    onFocus={() => setHoveredLatency(d)}
                    onClick={() => setHoveredLatency(d)}
                    className={`block w-full rounded-xl border p-2.5 text-left transition-all ${
                      isSelected
                        ? 'border-orange-300 bg-orange-50/50 shadow-sm'
                        : 'border-slate-200/80 bg-slate-50/50 hover:border-slate-300 hover:bg-white'
                    }`}
                  >
                    <div className="mb-1.5 flex items-baseline justify-between gap-2">
                      <div>
                        <span className="font-display text-xs font-bold text-slate-900 sm:text-sm">
                          {d.label}
                        </span>
                        <span className="ml-2 font-mono text-[10px] text-slate-500">{d.sub}</span>
                      </div>
                      <span className="font-mono text-xs font-bold" style={{ color: d.color }}>
                        {d.seconds < 0.2
                          ? `${Math.round(d.seconds * 1000)} ms`
                          : `${d.seconds.toFixed(3)} s`}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${widthPct}%`, backgroundColor: d.color }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 space-y-2.5 border-t border-slate-200 pt-4">
            {hoveredLatency && (
              <p className="text-xs leading-relaxed text-slate-700">
                <span className="font-bold text-orange-700">{hoveredLatency.label}:</span>{' '}
                {hoveredLatency.note}
              </p>
            )}
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-[11px] font-medium text-slate-700">
              T_total = T_DNS + T_TCP/TLS(Client↔SIN) + T_Tunnel(SIN↔qm-server) + T_Processing(Pod)
            </div>
          </div>
        </div>

        {/* Chart 2: k6 14-Minute Load Ramp & Hybrid Cloud Bursting */}
        <div className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_12px_36px_-18px_rgba(15,23,42,0.08)] lg:col-span-6">
          <div>
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-sky-600">
                  <Activity className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-display text-lg font-bold text-slate-950">
                    Biểu đồ tải Grafana k6 &amp; Cloud Bursting (0 → 600 VUs)
                  </h4>
                  <p className="font-mono text-[11px] text-slate-500">
                    Bấm từng mốc thời gian trên biểu đồ để xem trạng thái K3s + AWS
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 font-mono text-[10px] font-bold text-sky-700">
                SLA p95 &lt; 500ms
              </span>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-[#f8fafc] p-3">
              <svg
                viewBox="0 0 640 264"
                className="w-full"
                role="img"
                aria-label="k6 Load Test and Hybrid Cloud Bursting Chart"
              >
                <defs>
                  <linearGradient id="k6AreaLightGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ea580c" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#ea580c" stopOpacity="0.02" />
                  </linearGradient>
                </defs>

                {/* Bursting Zone Shaded Band (minute 4 -> 12) */}
                <rect
                  x={toX(4)}
                  y={padT - 12}
                  width={toX(12) - toX(4)}
                  height={chartH + 12}
                  rx="6"
                  fill="rgba(2, 132, 199, 0.08)"
                />
                <text
                  x={(toX(4) + toX(12)) / 2}
                  y={20}
                  textAnchor="middle"
                  fill="#0369a1"
                  fontFamily="monospace"
                  fontSize="10.5"
                  fontWeight="700"
                >
                  AWS ECS BURST ZONE (50/50 CLOUDFLARE LB)
                </text>

                {/* Horizontal Grid & Y Labels */}
                {[0, 200, 400, 600].map((v) => {
                  const y = toY(v);
                  return (
                    <g key={v}>
                      <line
                        x1={padL}
                        y1={y}
                        x2={padL + chartW}
                        y2={y}
                        stroke="#cbd5e1"
                        strokeDasharray="3 4"
                      />
                      <text
                        x={padL - 8}
                        y={y + 4}
                        textAnchor="end"
                        fill="#64748b"
                        fontFamily="monospace"
                        fontSize="10"
                        fontWeight="600"
                      >
                        {v}
                      </text>
                    </g>
                  );
                })}

                {/* X Axis Minute Labels */}
                {[0, 1, 4, 7, 9, 12, 14].map((m) => (
                  <text
                    key={m}
                    x={toX(m)}
                    y={padT + chartH + 20}
                    textAnchor="middle"
                    fill="#64748b"
                    fontFamily="monospace"
                    fontSize="10"
                    fontWeight="600"
                  >
                    {m}m
                  </text>
                ))}

                {/* VU Area & Line */}
                <polygon points={vuArea} fill="url(#k6AreaLightGrad)" />
                <polyline
                  points={vuPoints}
                  fill="none"
                  stroke="#ea580c"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />

                {/* Clickable Milestone Dots */}
                {K6_TIMELINE.map((pt, idx) => {
                  const cx = toX(pt.minute);
                  const cy = toY(pt.vus);
                  const isActive = idx === selectedK6Idx;
                  return (
                    <g
                      key={pt.minute}
                      onClick={() => setSelectedK6Idx(idx)}
                      onMouseEnter={() => setSelectedK6Idx(idx)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isActive ? 11 : 7}
                        fill="#ea580c"
                        fillOpacity={isActive ? 0.2 : 0}
                      />
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isActive ? 5.5 : 4}
                        fill={pt.awsTasks > 0 ? '#0284c7' : '#ea580c'}
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Selected k6 Stage Readout */}
          <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold text-orange-700">
                t = {activeK6.minute}m · {activeK6.stage}
              </span>
              <span className="font-mono text-xs text-slate-500">
                Thresholds: p(95)&lt;500ms · p(99)&lt;1000ms · err&lt;1%
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-white p-2.5 shadow-sm">
                <p className="font-mono text-[10px] font-semibold text-slate-500">VIRTUAL USERS</p>
                <p className="font-display text-lg font-bold text-slate-950">{activeK6.vus} VUs</p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-2.5">
                <p className="font-mono text-[10px] font-semibold text-slate-500">K3S PODS</p>
                <p className="font-display text-lg font-bold text-emerald-700">
                  {activeK6.k3sPods} Pods
                </p>
              </div>
              <div className="rounded-xl border border-sky-200 bg-sky-50/50 p-2.5">
                <p className="font-mono text-[10px] font-semibold text-slate-500">AWS ECS TASKS</p>
                <p className="font-display text-lg font-bold text-sky-700">
                  {activeK6.awsTasks} Tasks
                </p>
              </div>
              <div className="rounded-xl border border-orange-200 bg-orange-50/50 p-2.5">
                <p className="font-mono text-[10px] font-semibold text-slate-500">CF LB WEIGHT</p>
                <p className="font-display text-lg font-bold text-orange-700">
                  {activeK6.cfWeight}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ROW 2: Resource Capping on qm-server + RTO/SLA & Gradle Build Benchmarks */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Chart 3: Memory Capping Budget */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_12px_36px_-18px_rgba(15,23,42,0.08)] lg:col-span-6">
          <div className="mb-5 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <h4 className="font-display text-lg font-bold text-slate-950">
                Phân bổ &amp; Khóa cứng RAM trên qm-server (Chống OOM Killer)
              </h4>
              <p className="font-mono text-[11px] text-slate-500">
                Ubuntu 26.04.1 LTS · Disk 8.4% / 215.49 GB · Baseline RAM 27% · Swap 0%
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {MEMORY_CAPS.map((item) => {
              const pct = Math.max(8, (item.mib / maxMem) * 100);
              return (
                <div key={item.name}>
                  <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-display text-sm font-bold text-slate-900">
                      {item.name}
                    </span>
                    <span className="font-mono text-xs font-bold" style={{ color: item.color }}>
                      {item.capLabel}
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200/80">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${pct}%`, backgroundColor: item.color }}
                    />
                  </div>
                  <p className="mt-1 font-mono text-[10px] text-slate-500">{item.extra}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart 4: Failover RTO / RPO SLA & Android Gradle Build */}
        <div className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_12px_36px_-18px_rgba(15,23,42,0.08)] lg:col-span-6">
          <div>
            <div className="mb-5 flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-display text-lg font-bold text-slate-950">
                  Chỉ số RTO / RPO chuyển mạch &amp; Thời gian build Android APK
                </h4>
                <p className="font-mono text-[11px] text-slate-500">
                  Near-Zero Downtime Engineering SLA Targets
                </p>
              </div>
            </div>

            <div className="space-y-3.5">
              {RTO_SLA_ITEMS.map((item) => {
                const pct = item.valueSec === 0 ? 4 : Math.min(100, (item.valueSec / 35) * 100);
                return (
                  <div key={item.label}>
                    <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-slate-700">{item.label}</span>
                      <span className="font-mono font-bold" style={{ color: item.color }}>
                        {item.display}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: item.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Android Gradle Release Build Comparison */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Android Gradle Release Build Benchmark (Thực nghiệm)
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                <p className="font-mono text-[10px] font-bold text-amber-800">
                  assembleStagingRelease
                </p>
                <p className="mt-0.5 font-display text-xl font-bold text-slate-950">1m 30s (90s)</p>
                <p className="font-mono text-[10px] text-slate-600">com.mychat.staging</p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                <p className="font-mono text-[10px] font-bold text-emerald-800">
                  assembleProdRelease
                </p>
                <p className="mt-0.5 font-display text-xl font-bold text-slate-950">38s</p>
                <p className="font-mono text-[10px] text-slate-600">com.mychat (cached)</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
