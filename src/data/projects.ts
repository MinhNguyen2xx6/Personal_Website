export interface Project {
  id: string;
  title: string;
  subtitle?: string;
  period?: string;
  role?: string;
  description: string;
  highlights?: string[];
  tech: string[];
  image: string;
  repoUrl: string;
  demoUrl?: string;
  /**
   * Optional internal interactive case-study route (e.g. '/projects/mychat')
   * containing architecture diagrams, subsystem workflows, pipelines, and charts.
   */
  caseStudyUrl?: string;
}

/**
 * Empty-Projects Visibility Toggle:
 * - false: When `projects` is empty, hide the Projects section completely and
 *   omit the "Portfolio" link from the Navbar.
 * - true: When `projects` is empty, display a clean placeholder state with a
 *   direct GitHub CTA button.
 */
export const SHOW_EMPTY_PROJECTS = false;

export const projects: Project[] = [
  {
    id: 'mychat-hybrid-cloud',
    title: 'MyChat — Hybrid Cloud Real-Time Messaging Platform',
    subtitle: 'Self-Hosted K3s + Cloudflare Zero-Trust + AWS Cloud Bursting & Failover',
    period: '10/2026 — Present',
    role: 'Cloud & DevOps Engineer',
    description:
      'Production-grade Hybrid Cloud architecture combining bare-metal Ubuntu K3s (qm-server), 2-replica Cloudflare QUIC Tunnel (zero open NAT ports), Traefik Sticky Sessions, memory-capped MongoDB 8.0 Replica Set & Redis 8.0 Pub/Sub over Tailscale VPN, automated AWS ECS/ALB Cloud Bursting, Android Gradle Flavors, and Grafana k6 load/chaos benchmarking.',
    highlights: [
      'Zero open inbound NAT ports via 2× cloudflared QUIC/HTTP3 tunnels',
      'MongoDB 8.0 rs0 (0.5 GB cap) & Redis 8.0 (64 MB LRU) over Tailscale VPN',
      '2-tier Global Cloudflare LB + AWS Regional ALB (100/0 → 50/50 → 0/100 failover)',
      'k6 600-VU Hybrid Bursting & Chaos RTO benchmarking + Android Product Flavors',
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
