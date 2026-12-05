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
  description: string;
  proficiency: ProficiencyLevel;
}

export interface SkillCategory {
  id: string;
  title: string;
  subtitle: string;
  icon: 'server' | 'cloud' | 'database';
  skills: SkillItem[];
}

/**
 * 10 flagship technologies from Minh's CV displayed in the interactive 3D
 * elliptical Tech Stack orbit.
 */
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

/**
 * Complete technical skills aligned directly with Minh Nguyen's CV across
 * Cloud & IaC, Orchestration, CI/CD, Monitoring, Networking, Programming,
 * Databases, and Platform Tooling.
 */
export const skillCategories: SkillCategory[] = [
  {
    id: 'cloud-orchestration',
    title: 'Cloud, IaC & Orchestration',
    subtitle: 'GCP, AWS, Kubernetes, Helm & Platform Tools',
    icon: 'cloud',
    skills: [
      {
        name: 'GCP & AWS Cloud',
        description: 'GCP (GKE, GCE, Artifact Registry) and AWS (EC2, RDS, S3, ECS Fargate, ALB, Route 53).',
        proficiency: 'Proficient',
      },
      {
        name: 'Docker, Kubernetes (K3s) & Helm',
        description: 'Multi-stage builds, RollingUpdate zero-downtime, HPA autoscaling, and Helm charts.',
        proficiency: 'Core',
      },
      {
        name: 'Terraform (IaC)',
        description: 'Declarative cloud provisioning, VPC subnets, security groups, and reproducible stacks.',
        proficiency: 'Proficient',
      },
      {
        name: 'Harbor & Rancher',
        description: 'Private container image registry management and multi-cluster Kubernetes operations.',
        proficiency: 'Intermediate',
      },
    ],
  },
  {
    id: 'cicd-monitoring-networking',
    title: 'CI/CD, Monitoring & Networking',
    subtitle: 'Automation, Observability & Linux Systems',
    icon: 'server',
    skills: [
      {
        name: 'GitHub Actions, GitLab CI & Jenkins',
        description: 'Automated test, Docker build/push (GHCR), and release delivery pipelines.',
        proficiency: 'Core',
      },
      {
        name: 'Ansible & Automation',
        description: 'Configuration management, server hardening, and repeatable Linux provisioning.',
        proficiency: 'Proficient',
      },
      {
        name: 'Prometheus, Grafana & k6',
        description: 'Metrics scraping, Alertmanager webhooks, dashboards, and load/chaos benchmarking.',
        proficiency: 'Proficient',
      },
      {
        name: 'Linux, Bash/Shell & TCP/IP',
        description: 'Ubuntu administration, systemd, cni0 routing, Cloudflare Tunnel (QUIC), and Tailscale VPN.',
        proficiency: 'Core',
      },
    ],
  },
  {
    id: 'programming-databases',
    title: 'Programming & Databases',
    subtitle: 'Backend Foundations & State Synchronization',
    icon: 'database',
    skills: [
      {
        name: 'Python & Automation Scripting',
        description: 'Backend APIs, DevOps tooling, system automation scripts, and data utilities.',
        proficiency: 'Core',
      },
      {
        name: 'JavaScript (Node.js) & C++',
        description: 'Real-time Socket.io/Express services, TypeScript clients, and systems fundamentals.',
        proficiency: 'Core',
      },
      {
        name: 'MongoDB & Redis',
        description: 'MongoDB 8.0 Replica Set (Oplog/CDC), Redis 8.0 Pub/Sub adapter, and strict RAM capping.',
        proficiency: 'Core',
      },
      {
        name: 'PostgreSQL',
        description: 'Relational schema design, indexing strategies, transactions, and query optimization.',
        proficiency: 'Proficient',
      },
    ],
  },
];
