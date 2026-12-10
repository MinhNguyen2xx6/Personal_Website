import type { LocalizedText } from '@/context/LanguageContext';

export interface Project {
  id: string;
  title: LocalizedText;
  subtitle?: LocalizedText;
  period?: LocalizedText;
  role?: LocalizedText;
  description: LocalizedText;
  highlights?: LocalizedText[];
  tech: string[];
  image: string;
  repoUrl: string;
  demoUrl?: string;
  caseStudyUrl?: string;
}

export const SHOW_EMPTY_PROJECTS = false;

export const projects: Project[] = [
  {
    id: 'mychat-hybrid-cloud',
    title: {
      en: 'MyChat — Hybrid Cloud Real-Time Messaging Platform',
      vi: 'MyChat — Nền tảng Nhắn tin Thời gian thực Hybrid Cloud',
    },
    subtitle: {
      en: 'Self-Hosted K3s + Cloudflare Zero-Trust + AWS Cloud Bursting & Failover',
      vi: 'K3s Tự chủ + Cloudflare Zero-Trust + Chia tải tràn & Dự phòng AWS',
    },
    period: {
      en: '10/2026 — Present',
      vi: '10/2026 — Hiện tại',
    },
    role: {
      en: 'Cloud & DevOps Engineer',
      vi: 'Kỹ sư Cloud & DevOps',
    },
    description: {
      en: 'Production-grade Hybrid Cloud architecture combining bare-metal Ubuntu K3s (qm-server), 2-replica Cloudflare QUIC Tunnel (zero open NAT ports), Traefik Sticky Sessions, memory-capped MongoDB 8.0 Replica Set & Redis 8.0 Pub/Sub over Tailscale VPN, automated AWS ECS/ALB Cloud Bursting, Android Gradle Flavors, and Grafana k6 load/chaos benchmarking.',
      vi: 'Kiến trúc Hybrid Cloud chuẩn Production kết hợp cụm K3s tự chủ trên máy chủ vật lý Ubuntu (qm-server), 2 bản sao Cloudflare QUIC Tunnel (không mở cổng NAT), Traefik Sticky Session, MongoDB 8.0 Replica Set & Redis 8.0 Pub/Sub khóa RAM qua Tailscale VPN, tự động chia tải tràn sang AWS ECS/ALB, Android Gradle Flavors và kiểm thử chịu tải bằng Grafana k6.',
    },
    highlights: [
      {
        en: 'Zero open inbound NAT ports via 2× cloudflared QUIC/HTTP3 tunnels',
        vi: 'Không mở bất kỳ cổng NAT inbound nào nhờ 2 bản sao cloudflared QUIC/HTTP3',
      },
      {
        en: 'MongoDB 8.0 rs0 (0.5 GB cap) & Redis 8.0 (64 MB LRU) over Tailscale VPN',
        vi: 'MongoDB 8.0 rs0 (khóa 0.5 GB RAM) & Redis 8.0 (khóa 64 MB LRU) qua Tailscale VPN',
      },
      {
        en: '2-tier Global Cloudflare LB + AWS Regional ALB (100/0 → 50/50 → 0/100 failover)',
        vi: 'Cân bằng tải 2 tầng Cloudflare Global LB + AWS ALB (100/0 → 50/50 → 0/100 failover)',
      },
      {
        en: 'k6 600-VU Hybrid Bursting & Chaos RTO benchmarking + Android Product Flavors',
        vi: 'Kiểm thử k6 600 VUs Cloud Bursting & Chaos RTO + phân tách Android Product Flavors',
      },
    ],
    tech: [
      'K3s / Kubernetes',
      'Docker',
      'Cloudflare Tunnel',
      'Traefik',
      'AWS ECS & ALB',
      'Tailscale VPN',
      'MongoDB 8.0 rs0',
      'Redis 8.0 Pub/Sub',
      'Prometheus / Grafana',
      'k6',
    ],
    image: '/images/projects/mychat-architecture.png',
    repoUrl: 'https://github.com/MinhNguyen2xx6',
    demoUrl: 'https://api.minhng.id.vn/health',
    caseStudyUrl: '/projects/mychat',
  },
  {
    id: 'openstack-rest-app',
    title: {
      en: 'OpenStack REST API Dashboard & Provisioning Tool',
      vi: 'OpenStack REST API Dashboard & Công cụ Tự động Cấp phát',
    },
    subtitle: {
      en: 'Pure Python REST Orchestration for Keystone, Nova, Neutron, Glance & Octavia',
      vi: 'Điều phối trực tiếp 5 dịch vụ OpenStack REST API bằng Python + Tkinter',
    },
    period: {
      en: '10/2026',
      vi: '10/2026',
    },
    role: {
      en: 'Cloud Automation Developer',
      vi: 'Lập trình viên Cloud Automation',
    },
    description: {
      en: 'Lightweight desktop cloud control plane built in Python (Tkinter + multithreaded Requests) that directly orchestrates 5 OpenStack HTTPS REST APIs without SDK overhead—supporting 1-click VPC/Subnet/Router provisioning, Cloud-Init Nginx web VM deployment, Floating IP binding, Octavia Load Balancer creation, elastic Scale Up/Down, and automated Windows .exe builds via GitHub Actions.',
      vi: 'Ứng dụng desktop quản trị đám mây viết bằng Python (Tkinter + Requests đa luồng) gọi trực tiếp 5 OpenStack HTTPS REST API mà không phụ thuộc SDK nặng—hỗ trợ cấp phát 1-click Mạng/Subnet/Router, khởi tạo máy ảo Web Nginx bằng Cloud-Init, gán Floating IP, tạo Octavia Load Balancer, Scale Up/Down và đóng gói tự động file .exe qua GitHub Actions.',
    },
    highlights: [
      {
        en: 'Direct HTTPS REST integration across Keystone v3, Nova v2.1, Neutron v2.0, Glance v2 & Octavia',
        vi: 'Gọi trực tiếp 5 HTTPS REST API: Keystone v3, Nova v2.1, Neutron v2.0, Glance v2 & Octavia',
      },
      {
        en: '1-click Auto Deploy: Network → 192.168.10.0/24 Subnet → Router GW → Cloud-Init Nginx VM → Floating IP',
        vi: 'Auto Deploy 1-click: Mạng → Subnet 192.168.10.0/24 → Router GW → VM Nginx Cloud-Init → Floating IP',
      },
      {
        en: 'Volume-backed Custom VM Builder + Elastic Scale Up/Down & Octavia LBaaS provisioning',
        vi: 'Trình tạo VM tùy chỉnh (Volume-backed) + Scale Up/Down linh hoạt & tạo Octavia Load Balancer',
      },
      {
        en: 'Automated Windows standalone .exe CI/CD pipeline with GitHub Actions & PyInstaller',
        vi: 'Pipeline GitHub Actions tự động biên dịch file .exe độc lập bằng PyInstaller',
      },
    ],
    tech: [
      'Python 3.10',
      'OpenStack REST API',
      'Keystone / Nova',
      'Neutron / Octavia',
      'Cloud-Init',
      'Tkinter',
      'GitHub Actions',
      'PyInstaller',
    ],
    image: '/images/projects/openstack-architecture.svg',
    repoUrl: 'https://github.com/MinhNguyen2xx6/OpenStack-REST-App',
    caseStudyUrl: '/projects/openstack',
  },
];

export const shouldShowProjectsSection = projects.length > 0 || SHOW_EMPTY_PROJECTS;
