import { useState } from 'react';
import { CheckCircle2, MoveHorizontal } from 'lucide-react';
import { useLanguage, type LocalizedText } from '@/context/LanguageContext';
import { cn } from '@/lib/utils';

type WorkflowKey = 'zerotrust' | 'messaging' | 'bursting' | 'failover' | 'android';

interface WorkflowStep {
  step: string;
  actor: string;
  title: LocalizedText;
  detail: LocalizedText;
  metric?: string;
}

interface WorkflowDef {
  id: WorkflowKey;
  tabLabel: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  nodes: { label: string; sub: string; color: string; bg: string }[];
  steps: WorkflowStep[];
}

const WORKFLOWS: WorkflowDef[] = [
  {
    id: 'zerotrust',
    tabLabel: { en: '1. Zero-Trust Routing', vi: '1. Định tuyến Zero-Trust' },
    title: {
      en: 'Zero-Open-Port Inbound Routing & Sticky Session Flow',
      vi: 'Luồng định tuyến Zero-Trust không mở cổng & Sticky Session',
    },
    subtitle: {
      en: 'Every public request terminates TLS at Cloudflare Edge PoP Singapore before entering the outbound QUIC tunnel.',
      vi: 'Mọi request công cộng đều dừng TLS tại Cloudflare Edge PoP Singapore trước khi vào hầm QUIC.',
    },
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
        title: {
          en: 'TLS Termination & WAF Inspection at PoP SIN',
          vi: 'Dừng TLS & lọc WAF tại điểm biên Singapore (SIN)',
        },
        detail: {
          en: 'Requests to api.minhng.id.vn terminate TLS at the nearest Cloudflare PoP, pass through WAF rules, and advertise HTTP/3 upgrade (alt-svc: h3=":443").',
          vi: 'Yêu cầu tới api.minhng.id.vn dừng mã hóa tại điểm biên gần nhất (Singapore), qua bộ lọc WAF và hỗ trợ nâng cấp HTTP/3 (alt-svc: h3=":443").',
        },
        metric: 'cf-ray: ...-SIN',
      },
      {
        step: '02',
        actor: 'Edge → cloudflared (×2)',
        title: {
          en: 'Encrypted Reverse Forwarding via Outbound QUIC (UDP)',
          vi: 'Truyền tải ngược qua hầm mã hóa QUIC (UDP)',
        },
        detail: {
          en: 'Two cloudflared replicas inside chat-prod maintain outbound-only QUIC tunnels to region1 & region2, auto-falling back to HTTP/2 when UDP is blocked.',
          vi: '2 bản sao cloudflared chạy trong namespace chat-prod chủ động mở kết nối đi ra (outbound-only) tới region1 & region2, tự dự phòng HTTP/2 khi UDP bị chặn.',
        },
        metric: '0 Open NAT Ports',
      },
      {
        step: '03',
        actor: 'Traefik Ingress',
        title: {
          en: 'Sticky Cookie Pinning for Socket.io Handshakes',
          vi: 'Gắn Sticky Cookie cho phiên bắt tay Socket.io',
        },
        detail: {
          en: 'Traefik routes into chat-backend-svc (80 → 5001) and issues an HttpOnly chat_affinity cookie so Socket.io handshake packets stay pinned to the same Pod.',
          vi: 'Traefik định tuyến vào chat-backend-svc (80 → 5001) và cấp cookie HttpOnly chat_affinity để các gói handshake Socket.io luôn rơi vào cùng 1 Pod.',
        },
        metric: 'Set-Cookie: HttpOnly',
      },
      {
        step: '04',
        actor: 'chat-backend Pod',
        title: {
          en: 'API Auth / WebSocket Upgrade & Response',
          vi: 'Xử lý API / Nâng cấp WebSocket & Phản hồi',
        },
        detail: {
          en: 'The Pod validates JWT / Refresh Tokens, queries Host OS databases over cni0 (10.42.0.1), and replies HTTP/2 200 or 101 Switching Protocols.',
          vi: 'Pod xác thực JWT / Refresh Token, truy vấn Host OS qua cầu nối cni0 (10.42.0.1) và trả phản hồi HTTP/2 200 (hoặc 101 Switching Protocols cho WS).',
        },
        metric: '100–200ms Keep-Alive',
      },
    ],
  },
  {
    id: 'messaging',
    tabLabel: { en: '2. Real-Time Pub/Sub', vi: '2. Nhắn tin & Pub/Sub' },
    title: {
      en: 'Multi-Pod Real-Time Messaging & Local-First Optimistic UI',
      vi: 'Luồng nhắn tin thời gian thực đa Pod & Local-First Optimistic UI',
    },
    subtitle: {
      en: 'Combines sub-50ms local MMKV storage, MongoDB ACID Oplog, and Redis Pub/Sub cross-pod/cross-cloud broadcasting.',
      vi: 'Kết hợp MMKV cục bộ (<50ms), MongoDB ACID Oplog và Redis Pub/Sub đồng bộ xuyên Pod & xuyên Cloud.',
    },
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
        title: {
          en: 'Instant MMKV Cache Render & Optimistic UI',
          vi: 'Hiển thị tức thì qua MMKV & Optimistic UI',
        },
        detail: {
          en: 'On app launch or message send, chat history hydrates from local MMKV in <50ms and outgoing messages render immediately before server acknowledgment.',
          vi: 'Khi mở app hoặc gửi tin, dữ liệu lịch sử đọc ngay từ bộ nhớ MMKV (<50ms) và tin nhắn mới hiển thị tức thì trước khi chờ xác nhận từ máy chủ.',
        },
        metric: 'Render < 50ms',
      },
      {
        step: '02',
        actor: 'Pod 1 → MongoDB rs0',
        title: {
          en: 'Durable Multi-Document ACID Transaction via Oplog',
          vi: 'Ghi bền vững bằng Multi-Document ACID Transaction',
        },
        detail: {
          en: 'Pod 1 atomically writes the message document and conversation state through MongoDB Replica Set rs0 Oplog (WiredTiger capped at 0.5 GB).',
          vi: 'Pod 1 ghi đồng thời bản ghi tin nhắn và cập nhật trạng thái hội thoại thông qua Oplog của Replica Set rs0 (cache khóa 0.5 GB).',
        },
        metric: 'CAP: CP Consistency',
      },
      {
        step: '03',
        actor: 'Pod 1 → Redis 8.0.5',
        title: {
          en: 'Broadcast Events via @socket.io/redis-adapter',
          vi: 'Phát thanh sự kiện qua @socket.io/redis-adapter',
        },
        detail: {
          en: 'New messages, Typing indicators, and Read Receipts publish to Redis (64 MB allkeys-lru), bridging isolated in-memory Pod states.',
          vi: 'Sự kiện tin nhắn mới, Typing, Read Receipt được publish lên Redis (64 MB, allkeys-lru) để phá vỡ cô lập RAM giữa các Pod.',
        },
        metric: '100.125.110.94:6379',
      },
      {
        step: '04',
        actor: 'Pod 2 / AWS ECS → User B',
        title: {
          en: 'Instant WebSocket Push or FCM/APNs Wake-up',
          vi: 'Đẩy WS tức thì hoặc đánh thức qua FCM/APNs',
        },
        detail: {
          en: 'Every K3s Pod and AWS ECS container (via Tailscale VPN) receives the Redis event and delivers to User B in milliseconds—or triggers Push if backgrounded.',
          vi: 'Mọi Pod K3s và container AWS ECS (qua Tailscale VPN) nhận broadcast từ Redis và đẩy về User B ngay lập tức; nếu app ngủ nền thì gửi Push Notification.',
        },
        metric: 'Cross-Cloud Sync',
      },
    ],
  },
  {
    id: 'bursting',
    tabLabel: { en: '3. Cloud Bursting', vi: '3. Chia tải tràn AWS' },
    title: {
      en: 'Automated Cloud Bursting Workflow to AWS (CPU > 80% / RAM > 85%)',
      vi: 'Workflow tự động chia tải tràn đám mây sang AWS (CPU > 80% / RAM > 85%)',
    },
    subtitle: {
      en: 'Active-Active hybrid overflow when Flash Crowd traffic exceeds physical qm-server hardware capacity.',
      vi: 'Chạy song song Active-Active khi Flash Crowd vượt quá giới hạn phần cứng vật lý qm-server.',
    },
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
        title: {
          en: 'Detect Local HPA Cap & Hardware Saturation',
          vi: 'Phát hiện bão hòa HPA cục bộ & phần cứng',
        },
        detail: {
          en: 'K3s HPA reaches 3 Pods while host CPU stays >80% or RAM >85% for 60s; local Pod expansion locks to protect MongoDB/Redis from OOM.',
          vi: 'K3s HPA đã mở tối đa 3 Pods nhưng CPU toàn máy chủ vẫn >80% hoặc RAM >85% liên tục trong 60 giây (khóa cấp thêm Pod để bảo vệ MongoDB/Redis khỏi OOM).',
        },
        metric: 'Threshold: 60s',
      },
      {
        step: '02',
        actor: 'Alertmanager → AWS Lambda',
        title: {
          en: 'Webhook Triggers Serverless AWS ECS Scale-Out',
          vi: 'Bắn Webhook kích hoạt AWS ECS Scale-Out',
        },
        detail: {
          en: 'Alertmanager posts to AWS API Gateway → Lambda, invoking aws ecs update-service --desired-count 2 (Fargate Spot saves 70%) in <2 seconds.',
          vi: 'Alertmanager gọi AWS API Gateway → Lambda. Trong <2 giây, Lambda gọi aws ecs update-service --desired-count 2 (Fargate Spot tiết kiệm 70%).',
        },
        metric: 'Trigger < 2s',
      },
      {
        step: '03',
        actor: 'AWS ECS ↔ Tailscale VPN',
        title: {
          en: 'Cross-Cloud State Sync Back to qm-server',
          vi: 'Đồng bộ trạng thái xuyên đám mây về qm-server',
        },
        detail: {
          en: 'The slim node:22-alpine (<150 MB) container boots in 15–25s and connects over Tailscale Subnet Router to on-prem Redis (:6379) & MongoDB (:27017).',
          vi: 'Image node:22-alpine (<150 MB) khởi chạy trong 15–25s, kết nối ngược về Redis (:6379) và MongoDB rs0 (:27017) qua Tailscale Subnet Router.',
        },
        metric: 'Boot 15–25s',
      },
      {
        step: '04',
        actor: 'AWS ALB → Cloudflare LB',
        title: {
          en: 'Instant 50/50 (or 30/70) Edge Traffic Splitting',
          vi: 'San tải 50/50 (hoặc 30/70) tức thời tại Edge',
        },
        detail: {
          en: 'As soon as AWS ALB reports /health Healthy, Lambda updates Cloudflare Load Balancer weights from 100/0 → 50/50 with zero DNS TTL wait.',
          vi: 'Ngay khi AWS ALB báo /health Healthy, Lambda cập nhật trọng số Cloudflare Load Balancer từ 100/0 → 50/50 (không chờ DNS TTL).',
        },
        metric: 'Zero TTL Delay',
      },
    ],
  },
  {
    id: 'failover',
    tabLabel: { en: '4. Failover & Failback', vi: '4. Dự phòng & Hồi phục' },
    title: {
      en: 'Graceful Drain (0s Downtime), Sudden Outage Failover & Failback',
      vi: 'Workflow Bảo trì chủ động (0s Downtime), Sự cố đột ngột & Hồi phục',
    },
    subtitle: {
      en: 'Keeps messaging online across Linux kernel maintenance, grid power outages, and residential ISP fiber cuts.',
      vi: 'Đảm bảo dịch vụ sống sót khi bảo trì nhân Linux, mất điện lưới hoặc đứt cáp quang ISP.',
    },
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
        actor: 'Planned Maintenance (Graceful Drain)',
        title: {
          en: 'Zero-Downtime Maintenance Cutover',
          vi: 'Đóng chủ động với Downtime ≈ 0 giây',
        },
        detail: {
          en: 'Start 2 AWS ECS Tasks → shift Cloudflare to 0/100 AWS → run kubectl drain triggering preStop: sleep 5; mobile clients smoothly reconnect to AWS.',
          vi: 'Bật AWS ECS (2 Tasks) → chuyển Cloudflare sang 0/100 AWS → chạy kubectl drain kích hoạt preStop: sleep 5 xả kết nối êm ái; App tự reconnect thẳng sang AWS.',
        },
        metric: 'Downtime ≈ 0s',
      },
      {
        step: '02',
        actor: 'Sudden Outage (External Check)',
        title: {
          en: 'External Dead-Man Switch Detects Unreachable Host',
          vi: 'External Dead-Man Switch phát hiện mất kết nối',
        },
        detail: {
          en: 'If qm-server loses power/ISP, local Prometheus cannot alert. External Cloudflare / Route 53 Health Checks detect 2 consecutive failures (~20s).',
          vi: 'Khi qm-server mất điện/mạng, Prometheus cục bộ không gửi được alert. Cloudflare / Route 53 Health Check từ bên ngoài bắt 2 lần fail liên tiếp (~20s).',
        },
        metric: 'Detect ~20s',
      },
      {
        step: '03',
        actor: 'Lambda + CDC Change Streams',
        title: {
          en: 'Activate AWS ECS Against Cloud CDC Replica',
          vi: 'Bật AWS ECS & chuyển sang CSDL dự phòng Cloud',
        },
        detail: {
          en: 'Lambda starts ECS pointed at the Cloud DR replica synced continuously from MongoDB Oplog (RPO <5s) and steers 100% traffic to AWS ALB.',
          vi: 'Lambda khởi chạy ECS với chuỗi kết nối tới bản sao Cloud DB đã đồng bộ liên tục từ MongoDB Oplog (RPO <5s) và chuyển 100% tải sang AWS ALB.',
        },
        metric: 'RTO < 30s · RPO < 5s',
      },
      {
        step: '04',
        actor: 'Failback & Cost Optimization',
        title: {
          en: 'Reverse Delta Sync & Auto Scale-In AWS to Zero',
          vi: 'Đồng bộ ngược dữ liệu & Scale-in AWS về 0',
        },
        detail: {
          en: 'Once qm-server recovers: sync Cloud deltas back → ramp weight 50/50 → 100/0; CloudWatch Alarm sets desiredCount = 0 after 15 minutes idle.',
          vi: 'Khi qm-server online trở lại: đồng bộ ngược delta từ Cloud → chuyển trọng số 50/50 → 100/0; CloudWatch Alarm tự đặt desiredCount = 0 sau 15 phút ổn định.',
        },
        metric: 'Save 100% Compute',
      },
    ],
  },
  {
    id: 'android',
    tabLabel: { en: '5. Android Isolation', vi: '5. Phân tách Android' },
    title: {
      en: 'Build-Time Mobile Isolation with Android Product Flavors',
      vi: 'Workflow phân tách Build-time Android Product Flavors',
    },
    subtitle: {
      en: 'Eliminates manual .env swapping and prevents staging infrastructure leaks during APK reverse engineering.',
      vi: 'Loại bỏ hoàn toàn tệp .env thủ công và rủi ro lộ hạ tầng Staging khi dịch ngược APK.',
    },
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
        title: {
          en: 'Hard-Separate staging & prod Build Flavors',
          vi: 'Khai báo hai biến thể cứng staging & prod',
        },
        detail: {
          en: 'The staging flavor appends applicationIdSuffix ".staging" (MyChat Staging), while prod retains com.mychat (MyChat) in an isolated OS sandbox.',
          vi: 'Flavor staging gắn hậu tố applicationIdSuffix ".staging" (tên MyChat Staging); flavor prod giữ mã gói gốc com.mychat (tên MyChat).',
        },
        metric: 'Build-Time Isolation',
      },
      {
        step: '02',
        actor: 'Gradle Release Compilation',
        title: {
          en: 'Compile Dual Independent Release APKs',
          vi: 'Biên dịch hai tệp APK độc lập song song',
        },
        detail: {
          en: 'assembleStagingRelease (1m 30s) and assembleProdRelease (38s) emit two APKs installable side-by-side on the same device without auth token clashes.',
          vi: 'Chạy assembleStagingRelease (1 phút 30 giây) và assembleProdRelease (38 giây), xuất 2 APK cài đặt song song trên cùng 1 điện thoại không xung đột token.',
        },
        metric: '90s / 38s Build',
      },
      {
        step: '03',
        actor: 'TypeScript Runtime (constants.ts)',
        title: {
          en: 'Automatic Bundle-ID API & WebSocket Resolution',
          vi: 'Tự động định tuyến API & WebSocket theo Bundle ID',
        },
        detail: {
          en: 'react-native-device-info checks DeviceInfo.getBundleId().endsWith(".staging") to route to https://my-chat-yknz.onrender.com or https://api.minhng.id.vn.',
          vi: 'react-native-device-info đọc DeviceInfo.getBundleId().endsWith(".staging") để chọn https://my-chat-yknz.onrender.com hoặc https://api.minhng.id.vn.',
        },
        metric: 'Zero .env Leaks',
      },
      {
        step: '04',
        actor: 'Client Networking Layer',
        title: {
          en: 'HTTP/2 Keep-Alive & Direct WebSocket Jitter',
          vi: 'Kết nối HTTP/2 Keep-Alive & Socket.io Jitter',
        },
        detail: {
          en: 'Eliminates splash-screen API waterfalls and prioritizes direct WebSocket transport with Exponential Backoff + Jitter for fast, smooth launches.',
          vi: 'Tránh Waterfall API ở màn hình chờ, ưu tiên WebSocket transport trực tiếp với Exponential Backoff + Jitter để khởi động app nhanh và mượt.',
        },
        metric: 'MMKV + Delta Sync',
      },
    ],
  },
];

export function SubsystemWorkflows() {
  const { t } = useLanguage();
  const [activeKey, setActiveKey] = useState<WorkflowKey>('zerotrust');
  const active = WORKFLOWS.find((w) => w.id === activeKey) ?? WORKFLOWS[0];

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_12px_36px_-18px_rgba(15,23,42,0.08)] sm:p-8">
      <div className="mb-5 sm:mb-6">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-orange-600">
          {t({
            en: '03 · Per-Subsystem Interactive Workflows',
            vi: '03 · Workflow từng phân hệ (Per-Subsystem Workflows)',
          })}
        </p>
        <h3 className="mt-1 font-display text-xl font-bold text-slate-950 sm:text-2xl">
          {t({
            en: 'Step-by-step execution flows across every layer of MyChat',
            vi: 'Luồng xử lý chi tiết theo từng thành phần trong hệ thống MyChat',
          })}
        </h3>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex flex-wrap gap-2 sm:mb-7">
        {WORKFLOWS.map((wf) => (
          <button
            key={wf.id}
            type="button"
            onClick={() => setActiveKey(wf.id)}
            className={cn(
              'rounded-full border px-3.5 py-2 text-xs font-semibold transition-all sm:px-4 sm:text-sm',
              activeKey === wf.id
                ? 'border-orange-500 bg-orange-600 text-white shadow-sm'
                : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-950'
            )}
          >
            {t(wf.tabLabel)}
          </button>
        ))}
      </div>

      {/* Active Workflow Header */}
      <div className="mb-5 sm:mb-6">
        <h4 className="font-display text-lg font-bold text-slate-900 sm:text-xl">
          {t(active.title)}
        </h4>
        <p className="mt-1 text-xs text-slate-600 sm:text-sm">{t(active.subtitle)}</p>
      </div>

      {/* Mobile Swipe Hint */}
      <p className="mb-2 flex items-center gap-1.5 font-mono text-[11px] text-slate-500 md:hidden">
        <MoveHorizontal className="h-3.5 w-3.5 text-orange-600" />
        <span>{t({ en: 'Swipe horizontally to follow stages', vi: 'Vuốt ngang để xem các bước' })}</span>
      </p>

      {/* Light Horizontal SVG Flow Strip */}
      <div className="mb-6 overflow-x-auto rounded-2xl border border-slate-200 bg-[#f8fafc] p-3 sm:mb-7 sm:p-4">
        <svg viewBox="0 0 1000 116" className="mx-auto w-full min-w-[720px]" aria-hidden="true">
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
            className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 transition-colors hover:border-orange-300 hover:bg-white sm:p-5"
          >
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-orange-100 font-mono text-xs font-bold text-orange-700">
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
            <h5 className="font-display text-base font-bold text-slate-900">{t(s.title)}</h5>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">{t(s.detail)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
