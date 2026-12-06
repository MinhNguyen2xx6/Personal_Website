import type { LocalizedText } from '@/context/LanguageContext';

export interface AboutHighlight {
  id: string;
  label: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  icon: 'focus' | 'architecture' | 'database';
}

export interface ProfileData {
  displayName: string;
  navbarLogo: string;
  greeting: LocalizedText;
  role: LocalizedText;
  availabilityText: LocalizedText;
  shortBio: LocalizedText;
  aboutParagraphs: LocalizedText[];
  highlights: AboutHighlight[];
  avatars: {
    primary: string;
    secondary: string;
    alt: string;
  };
  cvUrl: string;
  learnHubUrl: string;
  location: LocalizedText;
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
  greeting: {
    en: "Hello, I'm",
    vi: 'Xin chào, tôi là',
  },
  role: {
    en: 'Cloud, DevOps & Backend Engineer',
    vi: 'Kỹ sư Cloud, DevOps & Backend',
  },
  availabilityText: {
    en: 'Seeking DevOps / Cloud Intern opportunities',
    vi: 'Sẵn sàng cho cơ hội thực tập DevOps / Cloud',
  },
  shortBio: {
    en: 'Computer Networking & Data Communication student at UIT with hands-on experience in Linux, Docker, Kubernetes (K3s), CI/CD (GitHub Actions, GitLab CI, Jenkins, Ansible), GCP, and AWS—backed by Python & Node.js backend fundamentals.',
    vi: 'Sinh viên ngành Mạng máy tính & Truyền thông dữ liệu tại UIT, có kinh nghiệm thực chiến với Linux, Docker, Kubernetes (K3s), CI/CD (GitHub Actions, GitLab CI, Jenkins, Ansible), GCP và AWS—kết hợp nền tảng backend Python & Node.js.',
  },
  aboutParagraphs: [
    {
      en: "I'm Nguyễn Quang Minh, pursuing a Bachelor of Computer Network and Data Communication at UIT (University of Information Technology — VNUHCM, 2024–2028). I focus on building resilient backend systems, automating CI/CD delivery pipelines, and engineering hybrid-cloud Kubernetes infrastructure.",
      vi: 'Tôi là Nguyễn Quang Minh, sinh viên ngành Mạng máy tính & Truyền thông dữ liệu tại Trường Đại học Công nghệ Thông tin — ĐHQG TP.HCM (UIT, 2024–2028). Tôi tập trung xây dựng hệ thống backend chịu tải cao, tự động hóa quy trình CI/CD và thiết kế hạ tầng Kubernetes Hybrid Cloud.',
    },
    {
      en: 'From running self-hosted bare-metal K3s clusters behind Zero-Trust Cloudflare Tunnels to designing AWS Cloud Bursting & Failover topologies benchmarked with Grafana k6, I enjoy solving real production reliability challenges and sharing architecture knowledge through my interactive DevOps Learning Hub (/learn).',
      vi: 'Từ việc vận hành cụm K3s tự chủ trên máy chủ vật lý sau Cloudflare Tunnel Zero-Trust đến thiết kế mô hình AWS Cloud Bursting & Failover được kiểm thử bằng Grafana k6, tôi đam mê giải quyết các bài toán vận hành thực tế và chia sẻ kiến thức qua DevOps Learning Hub (/learn).',
    },
  ],
  highlights: [
    {
      id: 'focus',
      label: { en: 'Cloud & Orchestration', vi: 'Cloud & Điều phối' },
      title: { en: 'K3s, Docker, AWS & GCP', vi: 'K3s, Docker, AWS & GCP' },
      description: {
        en: 'Containerized deployments with Helm, Terraform IaC, Harbor, Rancher, and Hybrid Cloud failover.',
        vi: 'Triển khai container với Helm, Terraform IaC, Harbor, Rancher và chuyển mạch dự phòng Hybrid Cloud.',
      },
      icon: 'focus',
    },
    {
      id: 'architecture',
      label: { en: 'CI/CD & Networking', vi: 'CI/CD & Mạng' },
      title: { en: 'Zero-Trust & Automation', vi: 'Zero-Trust & Tự động hóa' },
      description: {
        en: 'GitHub Actions, GitLab CI, Jenkins, Ansible, Cloudflare Tunnel, Tailscale VPN, Linux & TCP/IP.',
        vi: 'GitHub Actions, GitLab CI, Jenkins, Ansible, Cloudflare Tunnel, Tailscale VPN, Linux & TCP/IP.',
      },
      icon: 'architecture',
    },
    {
      id: 'database',
      label: { en: 'Data & Observability', vi: 'Dữ liệu & Giám sát' },
      title: { en: 'MongoDB, Redis & Grafana', vi: 'MongoDB, Redis & Grafana' },
      description: {
        en: 'Memory-capped MongoDB Replica Sets, Redis Pub/Sub sync, PostgreSQL, Prometheus, Grafana & k6.',
        vi: 'MongoDB Replica Set khóa RAM, đồng bộ Redis Pub/Sub, PostgreSQL, Prometheus, Grafana & k6.',
      },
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
  location: {
    en: 'Thu Duc, Ho Chi Minh City, Vietnam',
    vi: 'Thủ Đức, TP. Hồ Chí Minh, Việt Nam',
  },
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
