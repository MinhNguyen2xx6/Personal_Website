import { useState } from 'react';
import { Cpu, Database, Lock, MoveHorizontal, Radio, ShieldCheck } from 'lucide-react';
import { useLanguage, type LocalizedText } from '@/context/LanguageContext';
import { cn } from '@/lib/utils';

type FlowMode = 'normal' | 'burst' | 'failover' | 'sync';

type NodeId =
  | 'client'
  | 'cf-lb'
  | 'cloudflared'
  | 'traefik'
  | 'k3s-backend'
  | 'mongodb'
  | 'redis'
  | 'tailscale'
  | 'aws-alb'
  | 'aws-ecs'
  | 'aws-lambda'
  | 'cloud-dr';

interface NodeSpec {
  id: NodeId;
  title: string;
  zone: LocalizedText;
  role: LocalizedText;
  specs: LocalizedText[];
  configSnippet: string;
}

const NODE_SPECS: Record<NodeId, NodeSpec> = {
  client: {
    id: 'client',
    title: 'MyChat Mobile & Web Clients',
    zone: { en: 'Client Tier (Local-First)', vi: 'Tầng Khách hàng (Local-First)' },
    role: {
      en: 'React Native 0.76.5 with Android Product Flavors (com.mychat vs com.mychat.staging), MMKV (<50ms cold render), REST HTTP/2, Socket.io WS, and FCM/APNs wake-up.',
      vi: 'React Native 0.76.5 phân tách cứng bằng Android Product Flavors (com.mychat vs com.mychat.staging), bộ nhớ MMKV (<50ms), REST HTTP/2, Socket.io WS và thông báo đẩy FCM/APNs.',
    },
    specs: [
      {
        en: 'Local-First MMKV 4.3.2 cache: <50 ms UI render + Delta Sync',
        vi: 'Cache MMKV 4.3.2 Local-First: hiển thị <50 ms + đồng bộ ngầm Delta Sync',
      },
      {
        en: 'Exponential Backoff + Jitter reconnect to prevent Thundering Herd',
        vi: 'Tái kết nối Exponential Backoff + Jitter chống bão kết nối Thundering Herd',
      },
      {
        en: 'Build-time isolation via DeviceInfo.getBundleId().endsWith(".staging")',
        vi: 'Phân tách build-time qua DeviceInfo.getBundleId().endsWith(".staging")',
      },
    ],
    configSnippet:
      "const DEFAULT_SERVER_URL = isStaging ? 'https://my-chat-yknz.onrender.com' : 'https://api.minhng.id.vn';",
  },
  'cf-lb': {
    id: 'cf-lb',
    title: 'Cloudflare Global Edge & Tier-1 LB',
    zone: { en: 'Global Edge (PoP SIN)', vi: 'Mạng biên Toàn cầu (PoP SIN)' },
    role: {
      en: 'Single public entrypoint for api.minhng.id.vn (Proxied). Terminates TLS/HTTP3, enforces WAF, runs 10–15s active /health checks, and steers traffic between Pool 1 (qm-server) and Pool 2 (AWS ALB).',
      vi: 'Cổng vào duy nhất cho api.minhng.id.vn (chế độ Proxied). Dừng TLS/HTTP3 tại biên, lọc WAF, kiểm tra /health mỗi 10–15s và điều phối trọng số giữa Pool 1 (qm-server) và Pool 2 (AWS ALB).',
    },
    specs: [
      {
        en: 'Normal: Pool 1 100% / Pool 2 0% · Burst: 50/50 or 30/70 · Failover: 0/100',
        vi: 'Bình thường: 100/0 · Chia tải tràn: 50/50 hoặc 30/70 · Failover: 0/100',
      },
      {
        en: 'Zero DNS TTL propagation delay thanks to Cloudflare Proxy mode',
        vi: 'Chuyển mạch tức thời tại biên không chờ hết hạn DNS TTL của ISP',
      },
      {
        en: 'Measured edge PoP: cf-ray ...-SIN (HTTP/2 200 + alt-svc h3=":443")',
        vi: 'Điểm biên đo thực tế: cf-ray ...-SIN (HTTP/2 200 + hỗ trợ HTTP/3)',
      },
    ],
    configSnippet:
      'CNAME api.minhng.id.vn -> Tunnel api-prod (Proxied) | Active Health Check: GET /health (10–15s)',
  },
  cloudflared: {
    id: 'cloudflared',
    title: 'Cloudflare Tunnel (cloudflared ×2)',
    zone: { en: 'qm-server · K3s Namespace chat-prod', vi: 'qm-server · K3s Namespace chat-prod' },
    role: {
      en: 'Establishes encrypted outbound-only QUIC (UDP) + HTTP/2 (TCP) tunnels to Cloudflare Edge so zero inbound ports (80/443) are ever exposed on the home/ISP router.',
      vi: 'Thiết lập đường hầm mã hóa đi ra (Outbound-only) qua QUIC (UDP) + dự phòng HTTP/2 (TCP) tới Cloudflare Edge, không mở bất kỳ cổng Inbound (80/443) nào trên Router.',
    },
    specs: [
      {
        en: '2 replicas for zero-downtime tunnel failover (Tunnel api-prod)',
        vi: 'Triển khai 2 bản sao (replicas: 2) đảm bảo dự phòng Zero-Downtime',
      },
      {
        en: 'Resource cap: Request 50m CPU / 64Mi RAM · Limit 200m CPU / 80Mi RAM',
        vi: 'Khóa tài nguyên: Request 50m CPU / 64Mi RAM · Limit 200m CPU / 80Mi RAM',
      },
      {
        en: 'Precheck PASS on region1 & region2.v2.argotunnel.com -> auto-selects QUIC',
        vi: 'Precheck PASS cả region1 & region2.v2.argotunnel.com → tự chọn giao thức QUIC',
      },
    ],
    configSnippet:
      'Ingress target: http://traefik.kube-system.svc.cluster.local:80 (Outbound-Only ZTNA)',
  },
  traefik: {
    id: 'traefik',
    title: 'Traefik Ingress Controller',
    zone: { en: 'qm-server · K3s Cluster Networking', vi: 'qm-server · Điều phối mạng K3s' },
    role: {
      en: 'Routes api.minhng.id.vn traffic to chat-backend-svc:80->5001 while maintaining Socket.io handshake stickiness via HttpOnly cookie chat_affinity.',
      vi: 'Định tuyến lưu lượng api.minhng.id.vn vào chat-backend-svc (80→5001) và giữ nguyên phiên bắt tay Socket.io trên cùng một Pod qua cookie HttpOnly chat_affinity.',
    },
    specs: [
      { en: 'ingressClassName: traefik (04-ingress.yaml)', vi: 'ingressClassName: traefik (04-ingress.yaml)' },
      {
        en: 'Sticky Session cookie: set-cookie: chat_affinity=...; Path=/; HttpOnly',
        vi: 'Sticky Cookie: set-cookie: chat_affinity=...; Path=/; HttpOnly',
      },
      {
        en: 'CORS verified: access-control-allow-origin: https://minhng.id.vn',
        vi: 'Xác minh CORS chuẩn: access-control-allow-origin: https://minhng.id.vn',
      },
    ],
    configSnippet: 'traefik.ingress.kubernetes.io/service.sticky.cookie: "true" | name: chat_affinity',
  },
  'k3s-backend': {
    id: 'k3s-backend',
    title: 'K3s chat-backend Pods + HPA v2',
    zone: { en: 'qm-server · Ubuntu 26.04.1 LTS', vi: 'qm-server · Ubuntu 26.04.1 LTS' },
    role: {
      en: 'Containerized Node.js 22 / Socket.io backend (ghcr.io/minhnguyen2xx6/my-chat:latest) with zero-downtime RollingUpdate, readiness/liveness probes, graceful preStop drain, and HPA scaling.',
      vi: 'Backend Node.js 22 / Socket.io đóng gói container (ghcr.io/minhnguyen2xx6/my-chat:latest) cập nhật RollingUpdate không gián đoạn, tích hợp probes, preStop drain và HPA tự co giãn.',
    },
    specs: [
      {
        en: 'Resources: 250m–750m CPU · 256Mi–450Mi RAM (<150 MB alpine image)',
        vi: 'Tài nguyên: 250m–750m CPU · 256Mi–450Mi RAM (image alpine <150 MB)',
      },
      {
        en: 'RollingUpdate: maxUnavailable: 0, maxSurge: 1 · preStop: sleep 5 (30s grace)',
        vi: 'RollingUpdate: maxUnavailable: 0, maxSurge: 1 · preStop: sleep 5 (grace 30s)',
      },
      {
        en: 'HPA v2 triggers at CPU 70% / RAM 350Mi (stabilizationWindow: 180s, 1→3 pods)',
        vi: 'HPA v2 kích hoạt ở CPU 70% / RAM 350Mi (ổn định 180s, mở rộng 1→3 pods)',
      },
    ],
    configSnippet: 'GET /health:5001 -> HTTP 200 {"ok":true} | Prometheus scrape: /metrics',
  },
  mongodb: {
    id: 'mongodb',
    title: 'MongoDB 8.0 Single-Node Replica Set (rs0)',
    zone: { en: 'qm-server Host OS (Systemd)', vi: 'qm-server Host OS (Systemd)' },
    role: {
      en: 'Primary persistent datastore bound strictly to 3 trusted interfaces. Enabling Replica Set rs0 activates Oplog for Multi-Document ACID Transactions and real-time CDC Change Streams.',
      vi: 'Cơ sở dữ liệu chính chỉ bind trên 3 giao diện mạng tin cậy. Kích hoạt Replica Set rs0 mở khóa Oplog cho Multi-Document ACID Transactions và luồng sao lưu thời gian thực CDC Change Streams.',
    },
    specs: [
      {
        en: 'WiredTiger Cache strictly capped: cacheSizeGB: 0.5 (prevents OOM Killer)',
        vi: 'Khóa cứng WiredTiger Cache: cacheSizeGB: 0.5 (ngăn OOM Killer)',
      },
      {
        en: 'bindIp: 127.0.0.1, 10.42.0.1 (cni0), 100.125.110.94 (Tailscale)',
        vi: 'bindIp: 127.0.0.1, 10.42.0.1 (cni0), 100.125.110.94 (Tailscale)',
      },
      {
        en: 'authorization: enabled · keyFile /etc/mongod-keyfile (chmod 400)',
        vi: 'authorization: enabled · keyFile /etc/mongod-keyfile (chmod 400)',
      },
    ],
    configSnippet: 'rs.initiate() -> rs0 @ 100.125.110.94:27017 | Oplog -> ACID + CDC Change Streams',
  },
  redis: {
    id: 'redis',
    title: 'Redis 8.0.5 Pub/Sub Message Broker',
    zone: { en: 'qm-server Host OS (Systemd)', vi: 'qm-server Host OS (Systemd)' },
    role: {
      en: 'Synchronizes Socket.io events across multiple K3s Pods AND remote AWS ECS Tasks via @socket.io/redis-adapter so users on different clouds chat instantaneously.',
      vi: 'Đồng bộ sự kiện Socket.io xuyên suốt nhiều Pod K3s và cả các Task AWS ECS từ xa qua @socket.io/redis-adapter để người dùng khác cụm vẫn nhắn tin tức thì.',
    },
    specs: [
      {
        en: 'Strict RAM cap: maxmemory 64mb · maxmemory-policy allkeys-lru',
        vi: 'Khóa cứng RAM: maxmemory 64mb · chính sách allkeys-lru',
      },
      {
        en: 'bind 127.0.0.1 10.42.0.1 100.125.110.94 · protected-mode yes · requirepass',
        vi: 'bind 3 giao diện tin cậy · protected-mode yes · bắt buộc requirepass',
      },
      {
        en: 'Verified active (systemd) with PONG response and zero swap pressure',
        vi: 'Xác minh Active (systemd), phản hồi PONG thành công, Swap 0%',
      },
    ],
    configSnippet: 'maxmemory 64mb | maxmemory-policy allkeys-lru | @socket.io/redis-adapter',
  },
  tailscale: {
    id: 'tailscale',
    title: 'Tailscale WireGuard Mesh VPN',
    zone: { en: 'Private Cross-Cloud Fabric', vi: 'Mạng riêng tư xuyên Đám mây' },
    role: {
      en: 'Provides encrypted private networking between AWS Private Subnets (Subnet Router) and qm-server (100.125.110.94) at zero fixed AWS Site-to-Site VPN cost.',
      vi: 'Thiết lập kết nối mạng riêng mã hóa giữa AWS Private Subnets và qm-server (100.125.110.94) qua Tailscale Subnet Router mà không tốn chi phí cố định AWS Site-to-Site VPN.',
    },
    specs: [
      {
        en: 'Fixed private identity for qm-server: 100.125.110.94',
        vi: 'Định danh IP riêng cố định cho qm-server: 100.125.110.94',
      },
      {
        en: 'Separates public user traffic (Cloudflare) from internal DB/admin traffic',
        vi: 'Tách biệt tuyệt đối lưu lượng người dùng công cộng và lưu lượng quản trị/CSDL nội bộ',
      },
      {
        en: 'Allows bursting AWS ECS containers to reach on-prem Redis & MongoDB safely',
        vi: 'Cho phép container tràn tải trên AWS kết nối an toàn về Redis & MongoDB nội bộ',
      },
    ],
    configSnippet: 'AWS Private Subnet -> Tailscale Subnet Router -> 100.125.110.94:{6379,27017}',
  },
  'aws-alb': {
    id: 'aws-alb',
    title: 'AWS Regional Application Load Balancer (Tier-2)',
    zone: {
      en: 'AWS ap-southeast-1 (Singapore · 2 Public Subnets)',
      vi: 'AWS ap-southeast-1 (Singapore · 2 Public Subnets)',
    },
    role: {
      en: 'Layer-7 regional load balancer for Burst & Failover traffic (~30–40ms RTT to Vietnam). Configured specifically for long-lived WebSocket stability.',
      vi: 'Cân bằng tải tầng ứng dụng (Layer 7) cho lưu lượng tràn tải & dự phòng (~30–40ms về Việt Nam), tinh chỉnh riêng cho kết nối WebSocket dài hạn.',
    },
    specs: [
      {
        en: 'Idle Timeout increased from 60s -> 300s to keep WebSocket connections alive',
        vi: 'Nâng Idle Timeout từ 60s → 300s để không ngắt ngang kết nối WebSocket rảnh',
      },
      {
        en: 'Application-based Sticky Cookie (chat_affinity / AWSALBAPP)',
        vi: 'Bật Stickiness bằng Application Cookie (chat_affinity / AWSALBAPP)',
      },
      {
        en: 'Health Check: GET /health every 10s · Deregistration Delay: 15–30s · AWS ACM TLS',
        vi: 'Health Check GET /health mỗi 10s · Deregistration Delay 15–30s · Chứng chỉ AWS ACM',
      },
    ],
    configSnippet:
      'Pool 2 Origin: alb-mychat-sg.ap-southeast-1.elb.amazonaws.com -> Target Group :5001',
  },
  'aws-ecs': {
    id: 'aws-ecs',
    title: 'AWS ECS Fargate (Scale-to-Zero Burst Compute)',
    zone: {
      en: 'AWS ap-southeast-1 (2 Private Subnets · 2 AZs)',
      vi: 'AWS ap-southeast-1 (2 Private Subnets · 2 AZs)',
    },
    role: {
      en: 'Runs identical chat-backend containers on demand. Defaults to desiredCount = 0 (0 USD compute cost), scaling to 2–4 Fargate Spot tasks (70% cheaper) in 15–25s during burst or failover.',
      vi: 'Chạy các container chat-backend khi tràn tải. Mặc định desiredCount = 0 ($0 phí compute), tăng tức thì lên 2–4 Fargate Spot Tasks (tiết kiệm 70%) trong 15–25s khi cần.',
    },
    specs: [
      {
        en: 'Baseline: desiredCount = 0 ($0 compute) · Peak option: 1 Warm Standby Task (<10s RTO)',
        vi: 'Mặc định desiredCount = 0 ($0) · Giờ cao điểm có thể bật 1 Warm Standby (<10s RTO)',
      },
      {
        en: 'Auto-scales back to 0 via CloudWatch Alarm after 15 mins of normal traffic',
        vi: 'CloudWatch Alarm tự động thu hẹp về 0 sau 15 phút lưu lượng ổn định',
      },
      {
        en: 'Fast Cold-Start: <150 MB node:22-alpine multi-stage image',
        vi: 'Khởi động nhanh nhờ multi-stage image node:22-alpine (<150 MB)',
      },
    ],
    configSnippet: 'aws ecs update-service --desired-count 2 (Fargate Spot · 256 CPU / 512 MB RAM)',
  },
  'aws-lambda': {
    id: 'aws-lambda',
    title: 'Prometheus + Alertmanager → AWS API GW & Lambda',
    zone: { en: 'Serverless Hybrid Orchestration Plane', vi: 'Tầng Điều phối Tự động Serverless' },
    role: {
      en: 'Automates scale-out, traffic weight shifting, and disaster failover in <2 seconds when qm-server saturates (CPU >80% / RAM >85%) or loses external heartbeat.',
      vi: 'Tự động mở rộng cụm AWS, cập nhật trọng số Cloudflare và chuyển mạch sự cố trong <2 giây khi qm-server quá tải (CPU >80% / RAM >85%) hoặc mất tín hiệu.',
    },
    specs: [
      {
        en: 'Trigger 1 (Burst): Prometheus alert (60s sustained) -> Alertmanager Webhook -> Lambda',
        vi: 'Kích hoạt 1 (Burst): Prometheus (60s liên tục) → Alertmanager Webhook → Lambda',
      },
      {
        en: 'Trigger 2 (Failover): External Dead-Man Switch (Cloudflare/Route 53 2× fail ~20s)',
        vi: 'Kích hoạt 2 (Failover): External Dead-Man Switch (2× fail ~20s từ bên ngoài)',
      },
      {
        en: 'Executes ecs:UpdateService + Cloudflare API weight update (<2s execution)',
        vi: 'Thực thi ecs:UpdateService & Cloudflare API đổi trọng số chia tải (<2 giây)',
      },
    ],
    configSnippet: 'Alertmanager Webhook -> API Gateway -> Lambda -> ECS Scale + Cloudflare LB Weight',
  },
  'cloud-dr': {
    id: 'cloud-dr',
    title: 'Amazon S3 & Cloud DR Replica (CDC)',
    zone: { en: 'Disaster Recovery Storage (RPO < 5s)', vi: 'Lưu trữ Dự phòng Thảm họa (RPO < 5s)' },
    role: {
      en: 'Continuously ingests MongoDB rs0 Oplog via Change Streams + periodic mongodump to S3 so AWS ECS can immediately serve fresh data if qm-server goes completely offline.',
      vi: 'Liên tục sao chép luồng thay đổi từ MongoDB rs0 Oplog (CDC Change Streams) kèm sao lưu mongodump lên S3 để cụm AWS có ngay dữ liệu mới nhất khi qm-server sập hoàn toàn.',
    },
    specs: [
      {
        en: 'Real-time async replication from MongoDB rs0 Change Streams (RPO < 5s)',
        vi: 'Nhân bản bất đồng bộ thời gian thực qua Change Streams (RPO < 5 giây)',
      },
      {
        en: 'Scheduled mongodump cold backups archived in Amazon S3',
        vi: 'Lưu trữ bản sao lưu định kỳ mongodump trên Amazon S3',
      },
      {
        en: 'Reverse syncs Cloud-written deltas back to qm-server on Failback',
        vi: 'Tự động đồng bộ ngược dữ liệu phát sinh trên Cloud về qm-server khi Failback',
      },
    ],
    configSnippet: 'MongoDB rs0 Oplog -> CDC Change Streams -> Cloud DR Replica + Amazon S3 Snapshots',
  },
};

const FLOW_MODES: {
  id: FlowMode;
  label: LocalizedText;
  weight: string;
  summary: LocalizedText;
  activeClass: string;
}[] = [
  {
    id: 'normal',
    label: { en: 'Normal (100% On-Prem K3s)', vi: 'Bình thường (100% K3s)' },
    weight: 'qm-server 100% · AWS 0%',
    summary: {
      en: 'Zero cloud compute cost ($0). All traffic routes via Cloudflare SIN → QUIC Tunnel (2× cloudflared) → Traefik Sticky Cookie → K3s chat-backend → Host MongoDB rs0 & Redis (10.42.0.1).',
      vi: 'Chi phí Cloud compute = $0. Toàn bộ lưu lượng đi qua Cloudflare SIN → QUIC Tunnel (2× cloudflared) → Traefik Sticky Cookie → K3s chat-backend → MongoDB rs0 & Redis trên Host OS (10.42.0.1).',
    },
    activeClass: 'border-emerald-500 bg-emerald-600 text-white shadow-sm',
  },
  {
    id: 'burst',
    label: { en: 'Cloud Bursting (50/50 Hybrid)', vi: 'Chia tải tràn (50/50 Hybrid)' },
    weight: 'qm-server 50% · AWS 50%',
    summary: {
      en: 'When K3s HPA hits 3 Pods and CPU >80% / RAM >85% for 60s, Alertmanager calls AWS Lambda to start 2 ECS Tasks syncing back to Redis/MongoDB over Tailscale VPN, shifting Cloudflare LB to 50/50.',
      vi: 'Khi K3s HPA chạm 3 Pods và CPU >80% / RAM >85% (60s), Prometheus/Alertmanager bắn Webhook sang AWS Lambda bật 2 ECS Tasks kết nối ngược về Redis/MongoDB qua Tailscale VPN, rồi chia tải 50/50 trên Cloudflare LB.',
    },
    activeClass: 'border-orange-500 bg-orange-600 text-white shadow-sm',
  },
  {
    id: 'failover',
    label: { en: 'Hard Failover (0/100 AWS DR)', vi: 'Dự phòng khẩn (0/100 AWS)' },
    weight: 'qm-server 0% · AWS 100%',
    summary: {
      en: 'On power loss or ISP outage, the External Dead-Man Switch (2× failed health checks ~20s) invokes AWS Lambda to spin up ECS against Cloud CDC DB (RPO <5s) and route 100% traffic to AWS ALB (RTO <30s).',
      vi: 'Khi qm-server mất điện hoặc đứt mạng ISP, External Dead-Man Switch (2× health check fail ~20s) kích hoạt AWS Lambda bật ECS, trỏ sang Cloud DR DB (CDC RPO <5s) và chuyển 100% traffic sang AWS ALB (RTO <30s).',
    },
    activeClass: 'border-rose-500 bg-rose-600 text-white shadow-sm',
  },
  {
    id: 'sync',
    label: { en: 'Multi-Pod WebSocket Sync', vi: 'Đồng bộ WebSocket đa Pod' },
    weight: 'Cross-Pod & Cross-Cloud',
    summary: {
      en: 'User A on Pod 1 (qm-server) messages User B on Pod 2 or an AWS ECS Task: Traefik/ALB keep sessions sticky via chat_affinity while Redis 8.0.5 Pub/Sub (@socket.io/redis-adapter) broadcasts events across Tailscale.',
      vi: 'User A ở Pod 1 (qm-server) nhắn cho User B ở Pod 2 hoặc AWS ECS Task: Traefik/ALB giữ phiên bằng cookie chat_affinity, còn Redis 8.0.5 Pub/Sub (@socket.io/redis-adapter) qua Tailscale phát thanh sự kiện tức thì.',
    },
    activeClass: 'border-violet-500 bg-violet-600 text-white shadow-sm',
  },
];

const ENV_COMPARISON: {
  aspect: LocalizedText;
  staging: LocalizedText;
  production: LocalizedText;
}[] = [
  {
    aspect: { en: 'Compute Infrastructure', vi: 'Hạ tầng tính toán' },
    staging: { en: 'PaaS Render (Cloud Managed)', vi: 'PaaS Render (Cloud Managed)' },
    production: {
      en: 'Bare-metal qm-server (Ubuntu 26.04.1 LTS, Kernel 7.0.0-44) + AWS Burst',
      vi: 'Máy chủ vật lý qm-server (Ubuntu 26.04.1 LTS, Kernel 7.0.0-44) + AWS Burst',
    },
  },
  {
    aspect: { en: 'Domain & DNS', vi: 'Tên miền & DNS' },
    staging: {
      en: 'api-render.minhng.id.vn (DNS-only CNAME → my-chat-yknz.onrender.com)',
      vi: 'api-render.minhng.id.vn (CNAME DNS-only → my-chat-yknz.onrender.com)',
    },
    production: {
      en: 'api.minhng.id.vn (Proxied CNAME → Cloudflare Tunnel api-prod + Global LB)',
      vi: 'api.minhng.id.vn (CNAME Proxied → Cloudflare Tunnel api-prod + Global LB)',
    },
  },
  {
    aspect: { en: 'Orchestration & Load Balancing', vi: 'Điều phối & Cân bằng tải' },
    staging: { en: 'Render Internal Router', vi: 'Render Internal Router' },
    production: {
      en: 'K3s + Traefik Ingress (Sticky Cookie chat_affinity) + AWS ALB (300s Idle)',
      vi: 'K3s + Traefik Ingress (Sticky Cookie chat_affinity) + AWS ALB (300s Idle)',
    },
  },
  {
    aspect: { en: 'Database & Cache', vi: 'Cơ sở dữ liệu & Cache' },
    staging: { en: 'Isolated Cloud Database', vi: 'Cloud Database độc lập' },
    production: {
      en: 'MongoDB 8.0 Replica Set rs0 (0.5 GB cap) & Redis 8.0.5 (64 MB LRU cap)',
      vi: 'MongoDB 8.0 Replica Set rs0 (khóa 0.5 GB) & Redis 8.0.5 (khóa 64 MB LRU)',
    },
  },
  {
    aspect: { en: 'Android Mobile Flavors', vi: 'Ứng dụng di động Android' },
    staging: {
      en: 'com.mychat.staging (MyChat Staging — Isolated OS Sandbox)',
      vi: 'com.mychat.staging (MyChat Staging — Sandbox độc lập)',
    },
    production: {
      en: 'com.mychat (MyChat Production — Isolated OS Sandbox)',
      vi: 'com.mychat (MyChat Production — Sandbox độc lập)',
    },
  },
];

export function ArchitectureDiagram() {
  const { t } = useLanguage();
  const [flowMode, setFlowMode] = useState<FlowMode>('normal');
  const [selectedNode, setSelectedNode] = useState<NodeId>('cf-lb');

  const currentMode = FLOW_MODES.find((m) => m.id === flowMode) ?? FLOW_MODES[0];
  const nodeDetail = NODE_SPECS[selectedNode];

  const isOnPremActive = flowMode === 'normal' || flowMode === 'burst' || flowMode === 'sync';
  const isAwsActive = flowMode === 'burst' || flowMode === 'failover' || flowMode === 'sync';
  const isLambdaActive = flowMode === 'burst' || flowMode === 'failover';
  const isTailscaleActive = flowMode === 'burst' || flowMode === 'sync';
  const isDrActive = flowMode === 'failover';

  const nodeClass = (id: NodeId, active = true) =>
    cn(
      'cursor-pointer transition-all duration-200',
      selectedNode === id
        ? 'opacity-100'
        : active
          ? 'opacity-95 hover:opacity-100'
          : 'opacity-65 hover:opacity-90'
    );

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* PART A: OVERALL DUAL-ENVIRONMENT MODEL */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_12px_36px_-18px_rgba(15,23,42,0.08)] sm:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 sm:mb-6">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-orange-600">
              {t({
                en: '01 · Overall Model (Dual-Environment Topology)',
                vi: '01 · Mô hình tổng thể (Overall Model)',
              })}
            </p>
            <h3 className="mt-1 font-display text-xl font-bold text-slate-950 sm:text-2xl">
              {t({
                en: 'Strict Isolation: Staging (PaaS Render) vs Production (Hybrid Cloud)',
                vi: 'Phân tách cứng 2 môi trường Staging (PaaS) & Production (Hybrid Cloud)',
              })}
            </h3>
          </div>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-[11px] font-semibold text-slate-600">
            Zero Cross-Contamination · Dual APK Sandbox
          </span>
        </div>

        {/* Mobile Swipe Hint */}
        <p className="mb-2 flex items-center gap-1.5 font-mono text-[11px] text-slate-500 md:hidden">
          <MoveHorizontal className="h-3.5 w-3.5 text-orange-600" />
          <span>{t({ en: 'Swipe horizontally to explore diagram', vi: 'Vuốt ngang để xem toàn bộ sơ đồ' })}</span>
        </p>

        {/* Bright Architectural Overall Topology SVG */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-[#f8fafc] p-3 sm:p-4">
          <svg
            viewBox="0 0 1040 284"
            className="mx-auto w-full min-w-[740px]"
            role="img"
            aria-label="Overall Dual-Environment Hybrid Cloud Model"
          >
            <defs>
              <filter id="cardShadowLight" x="-8%" y="-8%" width="116%" height="124%">
                <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#0f172a" floodOpacity="0.06" />
              </filter>
            </defs>

            <rect
              x="20"
              y="52"
              width="212"
              height="178"
              rx="16"
              fill="#ffffff"
              stroke="#cbd5e1"
              strokeWidth="1.5"
              filter="url(#cardShadowLight)"
            />
            <text x="126" y="82" textAnchor="middle" fill="#64748b" fontFamily="monospace" fontSize="11" fontWeight="700">
              MULTI-PLATFORM CLIENTS
            </text>
            <rect x="38" y="98" width="176" height="50" rx="10" fill="#fffbeb" stroke="#f59e0b" strokeWidth="1.4" />
            <text x="126" y="120" textAnchor="middle" fill="#92400e" fontFamily="sans-serif" fontSize="13" fontWeight="700">
              MyChat Staging APK
            </text>
            <text x="126" y="137" textAnchor="middle" fill="#b45309" fontFamily="monospace" fontSize="10">
              com.mychat.staging
            </text>

            <rect x="38" y="160" width="176" height="50" rx="10" fill="#fff7ed" stroke="#ea580c" strokeWidth="1.6" />
            <text x="126" y="182" textAnchor="middle" fill="#0f172a" fontFamily="sans-serif" fontSize="13" fontWeight="700">
              MyChat Production APK
            </text>
            <text x="126" y="199" textAnchor="middle" fill="#ea580c" fontFamily="monospace" fontSize="10" fontWeight="600">
              com.mychat · MMKV &lt;50ms
            </text>

            <path
              d="M232 123H310C330 123 335 76 365 76H400"
              stroke="#d97706"
              strokeWidth="2.2"
              fill="none"
              strokeDasharray="5 4"
            />
            <polygon points="400,71 410,76 400,81" fill="#d97706" />
            <text x="316" y="64" textAnchor="middle" fill="#b45309" fontFamily="monospace" fontSize="10" fontWeight="700">
              api-render.minhng.id.vn
            </text>

            <rect x="412" y="22" width="608" height="98" rx="16" fill="#fffbeb" stroke="#fcd34d" strokeWidth="1.5" />
            <text x="434" y="48" fill="#b45309" fontFamily="monospace" fontSize="11" fontWeight="700">
              STAGING ENVIRONMENT · PAAS RENDER (DNS-ONLY)
            </text>
            <rect x="434" y="60" width="180" height="46" rx="10" fill="#ffffff" stroke="#fde68a" strokeWidth="1.4" />
            <text x="524" y="87" textAnchor="middle" fill="#1e293b" fontFamily="sans-serif" fontSize="12" fontWeight="700">
              Render Router + App
            </text>
            <path d="M614 83H666" stroke="#d97706" strokeWidth="2" />
            <rect x="668" y="60" width="180" height="46" rx="10" fill="#ffffff" stroke="#fde68a" strokeWidth="1.4" />
            <text x="758" y="87" textAnchor="middle" fill="#1e293b" fontFamily="sans-serif" fontSize="12" fontWeight="700">
              Isolated Staging DB
            </text>
            <text x="935" y="79" textAnchor="middle" fill="#92400e" fontFamily="monospace" fontSize="10" fontWeight="700">
              Safe QA / Testing
            </text>
            <text x="935" y="95" textAnchor="middle" fill="#b45309" fontFamily="monospace" fontSize="10">
              Zero Prod Data Risk
            </text>

            <path
              d="M232 185H310C330 185 335 204 365 204H400"
              stroke="#ea580c"
              strokeWidth="2.5"
              fill="none"
              className="svg-flow-animated"
            />
            <polygon points="400,199 410,204 400,209" fill="#ea580c" />
            <text x="316" y="226" textAnchor="middle" fill="#ea580c" fontFamily="monospace" fontSize="10" fontWeight="700">
              api.minhng.id.vn (Proxied)
            </text>

            <rect x="412" y="138" width="608" height="124" rx="16" fill="#fff7ed" stroke="#fdba74" strokeWidth="1.6" />
            <text x="434" y="164" fill="#c2410c" fontFamily="monospace" fontSize="11" fontWeight="700">
              PRODUCTION ENVIRONMENT · HYBRID CLOUD (ZERO-TRUST EDGE + K3S + AWS BURST)
            </text>

            <rect x="434" y="178" width="150" height="68" rx="10" fill="#ffffff" stroke="#f97316" strokeWidth="1.6" filter="url(#cardShadowLight)" />
            <text x="509" y="206" textAnchor="middle" fill="#0f172a" fontFamily="sans-serif" fontSize="12" fontWeight="700">
              Cloudflare LB
            </text>
            <text x="509" y="225" textAnchor="middle" fill="#ea580c" fontFamily="monospace" fontSize="10" fontWeight="600">
              WAF · HTTP/3 · SIN
            </text>

            <path d="M584 212H622" stroke="#059669" strokeWidth="2.2" />
            <rect x="624" y="178" width="182" height="68" rx="10" fill="#ffffff" stroke="#10b981" strokeWidth="1.6" filter="url(#cardShadowLight)" />
            <text x="715" y="205" textAnchor="middle" fill="#065f46" fontFamily="sans-serif" fontSize="12" fontWeight="700">
              Primary: qm-server
            </text>
            <text x="715" y="224" textAnchor="middle" fill="#475569" fontFamily="monospace" fontSize="10">
              K3s · Mongo rs0 · Redis
            </text>

            <path d="M806 212H840" stroke="#7c3aed" strokeWidth="2.2" strokeDasharray="4 3" />
            <rect x="842" y="178" width="162" height="68" rx="10" fill="#ffffff" stroke="#0284c7" strokeWidth="1.6" filter="url(#cardShadowLight)" />
            <text x="923" y="205" textAnchor="middle" fill="#075985" fontFamily="sans-serif" fontSize="12" fontWeight="700">
              Burst: AWS SG
            </text>
            <text x="923" y="224" textAnchor="middle" fill="#475569" fontFamily="monospace" fontSize="10">
              ALB · ECS · Lambda · S3
            </text>
          </svg>
        </div>

        {/* Comparison Table */}
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 pl-4 pr-4">{t({ en: 'Component', vi: 'Thành phần' })}</th>
                <th className="py-3.5 px-4 text-amber-700">
                  {t({ en: 'Staging (Testing)', vi: 'Staging (Thử nghiệm)' })}
                </th>
                <th className="py-3.5 pl-4 pr-4 text-orange-700">
                  {t({ en: 'Production (Self-Hosted K3s + AWS)', vi: 'Production (Tự chủ K3s + AWS)' })}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white text-slate-700">
              {ENV_COMPARISON.map((row, idx) => (
                <tr key={idx} className="transition-colors hover:bg-slate-50/80">
                  <td className="py-3.5 pl-4 pr-4 font-semibold text-slate-900">{t(row.aspect)}</td>
                  <td className="py-3.5 px-4 text-slate-600">{t(row.staging)}</td>
                  <td className="py-3.5 pl-4 pr-4 font-medium text-slate-800">{t(row.production)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* PART B: INTERACTIVE DETAILED SYSTEM ARCHITECTURE */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_12px_36px_-18px_rgba(15,23,42,0.08)] sm:p-8">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-orange-600">
              {t({
                en: '02 · Interactive System Architecture',
                vi: '02 · Mô hình kiến trúc hệ thống tương tác',
              })}
            </p>
            <h3 className="mt-1 font-display text-xl font-bold text-slate-950 sm:text-2xl">
              {t({
                en: 'Switch traffic modes & tap any node to inspect live configuration',
                vi: 'Chọn chế độ lưu lượng & bấm từng thành phần để xem cấu hình thực tế',
              })}
            </h3>
          </div>

          <div className="flex flex-wrap gap-2">
            {FLOW_MODES.map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setFlowMode(mode.id)}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-xs font-semibold transition-all sm:px-3.5',
                  flowMode === mode.id
                    ? mode.activeClass
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900'
                )}
              >
                {t(mode.label)}
              </button>
            ))}
          </div>
        </div>

        {/* Active Flow Description Banner */}
        <div className="mb-5 flex flex-col justify-between gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 sm:mb-6 sm:flex-row sm:items-center">
          <p className="text-xs leading-relaxed text-slate-700 sm:text-sm">
            {t(currentMode.summary)}
          </p>
          <span className="w-fit shrink-0 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 font-mono text-[11px] font-bold text-orange-700">
            {currentMode.weight}
          </span>
        </div>

        {/* Mobile Swipe Hint */}
        <p className="mb-2 flex items-center gap-1.5 font-mono text-[11px] text-slate-500 md:hidden">
          <MoveHorizontal className="h-3.5 w-3.5 text-orange-600" />
          <span>
            {t({
              en: 'Swipe horizontally & tap nodes to inspect specs',
              vi: 'Vuốt ngang & chạm vào từng node để xem thông số',
            })}
          </span>
        </p>

        {/* Detailed Multi-Layer Light Architectural Blueprint SVG */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-[#f8fafc] p-3 sm:p-4">
          <svg
            viewBox="0 0 1120 620"
            className="mx-auto w-full min-w-[820px]"
            role="img"
            aria-label="Interactive MyChat Hybrid Cloud System Architecture Diagram"
          >
            <defs>
              <filter id="nodeShadowLight" x="-8%" y="-8%" width="116%" height="124%">
                <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#0f172a" floodOpacity="0.07" />
              </filter>
            </defs>

            <rect
              x="430"
              y="22"
              width="668"
              height="278"
              rx="18"
              fill={isOnPremActive ? '#ecfdf5' : '#f1f5f9'}
              stroke={isOnPremActive ? '#10b981' : '#cbd5e1'}
              strokeOpacity={isOnPremActive ? 0.6 : 0.7}
              strokeWidth="1.6"
            />
            <text x="452" y="48" fill="#047857" fontFamily="monospace" fontSize="11" fontWeight="700">
              PRIMARY ON-PREMISE · qm-server (Ubuntu 26.04.1 LTS · 0 Open Inbound Ports)
            </text>

            <rect
              x="430"
              y="324"
              width="668"
              height="274"
              rx="18"
              fill={isAwsActive ? '#f0f9ff' : '#f1f5f9'}
              stroke={isAwsActive ? '#0284c7' : '#cbd5e1'}
              strokeOpacity={isAwsActive ? 0.6 : 0.7}
              strokeWidth="1.6"
            />
            <text x="452" y="350" fill="#0369a1" fontFamily="monospace" fontSize="11" fontWeight="700">
              BURST &amp; FAILOVER CLOUD · AWS ap-southeast-1 (Singapore · 2 AZs · Scale-to-Zero)
            </text>

            <path d="M174 285H226" stroke="#ea580c" strokeWidth="2.8" className="svg-flow-animated" />
            <polygon points="226,280 236,285 226,290" fill="#ea580c" />

            <path
              d="M388 250C410 250 412 130 452 130"
              fill="none"
              stroke={isOnPremActive ? '#059669' : '#cbd5e1'}
              strokeWidth={isOnPremActive ? 2.6 : 1.5}
              className={isOnPremActive ? 'svg-flow-animated' : undefined}
            />
            <text x="394" y="168" fill={isOnPremActive ? '#047857' : '#94a3b8'} fontFamily="monospace" fontSize="10" fontWeight="700">
              QUIC
            </text>

            <path
              d="M604 130H642"
              stroke={isOnPremActive ? '#059669' : '#cbd5e1'}
              strokeWidth={isOnPremActive ? 2.5 : 1.4}
              className={isOnPremActive ? 'svg-flow-animated' : undefined}
            />

            <path
              d="M784 130H824"
              stroke={isOnPremActive ? '#059669' : '#cbd5e1'}
              strokeWidth={isOnPremActive ? 2.5 : 1.4}
              className={isOnPremActive ? 'svg-flow-animated' : undefined}
            />

            <path
              d="M895 178V212"
              stroke={isOnPremActive ? '#d97706' : '#cbd5e1'}
              strokeWidth={isOnPremActive ? 2.4 : 1.3}
              className={isOnPremActive ? 'svg-flow-animated' : undefined}
            />
            <path
              d="M965 178C965 198 1005 194 1005 212"
              fill="none"
              stroke={flowMode === 'sync' ? '#7c3aed' : isOnPremActive ? '#dc2626' : '#cbd5e1'}
              strokeWidth={flowMode === 'sync' ? 2.8 : 2.1}
              className={isOnPremActive ? 'svg-flow-animated' : undefined}
            />

            <path
              d="M388 320C410 320 412 430 452 430"
              fill="none"
              stroke={isAwsActive ? '#0284c7' : '#cbd5e1'}
              strokeWidth={isAwsActive ? 2.6 : 1.5}
              className={isAwsActive ? 'svg-flow-animated' : undefined}
            />
            <text x="385" y="405" fill={isAwsActive ? '#0369a1' : '#94a3b8'} fontFamily="monospace" fontSize="10" fontWeight="700">
              HTTPS
            </text>

            <path
              d="M604 430H644"
              stroke={isAwsActive ? '#0284c7' : '#cbd5e1'}
              strokeWidth={isAwsActive ? 2.5 : 1.4}
              className={isAwsActive ? 'svg-flow-animated' : undefined}
            />

            <path
              d="M726 378V312C726 286 855 292 855 278"
              fill="none"
              stroke={isTailscaleActive ? '#7c3aed' : '#cbd5e1'}
              strokeWidth={isTailscaleActive ? 2.6 : 1.4}
              className={isTailscaleActive ? 'svg-flow-animated' : undefined}
            />
            <path
              d="M752 378V322C752 302 1005 302 1005 278"
              fill="none"
              stroke={isTailscaleActive ? '#7c3aed' : '#cbd5e1'}
              strokeWidth={isTailscaleActive ? 2.8 : 1.4}
              className={isTailscaleActive ? 'svg-flow-animated' : undefined}
            />

            <path
              d="M808 430H876"
              stroke={isDrActive ? '#e11d48' : '#cbd5e1'}
              strokeWidth={isDrActive ? 2.6 : 1.4}
              className={isDrActive ? 'svg-flow-animated' : undefined}
            />

            <path
              d="M895 278C895 316 978 316 978 378"
              fill="none"
              stroke={isDrActive ? '#e11d48' : '#94a3b8'}
              strokeWidth={isDrActive ? 2.4 : 1.3}
              strokeDasharray="4 4"
            />

            <path
              d="M528 530H644"
              stroke={isLambdaActive ? '#ea580c' : '#cbd5e1'}
              strokeWidth={isLambdaActive ? 2.5 : 1.3}
              className={isLambdaActive ? 'svg-flow-animated' : undefined}
            />
            <path
              d="M726 482V494"
              stroke={isLambdaActive ? '#ea580c' : '#cbd5e1'}
              strokeWidth={isLambdaActive ? 2.5 : 1.3}
            />
            <path
              d="M452 530C312 530 312 380 312 362"
              fill="none"
              stroke={isLambdaActive ? '#ea580c' : '#cbd5e1'}
              strokeWidth={isLambdaActive ? 2.4 : 1.2}
              className={isLambdaActive ? 'svg-flow-animated' : undefined}
            />

            <g onClick={() => setSelectedNode('client')} className={nodeClass('client', true)} filter="url(#nodeShadowLight)">
              <rect x="20" y="222" width="154" height="126" rx="14" fill="#ffffff" stroke={selectedNode === 'client' ? '#ea580c' : '#94a3b8'} strokeWidth={selectedNode === 'client' ? 2.6 : 1.4} />
              <text x="97" y="252" textAnchor="middle" fill="#64748b" fontFamily="monospace" fontSize="10" fontWeight="700">CLIENT TIER</text>
              <text x="97" y="276" textAnchor="middle" fill="#0f172a" fontFamily="sans-serif" fontSize="14" fontWeight="700">MyChat App</text>
              <text x="97" y="298" textAnchor="middle" fill="#ea580c" fontFamily="monospace" fontSize="10" fontWeight="600">REST + Socket.io</text>
              <text x="97" y="318" textAnchor="middle" fill="#64748b" fontFamily="monospace" fontSize="10">MMKV · Backoff</text>
            </g>

            <g onClick={() => setSelectedNode('cf-lb')} className={nodeClass('cf-lb', true)} filter="url(#nodeShadowLight)">
              <rect x="238" y="210" width="150" height="150" rx="14" fill="#fff7ed" stroke="#ea580c" strokeWidth={selectedNode === 'cf-lb' ? 2.8 : 1.8} />
              <text x="313" y="238" textAnchor="middle" fill="#c2410c" fontFamily="monospace" fontSize="10" fontWeight="700">TIER-1 GLOBAL LB</text>
              <text x="313" y="264" textAnchor="middle" fill="#0f172a" fontFamily="sans-serif" fontSize="14" fontWeight="700">Cloudflare SIN</text>
              <text x="313" y="286" textAnchor="middle" fill="#334155" fontFamily="monospace" fontSize="10" fontWeight="600">api.minhng.id.vn</text>
              <text x="313" y="306" textAnchor="middle" fill="#64748b" fontFamily="monospace" fontSize="10">WAF · TLS · HTTP/3</text>
              <rect x="256" y="320" width="114" height="24" rx="12" fill="#ea580c" />
              <text x="313" y="336" textAnchor="middle" fill="#ffffff" fontFamily="monospace" fontSize="10" fontWeight="700">
                {flowMode === 'normal' ? '100% / 0%' : flowMode === 'burst' ? '50% / 50%' : flowMode === 'failover' ? '0% / 100%' : 'Active Sync'}
              </text>
            </g>

            <g onClick={() => setSelectedNode('cloudflared')} className={nodeClass('cloudflared', isOnPremActive)} filter="url(#nodeShadowLight)">
              <rect x="452" y="84" width="152" height="92" rx="12" fill="#ffffff" stroke={selectedNode === 'cloudflared' ? '#ea580c' : '#10b981'} strokeWidth={selectedNode === 'cloudflared' ? 2.6 : 1.5} />
              <text x="528" y="108" textAnchor="middle" fill="#059669" fontFamily="monospace" fontSize="10" fontWeight="700">ZTNA TUNNEL</text>
              <text x="528" y="130" textAnchor="middle" fill="#0f172a" fontFamily="sans-serif" fontSize="13" fontWeight="700">cloudflared ×2</text>
              <text x="528" y="150" textAnchor="middle" fill="#64748b" fontFamily="monospace" fontSize="10">QUIC · 80Mi Cap</text>
            </g>

            <g onClick={() => setSelectedNode('traefik')} className={nodeClass('traefik', isOnPremActive)} filter="url(#nodeShadowLight)">
              <rect x="644" y="84" width="140" height="92" rx="12" fill="#ffffff" stroke={selectedNode === 'traefik' ? '#ea580c' : '#10b981'} strokeWidth={selectedNode === 'traefik' ? 2.6 : 1.5} />
              <text x="714" y="108" textAnchor="middle" fill="#059669" fontFamily="monospace" fontSize="10" fontWeight="700">INGRESS :80</text>
              <text x="714" y="130" textAnchor="middle" fill="#0f172a" fontFamily="sans-serif" fontSize="13" fontWeight="700">Traefik</text>
              <text x="714" y="150" textAnchor="middle" fill="#64748b" fontFamily="monospace" fontSize="10">chat_affinity</text>
            </g>

            <g onClick={() => setSelectedNode('k3s-backend')} className={nodeClass('k3s-backend', isOnPremActive)} filter="url(#nodeShadowLight)">
              <rect x="824" y="76" width="244" height="102" rx="12" fill="#ffffff" stroke={selectedNode === 'k3s-backend' ? '#ea580c' : '#10b981'} strokeWidth={selectedNode === 'k3s-backend' ? 2.6 : 1.6} />
              <text x="946" y="100" textAnchor="middle" fill="#059669" fontFamily="monospace" fontSize="10" fontWeight="700">K3S NAMESPACE: chat-prod</text>
              <text x="946" y="123" textAnchor="middle" fill="#0f172a" fontFamily="sans-serif" fontSize="14" fontWeight="700">chat-backend Pods (:5001)</text>
              <text x="946" y="144" textAnchor="middle" fill="#334155" fontFamily="monospace" fontSize="10">HPA 1→3 · RollingUpdate · preStop 5s</text>
              <text x="946" y="162" textAnchor="middle" fill="#64748b" fontFamily="monospace" fontSize="10">250m–750m CPU · 256Mi–450Mi RAM</text>
            </g>

            <g onClick={() => setSelectedNode('mongodb')} className={nodeClass('mongodb', isOnPremActive)} filter="url(#nodeShadowLight)">
              <rect x="800" y="212" width="148" height="66" rx="12" fill="#ffffff" stroke={selectedNode === 'mongodb' ? '#ea580c' : '#d97706'} strokeWidth={selectedNode === 'mongodb' ? 2.6 : 1.5} />
              <text x="874" y="237" textAnchor="middle" fill="#b45309" fontFamily="sans-serif" fontSize="13" fontWeight="700">MongoDB 8.0 rs0</text>
              <text x="874" y="257" textAnchor="middle" fill="#64748b" fontFamily="monospace" fontSize="10">0.5 GB Cap · Oplog</text>
            </g>

            <g onClick={() => setSelectedNode('redis')} className={nodeClass('redis', isOnPremActive || isTailscaleActive)} filter="url(#nodeShadowLight)">
              <rect x="960" y="212" width="118" height="66" rx="12" fill="#ffffff" stroke={selectedNode === 'redis' ? '#ea580c' : '#dc2626'} strokeWidth={selectedNode === 'redis' ? 2.6 : 1.5} />
              <text x="1019" y="237" textAnchor="middle" fill="#b91c1c" fontFamily="sans-serif" fontSize="13" fontWeight="700">Redis 8.0.5</text>
              <text x="1019" y="257" textAnchor="middle" fill="#64748b" fontFamily="monospace" fontSize="10">64 MB · Pub/Sub</text>
            </g>

            <g onClick={() => setSelectedNode('tailscale')} className={nodeClass('tailscale', isTailscaleActive)} filter="url(#nodeShadowLight)">
              <rect x="452" y="218" width="260" height="54" rx="12" fill="#f5f3ff" stroke={selectedNode === 'tailscale' ? '#ea580c' : '#7c3aed'} strokeWidth={selectedNode === 'tailscale' ? 2.6 : 1.5} />
              <text x="582" y="241" textAnchor="middle" fill="#6d28d9" fontFamily="sans-serif" fontSize="12" fontWeight="700">Tailscale WireGuard Mesh VPN</text>
              <text x="582" y="259" textAnchor="middle" fill="#5b21b6" fontFamily="monospace" fontSize="10">100.125.110.94 · cni0 10.42.0.1</text>
            </g>

            <g onClick={() => setSelectedNode('aws-alb')} className={nodeClass('aws-alb', isAwsActive)} filter="url(#nodeShadowLight)">
              <rect x="452" y="382" width="152" height="96" rx="12" fill="#ffffff" stroke={selectedNode === 'aws-alb' ? '#ea580c' : '#0284c7'} strokeWidth={selectedNode === 'aws-alb' ? 2.6 : 1.5} />
              <text x="528" y="406" textAnchor="middle" fill="#0369a1" fontFamily="monospace" fontSize="10" fontWeight="700">TIER-2 REGIONAL LB</text>
              <text x="528" y="429" textAnchor="middle" fill="#0f172a" fontFamily="sans-serif" fontSize="13" fontWeight="700">AWS ALB (SG)</text>
              <text x="528" y="449" textAnchor="middle" fill="#475569" fontFamily="monospace" fontSize="10">Idle 300s · Sticky</text>
              <text x="528" y="465" textAnchor="middle" fill="#64748b" fontFamily="monospace" fontSize="9">Health /health 10s</text>
            </g>

            <g onClick={() => setSelectedNode('aws-ecs')} className={nodeClass('aws-ecs', isAwsActive)} filter="url(#nodeShadowLight)">
              <rect x="644" y="382" width="164" height="96" rx="12" fill="#ffffff" stroke={selectedNode === 'aws-ecs' ? '#ea580c' : '#0284c7'} strokeWidth={selectedNode === 'aws-ecs' ? 2.6 : 1.5} />
              <text x="726" y="406" textAnchor="middle" fill="#0369a1" fontFamily="monospace" fontSize="10" fontWeight="700">PRIVATE SUBNETS</text>
              <text x="726" y="429" textAnchor="middle" fill="#0f172a" fontFamily="sans-serif" fontSize="13" fontWeight="700">AWS ECS Fargate</text>
              <text x="726" y="449" textAnchor="middle" fill="#0284c7" fontFamily="monospace" fontSize="10" fontWeight="600">
                {flowMode === 'normal' ? 'desiredCount = 0 ($0)' : '2–4 Spot Tasks Active'}
              </text>
              <text x="726" y="465" textAnchor="middle" fill="#64748b" fontFamily="monospace" fontSize="9">Cold Start 15–25s</text>
            </g>

            <g onClick={() => setSelectedNode('cloud-dr')} className={nodeClass('cloud-dr', isDrActive)} filter="url(#nodeShadowLight)">
              <rect x="876" y="382" width="192" height="96" rx="12" fill="#ffffff" stroke={selectedNode === 'cloud-dr' ? '#ea580c' : '#e11d48'} strokeWidth={selectedNode === 'cloud-dr' ? 2.6 : 1.5} />
              <text x="972" y="406" textAnchor="middle" fill="#be123c" fontFamily="monospace" fontSize="10" fontWeight="700">DISASTER RECOVERY</text>
              <text x="972" y="429" textAnchor="middle" fill="#0f172a" fontFamily="sans-serif" fontSize="13" fontWeight="700">S3 + Cloud DB CDC</text>
              <text x="972" y="449" textAnchor="middle" fill="#475569" fontFamily="monospace" fontSize="10">RPO &lt; 5s · mongodump</text>
              <text x="972" y="465" textAnchor="middle" fill="#64748b" fontFamily="monospace" fontSize="9">Change Streams Sync</text>
            </g>

            <g onClick={() => setSelectedNode('aws-lambda')} className={nodeClass('aws-lambda', isLambdaActive)} filter="url(#nodeShadowLight)">
              <rect x="452" y="496" width="616" height="78" rx="12" fill="#fff7ed" stroke="#ea580c" strokeOpacity={isLambdaActive ? 1 : 0.45} strokeWidth={selectedNode === 'aws-lambda' ? 2.6 : 1.5} />
              <text x="760" y="523" textAnchor="middle" fill="#c2410c" fontFamily="monospace" fontSize="11" fontWeight="700">
                AUTOMATED ORCHESTRATION · PROMETHEUS / DEAD-MAN SWITCH → API GATEWAY + AWS LAMBDA (&lt; 2s)
              </text>
              <text x="760" y="547" textAnchor="middle" fill="#334155" fontFamily="sans-serif" fontSize="12" fontWeight="500">
                Executes ecs:UpdateService + Cloudflare LB Weight API · CloudWatch Auto Scale-In to 0 after 15m idle
              </text>
            </g>
          </svg>
        </div>

        {/* Live Clicked Node Inspector */}
        <div className="mt-6 rounded-2xl border border-orange-200 bg-orange-50/40 p-4 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-2.5">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-orange-700">
                <Cpu className="h-3.5 w-3.5" />
                <span>{t(nodeDetail.zone)}</span>
              </span>
              <h4 className="mt-1 font-display text-lg font-bold text-slate-950 sm:text-xl">
                {nodeDetail.title}
              </h4>
            </div>
            <span className="rounded-full border border-orange-200 bg-white px-3 py-1 font-mono text-[10px] font-semibold text-slate-500">
              {t({ en: 'Tap any node to inspect', vi: 'Bấm bất kỳ node nào để xem' })}
            </span>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-slate-700 sm:text-sm">
            {t(nodeDetail.role)}
          </p>

          <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-3">
            {nodeDetail.specs.map((spec, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-slate-700 shadow-sm"
              >
                {t(spec)}
              </div>
            ))}
          </div>

          <div className="mt-4 overflow-x-auto rounded-xl bg-slate-900 px-3.5 py-2.5 font-mono text-[11px] text-orange-300 sm:px-4 sm:text-xs">
            <code>{nodeDetail.configSnippet}</code>
          </div>
        </div>
      </div>

      {/* Core Theoretical Pillars Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: ShieldCheck,
            title: { en: 'Zero-Trust Outbound', vi: 'Zero-Trust Không mở cổng' },
            desc: {
              en: 'cloudflared initiates outbound QUIC/HTTP3 (+ HTTP/2 fallback) tunnels—zero 80/443 ports exposed on the router.',
              vi: 'cloudflared khởi tạo đường hầm đi ra (QUIC/HTTP3 + HTTP/2 fallback), không mở cổng 80/443 trên Router.',
            },
            tint: 'border-emerald-200 bg-emerald-50 text-emerald-700',
          },
          {
            icon: Radio,
            title: { en: 'Hybrid Messaging', vi: 'Truyền thông Lai (Hybrid)' },
            desc: {
              en: 'Clean protocol split: REST HTTP/2 (Stateless), Socket.io WS (Realtime), FCM/APNs (Background) + Redis Pub/Sub.',
              vi: 'Tách rõ REST HTTP/2 (Stateless), Socket.io WS (Realtime), FCM/APNs (Background) + Redis Pub/Sub.',
            },
            tint: 'border-orange-200 bg-orange-50 text-orange-700',
          },
          {
            icon: Database,
            title: { en: 'CAP & Oplog CDC', vi: 'Định lý CAP & Oplog CDC' },
            desc: {
              en: 'MongoDB 8.0 Replica Set rs0 unlocks Multi-Document ACID Transactions and real-time Change Streams replication.',
              vi: 'MongoDB 8.0 Replica Set rs0 mở khóa Multi-Document ACID Transactions và luồng Change Streams dự phòng.',
            },
            tint: 'border-amber-200 bg-amber-50 text-amber-700',
          },
          {
            icon: Lock,
            title: { en: '3-Interface Host Bind', vi: 'Khóa 3 Giao diện mạng' },
            desc: {
              en: 'Strictly bound to 127.0.0.1, 10.42.0.1 (cni0), and 100.125.110.94 (Tailscale)—never exposed on 0.0.0.0.',
              vi: 'Chỉ bind 127.0.0.1, 10.42.0.1 (cni0) và 100.125.110.94 (Tailscale)—tuyệt đối không mở 0.0.0.0.',
            },
            tint: 'border-violet-200 bg-violet-50 text-violet-700',
          },
        ].map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-orange-300"
            >
              <div
                className={`mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl border ${card.tint}`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <h4 className="font-display text-base font-bold text-slate-900">{t(card.title)}</h4>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{t(card.desc)}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
