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
    image: '/images/projects/mychat-architecture.svg',
    repoUrl: 'https://github.com/MinhNguyen2xx6',
    demoUrl: 'https://api.minhng.id.vn/health',
    caseStudyUrl: '/projects/mychat',
  },
];

export const shouldShowProjectsSection = projects.length > 0 || SHOW_EMPTY_PROJECTS;
