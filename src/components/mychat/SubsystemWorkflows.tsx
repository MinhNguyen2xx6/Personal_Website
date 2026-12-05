import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

type WorkflowKey = 'zerotrust' | 'messaging' | 'bursting' | 'failover' | 'android';

interface WorkflowStep {
  step: string;
  actor: string;
  title: string;
  detail: string;
  metric?: string;
}

interface WorkflowDef {
  id: WorkflowKey;
  tabLabel: string;
  title: string;
  subtitle: string;
  nodes: { label: string; sub: string; color: string; bg: string }[];
  steps: WorkflowStep[];
}

const WORKFLOWS: WorkflowDef[] = [
  {
    id: 'zerotrust',
    tabLabel: '1. Zero-Trust Routing',
    title: 'Luồng định tuyến Zero-Trust không mở cổng & Sticky Session',
    subtitle:
      'Mọi request công cộng đều dừng TLS tại Cloudflare Edge PoP Singapore trước khi vào hầm QUIC.',
    nodes: [
      { label: 'Client App', sub: 'HTTPS / WSS', color: '#475569', bg: '#f8fafc' },
      { label: 'Cloudflare SIN', sub: 'TLS + WAF + H3', color: '#ea580c', bg: '#fff7ed' },
      { label: 'cloudflared ×2', sub: 'Outbound QUIC', color: '#059669', bg: '#ecfdf5' },
      { label: 'Traefik :80', sub: 'chat_affinity', color: '#0284c7', bg: '#f0f9ff' },
      { label: 'chat-backend', sub: 'Pod :5001', color: '#7c3aed', bg: '#f5f3ff' },
    ],
    steps: [
      {
        step: '01',
        actor: 'Client → Cloudflare Edge',
        title: 'TLS Termination & WAF Inspection tại PoP SIN',
        detail:
          'Yêu cầu tới api.minhng.id.vn dừng mã hóa tại điểm biên gần nhất (Singapore), qua bộ lọc WAF và hỗ trợ nâng cấp HTTP/3 (alt-svc: h3=":443").',
        metric: 'cf-ray: ...-SIN',
      },
      {
        step: '02',
        actor: 'Edge → cloudflared (×2)',
        title: 'Truyền tải ngược qua hầm mã hóa QUIC (UDP)',
        detail:
          '2 bản sao cloudflared chạy trong namespace chat-prod chủ động mở kết nối đi ra (outbound-only) tới region1 & region2, tự dự phòng HTTP/2 khi UDP bị chặn.',
        metric: '0 Open NAT Ports',
      },
      {
        step: '03',
        actor: 'Traefik Ingress',
        title: 'Gắn Sticky Cookie cho phiên bắt tay Socket.io',
        detail:
          'Traefik định tuyến vào chat-backend-svc (80 → 5001) và cấp cookie HttpOnly chat_affinity để các gói handshake Socket.io luôn rơi vào cùng 1 Pod.',
        metric: 'Set-Cookie: HttpOnly',
      },
      {
        step: '04',
        actor: 'chat-backend Pod',
        title: 'Xử lý API / Nâng cấp WebSocket & Phản hồi',
        detail:
          'Pod xác thực JWT / Refresh Token, truy vấn Host OS qua cầu nối cni0 (10.42.0.1) và trả phản hồi HTTP/2 200 (hoặc 101 Switching Protocols cho WS).',
        metric: '100–200ms Keep-Alive',
      },
    ],
  },
  {
    id: 'messaging',
    tabLabel: '2. Real-Time Pub/Sub',
    title: 'Luồng nhắn tin thời gian thực đa Pod & Local-First Optimistic UI',
    subtitle:
      'Kết hợp MMKV cục bộ (<50ms), MongoDB ACID Oplog và Redis Pub/Sub đồng bộ xuyên Pod & xuyên Cloud.',
    nodes: [
      { label: 'User A (MMKV)', sub: 'Optimistic <50ms', color: '#ea580c', bg: '#fff7ed' },
      { label: 'Pod 1 (qm-server)', sub: 'Socket.io WS', color: '#059669', bg: '#ecfdf5' },
      { label: 'MongoDB rs0', sub: 'ACID + Oplog', color: '#d97706', bg: '#fffbeb' },
      { label: 'Redis 8.0.5', sub: 'Pub/Sub Broker', color: '#dc2626', bg: '#fef2f2' },
      { label: 'Pod 2 / AWS Task', sub: 'Push User B / FCM', color: '#0284c7', bg: '#f0f9ff' },
    ],
    steps: [
      {
        step: '01',
        actor: 'Client A (Local-First)',
        title: 'Hiển thị tức thì qua MMKV & Optimistic UI',
        detail:
          'Khi mở app hoặc gửi tin, dữ liệu lịch sử đọc ngay từ bộ nhớ MMKV (<50ms) và tin nhắn mới hiển thị tức thì trước khi chờ xác nhận từ máy chủ.',
        metric: 'Render < 50ms',
      },
      {
        step: '02',
        actor: 'Pod 1 → MongoDB rs0',
        title: 'Ghi bền vững bằng Multi-Document ACID Transaction',
        detail:
          'Pod 1 ghi đồng thời bản ghi tin nhắn và cập nhật trạng thái hội thoại thông qua Oplog của Replica Set rs0 (cache capped 0.5 GB).',
        metric: 'CAP: CP Consistency',
      },
      {
        step: '03',
        actor: 'Pod 1 → Redis 8.0.5',
        title: 'Phát thanh sự kiện qua @socket.io/redis-adapter',
        detail:
          'Sự kiện tin nhắn mới, Typing, Read Receipt được publish lên Redis (64 MB, allkeys-lru) để phá vỡ cô lập RAM giữa các Pod.',
        metric: '100.125.110.94:6379',
      },
      {
        step: '04',
        actor: 'Pod 2 / AWS ECS → User B',
        title: 'Đẩy WS tức thì hoặc đánh thức qua FCM/APNs',
        detail:
          'Mọi Pod K3s và container AWS ECS (qua Tailscale VPN) nhận broadcast từ Redis và đẩy về User B ngay lập tức; nếu app đang ngủ nền thì gửi Push Notification.',
        metric: 'Cross-Cloud Sync',
      },
    ],
  },
  {
    id: 'bursting',
    tabLabel: '3. Cloud Bursting',
    title: 'Workflow tự động chia tải tràn đám mây sang AWS (CPU > 80% / RAM > 85%)',
    subtitle:
      'Chạy song song Active-Active khi Flash Crowd vượt quá giới hạn phần cứng vật lý qm-server.',
    nodes: [
      { label: 'Prometheus', sub: 'CPU>80% / 60s', color: '#ea580c', bg: '#fff7ed' },
      { label: 'Alertmanager', sub: 'HTTP Webhook', color: '#d97706', bg: '#fffbeb' },
      { label: 'AWS Lambda', sub: 'Exec < 2s', color: '#7c3aed', bg: '#f5f3ff' },
      { label: 'ECS Fargate ×2', sub: 'Boot 15–25s', color: '#0284c7', bg: '#f0f9ff' },
      { label: 'Cloudflare LB', sub: '100/0 → 50/50', color: '#059669', bg: '#ecfdf5' },
    ],
    steps: [
      {
        step: '01',
        actor: 'Prometheus (qm-server)',
        title: 'Phát hiện bão hòa HPA cục bộ & phần cứng',
        detail:
          'K3s HPA đã mở tối đa 3 Pods nhưng CPU toàn máy chủ vẫn >80% hoặc RAM >85% liên tục trong 60 giây (khóa cấp thêm Pod để bảo vệ MongoDB/Redis khỏi OOM).',
        metric: 'Threshold: 60s',
      },
      {
        step: '02',
        actor: 'Alertmanager → AWS Lambda',
        title: 'Bắn Webhook kích hoạt AWS ECS Scale-Out',
        detail:
          'Alertmanager gọi AWS API Gateway → Lambda. Trong <2 giây, Lambda gọi aws ecs update-service --desired-count 2 (Fargate Spot tiết kiệm 70%).',
        metric: 'Trigger < 2s',
      },
      {
        step: '03',
        actor: 'AWS ECS ↔ Tailscale VPN',
        title: 'Đồng bộ trạng thái xuyên đám mây về qm-server',
        detail:
          'Image node:22-alpine (<150 MB) khởi chạy trong 15–25s, kết nối ngược về Redis (:6379) và MongoDB rs0 (:27017) qua Tailscale Subnet Router.',
        metric: 'Boot 15–25s',
      },
      {
        step: '04',
        actor: 'AWS ALB → Cloudflare LB',
        title: 'San tải 50/50 (hoặc 30/70) tức thời tại Edge',
        detail:
          'Ngay khi AWS ALB báo /health Healthy, Lambda cập nhật trọng số Cloudflare Load Balancer từ 100/0 → 50/50 (không chờ DNS TTL).',
        metric: 'Zero TTL Delay',
      },
    ],
  },
  {
    id: 'failover',
    tabLabel: '4. Failover & Failback',
    title: 'Workflow Bảo trì chủ động (0s Downtime), Sự cố đột ngột & Hồi phục',
    subtitle:
      'Đảm bảo dịch vụ sống sót khi bảo trì nhân Linux, mất điện lưới hoặc đứt cáp quang ISP.',
    nodes: [
      { label: 'Dead-Man Switch', sub: '2× Fail (~20s)', color: '#e11d48', bg: '#fff1f2' },
      { label: 'AWS Lambda', sub: 'Switch DR DB', color: '#ea580c', bg: '#fff7ed' },
      { label: 'Cloud DR CDC', sub: 'RPO < 5s', color: '#7c3aed', bg: '#f5f3ff' },
      { label: 'Cloudflare LB', sub: '0% / 100% AWS', color: '#0284c7', bg: '#f0f9ff' },
      { label: 'Failback', sub: 'ECS → 0 ($0)', color: '#059669', bg: '#ecfdf5' },
    ],
    steps: [
      {
        step: '01',
        actor: 'Bảo trì chủ động (Graceful Drain)',
        title: 'Đóng chủ động với Downtime ≈ 0 giây',
        detail:
          'Bật AWS ECS (2 Tasks) → chuyển Cloudflare sang 0/100 AWS → chạy kubectl drain kích hoạt preStop: sleep 5 xả kết nối êm ái; App tự reconnect thẳng sang AWS.',
        metric: 'Downtime ≈ 0s',
      },
      {
        step: '02',
        actor: 'Sự cố đột ngột (External Check)',
        title: 'External Dead-Man Switch phát hiện mất kết nối',
        detail:
          'Khi qm-server mất điện/mạng, Prometheus cục bộ không gửi được alert. Cloudflare / Route 53 Health Check từ bên ngoài bắt 2 lần fail liên tiếp (~20s).',
        metric: 'Detect ~20s',
      },
      {
        step: '03',
        actor: 'Lambda + CDC Change Streams',
        title: 'Bật AWS ECS & chuyển sang CSDL dự phòng Cloud',
        detail:
          'Lambda khởi chạy ECS với chuỗi kết nối tới bản sao Cloud DB đã đồng bộ liên tục từ MongoDB Oplog (RPO <5s) và chuyển 100% tải sang AWS ALB.',
        metric: 'RTO < 30s · RPO < 5s',
      },
      {
        step: '04',
        actor: 'Failback & Cost Optimization',
        title: 'Đồng bộ ngược dữ liệu & Scale-in AWS về 0',
        detail:
          'Khi qm-server online trở lại: đồng bộ ngược delta từ Cloud → chuyển trọng số 50/50 → 100/0; CloudWatch Alarm tự đặt desiredCount = 0 sau 15 phút ổn định.',
        metric: 'Save 100% Compute',
      },
    ],
  },
  {
    id: 'android',
    tabLabel: '5. Android Isolation',
    title: 'Workflow phân tách Build-time Android Product Flavors',
    subtitle:
      'Loại bỏ hoàn toàn tệp .env thủ công và rủi ro lộ hạ tầng Staging khi dịch ngược APK.',
    nodes: [
      { label: 'build.gradle', sub: 'productFlavors', color: '#ea580c', bg: '#fff7ed' },
      { label: 'Gradle Build', sub: 'Staging & Prod', color: '#d97706', bg: '#fffbeb' },
      { label: 'Sandbox APKs', sub: '2 Bundle IDs', color: '#059669', bg: '#ecfdf5' },
      { label: 'constants.ts', sub: 'getBundleId()', color: '#0284c7', bg: '#f0f9ff' },
      { label: 'Target Cluster', sub: 'Render / K3s', color: '#7c3aed', bg: '#f5f3ff' },
    ],
    steps: [
      {
        step: '01',
        actor: 'android/app/build.gradle',
        title: 'Khai báo hai biến thể cứng staging & prod',
        detail:
          'Flavor staging gắn hậu tố applicationIdSuffix ".staging" (tên MyChat Staging); flavor prod giữ mã gói gốc com.mychat (tên MyChat).',
        metric: 'Build-Time Isolation',
      },
      {
        step: '02',
        actor: 'Gradle Release Compilation',
        title: 'Biên dịch hai tệp APK độc lập song song',
        detail:
          'Chạy assembleStagingRelease (1 phút 30 giây) và assembleProdRelease (38 giây), xuất 2 APK cài đặt song song trên cùng 1 điện thoại không xung đột token.',
        metric: '90s / 38s Build',
      },
      {
        step: '03',
        actor: 'TypeScript Runtime (constants.ts)',
        title: 'Tự động định tuyến API & WebSocket theo Bundle ID',
        detail:
          'react-native-device-info đọc DeviceInfo.getBundleId().endsWith(".staging") để chọn https://my-chat-yknz.onrender.com hoặc https://api.minhng.id.vn.',
        metric: 'Zero .env Leaks',
      },
      {
        step: '04',
        actor: 'Client Networking Layer',
        title: 'Kết nối HTTP/2 Keep-Alive & Socket.io Jitter',
        detail:
          'Tránh Waterfall API ở màn hình chờ, ưu tiên WebSocket transport trực tiếp với Exponential Backoff + Jitter để khởi động app nhanh và mượt.',
        metric: 'MMKV + Delta Sync',
      },
    ],
  },
];

export function SubsystemWorkflows() {
  const [activeKey, setActiveKey] = useState<WorkflowKey>('zerotrust');
  const active = WORKFLOWS.find((w) => w.id === activeKey) ?? WORKFLOWS[0];

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_12px_36px_-18px_rgba(15,23,42,0.08)] sm:p-8">
      <div className="mb-6">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-orange-600">
          03 · Workflow từng phân hệ (Per-Subsystem Workflows)
        </p>
        <h3 className="mt-1 font-display text-2xl font-bold text-slate-950">
          Luồng xử lý chi tiết theo từng thành phần trong hệ thống MyChat
        </h3>
      </div>

      {/* Tabs */}
      <div className="mb-7 flex flex-wrap gap-2">
        {WORKFLOWS.map((wf) => (
          <button
            key={wf.id}
            type="button"
            onClick={() => setActiveKey(wf.id)}
            className={cn(
              'rounded-full border px-4 py-2 text-xs font-semibold transition-all sm:text-sm',
              activeKey === wf.id
                ? 'border-orange-500 bg-orange-600 text-white shadow-sm'
                : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-950'
            )}
          >
            {wf.tabLabel}
          </button>
        ))}
      </div>

      {/* Active Workflow Header */}
      <div className="mb-6">
        <h4 className="font-display text-xl font-bold text-slate-900">{active.title}</h4>
        <p className="mt-1 text-sm text-slate-600">{active.subtitle}</p>
      </div>

      {/* Light Horizontal SVG Flow Strip */}
      <div className="mb-7 overflow-x-auto rounded-2xl border border-slate-200 bg-[#f8fafc] p-4">
        <svg viewBox="0 0 1000 116" className="mx-auto w-full min-w-[760px]" aria-hidden="true">
          {active.nodes.map((node, i) => {
            const x = 16 + i * 200;
            const isLast = i === active.nodes.length - 1;
            return (
              <g key={node.label}>
                <rect
                  x={x}
                  y={16}
                  width={164}
                  height={84}
                  rx={14}
                  fill={node.bg}
                  stroke={node.color}
                  strokeOpacity={0.75}
                  strokeWidth={1.6}
                />
                <text
                  x={x + 82}
                  y={42}
                  textAnchor="middle"
                  fill={node.color}
                  fontFamily="monospace"
                  fontSize="10"
                  fontWeight="700"
                >
                  STAGE 0{i + 1}
                </text>
                <text
                  x={x + 82}
                  y={64}
                  textAnchor="middle"
                  fill="#0f172a"
                  fontFamily="sans-serif"
                  fontSize="13"
                  fontWeight="700"
                >
                  {node.label}
                </text>
                <text
                  x={x + 82}
                  y={84}
                  textAnchor="middle"
                  fill="#475569"
                  fontFamily="monospace"
                  fontSize="10"
                >
                  {node.sub}
                </text>

                {!isLast && (
                  <>
                    <line
                      x1={x + 164}
                      y1={58}
                      x2={x + 194}
                      y2={58}
                      stroke="#ea580c"
                      strokeWidth="2.4"
                      className="svg-flow-animated"
                    />
                    <polygon points={`${x + 192},53 ${x + 200},58 ${x + 192},63`} fill="#ea580c" />
                  </>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* 4 Detailed Step Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {active.steps.map((s) => (
          <div
            key={s.step}
            className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 transition-colors hover:border-orange-300 hover:bg-white"
          >
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-100 font-mono text-xs font-bold text-orange-700">
                  {s.step}
                </span>
                <span className="font-mono text-[11px] font-medium text-slate-500">{s.actor}</span>
              </div>
              {s.metric && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                  {s.metric}
                </span>
              )}
            </div>
            <h5 className="font-display text-base font-bold text-slate-900">{s.title}</h5>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">{s.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
