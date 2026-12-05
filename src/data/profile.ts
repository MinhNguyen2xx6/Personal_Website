export interface AboutHighlight {
  id: string;
  label: string;
  title: string;
  description: string;
  icon: 'focus' | 'architecture' | 'database';
}

export interface ProfileData {
  displayName: string;
  navbarLogo: string;
  greeting: string;
  role: string;
  availabilityText: string;
  shortBio: string;
  aboutParagraphs: string[];
  highlights: AboutHighlight[];
  avatars: {
    primary: string;
    secondary: string;
    alt: string;
  };
  cvUrl: string;
  learnHubUrl: string;
  location: string;
  email: string;
  socials: {
    github: string;
    linkedin: string;
    email: string;
    website: string;
  };
  lanyardBadge: {
    handle: string;
    role: string;
    org: string;
    domain: string;
    serial: string;
    stackLine: string;
  };
}

export const profile: ProfileData = {
  displayName: 'Minh Nguyen',
  navbarLogo: 'MinhNG',
  greeting: "Hello, I'm",
  role: 'Cloud, DevOps & Backend Engineer',
  availabilityText: 'Seeking DevOps / Cloud Intern opportunities',
  shortBio:
    'Computer Networking & Data Communication student at UIT with hands-on experience in Linux, Docker, Kubernetes (K3s), CI/CD (GitHub Actions, GitLab CI, Jenkins, Ansible), GCP, and AWS—backed by Python & Node.js backend fundamentals.',
  aboutParagraphs: [
    "I'm Nguyễn Quang Minh, pursuing a Bachelor of Computer Network and Data Communication at UIT (University of Information Technology — VNUHCM, 2024–2028). I focus on building resilient backend systems, automating CI/CD delivery pipelines, and engineering hybrid-cloud Kubernetes infrastructure.",
    'From running self-hosted bare-metal K3s clusters behind Zero-Trust Cloudflare Tunnels to designing AWS Cloud Bursting & Failover topologies benchmarked with Grafana k6, I enjoy solving real production reliability challenges and sharing architecture knowledge through my interactive DevOps Learning Hub (/learn).',
  ],
  highlights: [
    {
      id: 'focus',
      label: 'Cloud & Orchestration',
      title: 'K3s, Docker, AWS & GCP',
      description: 'Containerized deployments with Helm, Terraform IaC, Harbor, Rancher, and Hybrid Cloud failover.',
      icon: 'focus',
    },
    {
      id: 'architecture',
      label: 'CI/CD & Networking',
      title: 'Zero-Trust & Automation',
      description: 'GitHub Actions, GitLab CI, Jenkins, Ansible, Cloudflare Tunnel, Tailscale VPN, Linux & TCP/IP.',
      icon: 'architecture',
    },
    {
      id: 'database',
      label: 'Data & Observability',
      title: 'MongoDB, Redis & Grafana',
      description: 'Memory-capped MongoDB Replica Sets, Redis Pub/Sub sync, PostgreSQL, Prometheus, Grafana & k6.',
      icon: 'database',
    },
  ],
  avatars: {
    primary: '/images/avatar-1.jpg',
    secondary: '/images/avatar-2.jpg',
    alt: 'Portrait of Minh Nguyen',
  },
  cvUrl: '/assets/cv.pdf',
  learnHubUrl: '/learn/',
  location: 'Thu Duc, Ho Chi Minh City, Vietnam',
  email: 'quangminhanbu@gmail.com',
  socials: {
    github: 'https://github.com/MinhNguyen2xx6',
    linkedin: 'https://www.linkedin.com/in/minh-nguy%E1%BB%85n-48990939b/',
    email: 'mailto:quangminhanbu@gmail.com',
    website: 'https://minhng.id.vn',
  },
  lanyardBadge: {
    handle: 'MINHNG',
    role: 'CLOUD & DEVOPS',
    org: 'UIT • COMPUTER NETWORKING',
    domain: 'minhng.id.vn',
    serial: 'ID // MINH-2XX6',
    stackLine: 'K3S · DOCKER · AWS · GCP · TERRAFORM',
  },
};
