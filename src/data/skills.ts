import type { LocalizedText } from '@/context/LanguageContext';

export type ProficiencyLevel = 'Core' | 'Proficient' | 'Intermediate' | 'Exploring';

export type TechIconKey =
  | 'kubernetes'
  | 'docker'
  | 'aws'
  | 'gcp'
  | 'terraform'
  | 'github-actions'
  | 'prometheus'
  | 'mongodb'
  | 'redis'
  | 'linux';

export interface OrbitTechItem {
  id: TechIconKey;
  name: string;
  color: string;
}

export interface SkillItem {
  name: string;
  description: LocalizedText;
  proficiency: ProficiencyLevel;
}

export interface SkillCategory {
  id: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  icon: 'server' | 'cloud' | 'database';
  skills: SkillItem[];
}

export const proficiencyLabels: Record<ProficiencyLevel, LocalizedText> = {
  Core: { en: 'Core', vi: 'Cốt lõi' },
  Proficient: { en: 'Proficient', vi: 'Thành thạo' },
  Intermediate: { en: 'Intermediate', vi: 'Trung cấp' },
  Exploring: { en: 'Exploring', vi: 'Khám phá' },
};

export const orbitTechItems: OrbitTechItem[] = [
  { id: 'kubernetes', name: 'Kubernetes / K3s', color: '#326CE5' },
  { id: 'docker', name: 'Docker', color: '#2496ED' },
  { id: 'aws', name: 'AWS', color: '#FF9900' },
  { id: 'gcp', name: 'GCP', color: '#4285F4' },
  { id: 'terraform', name: 'Terraform', color: '#844FBA' },
  { id: 'github-actions', name: 'CI/CD', color: '#2088FF' },
  { id: 'prometheus', name: 'Prometheus', color: '#E6522C' },
  { id: 'mongodb', name: 'MongoDB', color: '#00ED64' },
  { id: 'redis', name: 'Redis', color: '#DC382D' },
  { id: 'linux', name: 'Linux', color: '#FCC624' },
];

export const skillCategories: SkillCategory[] = [
  {
    id: 'cloud-orchestration',
    title: { en: 'Cloud, IaC & Orchestration', vi: 'Cloud, IaC & Điều phối' },
    subtitle: {
      en: 'GCP, AWS, Kubernetes, Helm & Platform Tools',
      vi: 'GCP, AWS, Kubernetes, Helm & Công cụ nền tảng',
    },
    icon: 'cloud',
    skills: [
      {
        name: 'GCP & AWS Cloud',
        description: {
          en: 'GCP (GKE, GCE, Artifact Registry) and AWS (EC2, RDS, S3, ECS Fargate, ALB, Route 53).',
          vi: 'GCP (GKE, GCE, Artifact Registry) và AWS (EC2, RDS, S3, ECS Fargate, ALB, Route 53).',
        },
        proficiency: 'Proficient',
      },
      {
        name: 'Docker, Kubernetes (K3s) & Helm',
        description: {
          en: 'Multi-stage builds, RollingUpdate zero-downtime, HPA autoscaling, and Helm charts.',
          vi: 'Đóng gói multi-stage, RollingUpdate không gián đoạn, HPA tự co giãn và quản lý Helm charts.',
        },
        proficiency: 'Core',
      },
      {
        name: 'Terraform (IaC)',
        description: {
          en: 'Declarative cloud provisioning, VPC subnets, security groups, and reproducible stacks.',
          vi: 'Cấp phát hạ tầng đám mây bằng mã nguồn, VPC subnets, security groups và môi trường tái lập.',
        },
        proficiency: 'Proficient',
      },
      {
        name: 'Harbor & Rancher',
        description: {
          en: 'Private container image registry management and multi-cluster Kubernetes operations.',
          vi: 'Quản trị kho container image nội bộ và vận hành tập trung đa cụm Kubernetes.',
        },
        proficiency: 'Intermediate',
      },
    ],
  },
  {
    id: 'cicd-monitoring-networking',
    title: { en: 'CI/CD, Monitoring & Networking', vi: 'CI/CD, Giám sát & Mạng' },
    subtitle: {
      en: 'Automation, Observability & Linux Systems',
      vi: 'Tự động hóa, Observability & Hệ thống Linux',
    },
    icon: 'server',
    skills: [
      {
        name: 'GitHub Actions, GitLab CI & Jenkins',
        description: {
          en: 'Automated test, Docker build/push (GHCR), and release delivery pipelines.',
          vi: 'Tự động kiểm thử, build/push Docker image (GHCR) và phát hành phần mềm liên tục.',
        },
        proficiency: 'Core',
      },
      {
        name: 'Ansible & Automation',
        description: {
          en: 'Configuration management, server hardening, and repeatable Linux provisioning.',
          vi: 'Quản lý cấu hình hàng loạt, gia cố bảo mật máy chủ và cấp phát Linux tự động.',
        },
        proficiency: 'Proficient',
      },
      {
        name: 'Prometheus, Grafana & k6',
        description: {
          en: 'Metrics scraping, Alertmanager webhooks, dashboards, and load/chaos benchmarking.',
          vi: 'Thu thập metrics, cảnh báo Alertmanager webhook, dashboard và kiểm thử tải/chaos với k6.',
        },
        proficiency: 'Proficient',
      },
      {
        name: 'Linux, Bash/Shell & TCP/IP',
        description: {
          en: 'Ubuntu administration, systemd, cni0 routing, Cloudflare Tunnel (QUIC), and Tailscale VPN.',
          vi: 'Quản trị Ubuntu, systemd, định tuyến cni0, Cloudflare Tunnel (QUIC) và mạng riêng Tailscale VPN.',
        },
        proficiency: 'Core',
      },
    ],
  },
  {
    id: 'programming-databases',
    title: { en: 'Programming & Databases', vi: 'Lập trình & Cơ sở dữ liệu' },
    subtitle: {
      en: 'Backend Foundations & State Synchronization',
      vi: 'Nền tảng Backend & Đồng bộ trạng thái',
    },
    icon: 'database',
    skills: [
      {
        name: 'Python & Automation Scripting',
        description: {
          en: 'Backend APIs, DevOps tooling, system automation scripts, and data utilities.',
          vi: 'Xây dựng API backend, công cụ DevOps, script tự động hóa hệ thống và xử lý dữ liệu.',
        },
        proficiency: 'Core',
      },
      {
        name: 'JavaScript (Node.js) & C++',
        description: {
          en: 'Real-time Socket.io/Express services, TypeScript clients, and systems fundamentals.',
          vi: 'Dịch vụ thời gian thực Socket.io/Express, ứng dụng TypeScript và nền tảng hệ thống C++.',
        },
        proficiency: 'Core',
      },
      {
        name: 'MongoDB & Redis',
        description: {
          en: 'MongoDB 8.0 Replica Set (Oplog/CDC), Redis 8.0 Pub/Sub adapter, and strict RAM capping.',
          vi: 'MongoDB 8.0 Replica Set (Oplog/CDC), đồng bộ Redis 8.0 Pub/Sub và khóa cứng bộ nhớ RAM.',
        },
        proficiency: 'Core',
      },
      {
        name: 'PostgreSQL',
        description: {
          en: 'Relational schema design, indexing strategies, transactions, and query optimization.',
          vi: 'Thiết kế lược đồ quan hệ, chiến lược đánh chỉ mục, transaction và tối ưu truy vấn.',
        },
        proficiency: 'Proficient',
      },
    ],
  },
];
