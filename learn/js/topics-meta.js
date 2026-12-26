// Metadata for all DevOps Learning Hub topics, Roadmap stages, and System Architecture nodes

window.DEVOPS_TOPICS = [
  {
    id: 'linux-networking',
    title: 'Linux & Networking Foundations',
    shortTitle: 'Linux & Network',
    icon: '🐧',
    faIcon: 'fa-brands fa-linux',
    category: 'Foundations',
    stage: 1,
    accent: 'gray',
    tags: ['Linux OS', 'Bash', 'TCP/IP', 'DNS', 'TLS/HTTP'],
    description: 'Nền tảng hệ điều hành Linux, systemd, Shell scripting, mô hình mạng TCP/IP, DNS, HTTP/HTTPS và debug hệ thống.',
    questionCount: 200
  },
  {
    id: 'scripting-git',
    title: 'Scripting & Automation (Bash, Python) + Git nâng cao',
    shortTitle: 'Scripting & Git',
    icon: '🐍',
    faIcon: 'fa-brands fa-git-alt',
    category: 'Foundations',
    stage: 1,
    accent: 'green',
    tags: ['Bash Strict', 'Python Ops', 'GitFlow/TBD', 'Rebase/Cherry-pick', 'Git Hooks'],
    description: 'Viết script Bash/Python an toàn cho vận hành hằng ngày, xử lý log, gọi REST API, troubleshoot và làm chủ Git nâng cao (GitFlow, Trunk-Based, rebase, cherry-pick, conflict, pre-commit hooks).',
    questionCount: 200,
    theoryCount: 8
  },
  {
    id: 'network-security',
    title: 'An toàn mạng máy tính (NT101)',
    shortTitle: 'Network Security',
    icon: '🛡️',
    faIcon: 'fa-solid fa-shield-halved',
    category: 'Security',
    stage: 1,
    accent: 'red',
    tags: ['NT101', 'DES/AES/RSA', 'PKI/IPSec/TLS', 'Firewall/Snort', 'Wi-Fi 802.11'],
    description: 'Trọn bộ An toàn mạng máy tính (NT101 — UIT): OSI/CIA/AAA & Defense in Depth, 5 giai đoạn Hacking & TCP/UDP Scan, Malware, Chạy tay Mã hóa Cổ điển, Chi tiết DES/AES, Diffie–Hellman/RSA, Hàm băm & Chữ ký số, PKI/IPSec/TLS/PGP/Kerberos, Firewall, IDS/IPS Snort & Wi-Fi.',
    questionCount: 200,
    theoryCount: 14
  },
  {
    id: 'docker',
    title: 'Docker & Containerization',
    shortTitle: 'Docker',
    icon: '🐳',
    faIcon: 'fa-brands fa-docker',
    category: 'Containers',
    stage: 2,
    accent: 'blue',
    tags: ['Containers', 'Dockerfile', 'Compose', 'Overlay2', 'Security'],
    description: 'Đóng gói và chạy ứng dụng với Docker Engine, Multi-stage build, Networking, Volumes, Docker Compose và bảo mật container.',
    questionCount: 200
  },
  {
    id: 'reverse-proxy-lb',
    title: 'Web Server, Reverse Proxy & Load Balancer',
    shortTitle: 'Proxy & Load Balancer',
    icon: '🔀',
    faIcon: 'fa-solid fa-shuffle',
    category: 'Traffic & Edge',
    stage: 2,
    accent: 'blue',
    tags: ['Nginx', 'HAProxy', 'Traefik/Caddy', 'TLS 1.3', 'Rate Limiting'],
    description: 'Cấu hình production cho Nginx, HAProxy, Traefik và Caddy: TLS 1.3/OCSP/HSTS, HTTP/2 & HTTP/3, Rate Limiting (Leaky/Token Bucket), thuật toán L4/L7 Load Balancing và tuning connection.',
    questionCount: 200,
    theoryCount: 8
  },
  {
    id: 'backend-db',
    title: 'Backend, Proxy & Databases',
    shortTitle: 'Backend & DB',
    icon: '🗄️',
    faIcon: 'fa-solid fa-database',
    category: 'Application & Data',
    stage: 2,
    accent: 'purple',
    tags: ['Nginx', 'API Gateway', 'PostgreSQL', 'Redis', 'Scaling'],
    description: 'Reverse Proxy, Load Balancing, Microservices, tối ưu truy vấn PostgreSQL, Redis Caching và zero-downtime migration.',
    questionCount: 200
  },
  {
    id: 'github-actions',
    title: 'GitHub Actions CI/CD',
    shortTitle: 'GitHub Actions',
    icon: '🚀',
    faIcon: 'fa-brands fa-github',
    category: 'CI/CD',
    stage: 3,
    accent: 'blue',
    tags: ['Workflows', 'Matrix', 'Runners', 'OIDC', 'Caching'],
    description: 'Tự động hóa build, test, security scan và deploy trên GitHub bằng Workflows, Reusable Actions, Environments và OIDC.',
    questionCount: 200
  },
  {
    id: 'gitlab-ci',
    title: 'GitLab CI/CD',
    shortTitle: 'GitLab CI',
    icon: '🦊',
    faIcon: 'fa-brands fa-gitlab',
    category: 'CI/CD',
    stage: 3,
    accent: 'amber',
    tags: ['.gitlab-ci.yml', 'Runners', 'DAG needs', 'Kaniko', 'DevSecOps'],
    description: 'Xây dựng pipeline CI/CD mạnh mẽ trên GitLab với DAG, Rules, Cache/Artifacts, Review Apps và GitLab Container Registry.',
    questionCount: 200
  },
  {
    id: 'jenkins',
    title: 'Jenkins Automation & CI/CD',
    shortTitle: 'Jenkins',
    icon: '🤖',
    faIcon: 'fa-brands fa-jenkins',
    category: 'CI/CD',
    stage: 3,
    accent: 'red',
    tags: ['Jenkinsfile', 'Groovy', 'Shared Lib', 'Agents', 'JCasC'],
    description: 'Thiết kế hệ thống CI/CD linh hoạt với kiến trúc Controller-Agent, Declarative Pipeline, Shared Libraries và K8s Agents.',
    questionCount: 200
  },
  {
    id: 'distributed-computing',
    title: 'Hệ tính toán phân bố & Cloud Computing (NT533)',
    shortTitle: 'Hệ tính toán phân bố',
    icon: '🌐',
    faIcon: 'fa-solid fa-network-wired',
    category: 'Distributed & Cloud',
    stage: 4,
    accent: 'green',
    tags: ['NT533', 'Week 1–2', 'Cloud 01–14', '90 Khái niệm', '350 Câu · Đề 30p/40p'],
    description: 'Trọng tâm thi Hệ tính toán phân bố & Cloud Computing (NT533 — Đề đóng): Week 1–2 (Laws, Cluster), Cloud 01–14 (Ảo hóa, OpenStack/Azure/FaaS, Docker Swarm vs K8s, Hadoop/HBase), Bảng tra cứu 90 khái niệm, 350 câu TN (gồm 150 câu chuẩn đề thi thật có đếm ngược 30p/40p) và Tự luận mẫu.',
    questionCount: 350,
    theoryCount: 15
  },
  {
    id: 'aws',
    title: 'AWS Solutions Architect Associate (SAA-C03 · VI · EN)',
    shortTitle: 'AWS SAA-C03',
    icon: '☁️',
    faIcon: 'fa-brands fa-aws',
    category: 'AWS Cloud',
    stage: 4,
    accent: 'blue',
    tags: ['AWS SAA-C03', 'In-Scope Services', 'VPC/IAM', 'Serverless', 'EN/VI'],
    description: 'Ôn thi AWS Certified Solutions Architect – Associate (SAA-C03) song ngữ Anh–Việt: 120+ dịch vụ In-Scope theo 4 câu hỏi cốt lõi, Hard Limits, Native Integrations, Scope, Network/Cross-Account, Trade-off Keywords & 500 câu hỏi.',
    questionCount: 500,
    theoryCount: 14,
    bilingual: true
  },
  {
    id: 'terraform',
    title: 'Terraform & Infrastructure as Code',
    shortTitle: 'Terraform',
    icon: '🏗️',
    faIcon: 'fa-solid fa-cubes',
    category: 'Cloud & Infra',
    stage: 4,
    accent: 'purple',
    tags: ['HCL', 'Remote State', 'Modules', 'Drift', 'GitOps'],
    description: 'Quản lý hạ tầng bằng code (IaC) với HCL, Providers, Remote State Locking, Modules, Workspaces và Terraform CI/CD.',
    questionCount: 200
  },
  {
    id: 'ansible',
    title: 'Configuration Management (Ansible)',
    shortTitle: 'Ansible',
    icon: '🔧',
    faIcon: 'fa-solid fa-screwdriver-wrench',
    category: 'Config Mgmt',
    stage: 4,
    accent: 'red',
    tags: ['Playbooks', 'Idempotency', 'Roles/Collections', 'Vault', 'Terraform + Ansible'],
    description: 'Tự động hóa cấu hình hệ điều hành, phần mềm và service bằng Ansible Agentless: Dynamic Inventory, Playbooks, Roles, Collections (FQCN), Ansible Vault, Execution Environments và phối hợp chuẩn với Terraform.',
    questionCount: 200,
    theoryCount: 8
  },
  {
    id: 'kubernetes',
    title: 'Kubernetes (K8s)',
    shortTitle: 'Kubernetes',
    icon: '☸️',
    faIcon: 'fa-solid fa-dharmachakra',
    category: 'Orchestration',
    stage: 5,
    accent: 'blue',
    tags: ['Pods', 'Deployments', 'Ingress', 'RBAC', 'Helm/HPA'],
    description: 'Điều phối container ở quy mô production: Control Plane, Workloads, Service/Ingress, Storage, Autoscaling và Troubleshooting.',
    questionCount: 200
  },
  {
    id: 'k8s-gitops',
    title: 'Kubernetes Ecosystem (Helm, Kustomize & Argo CD GitOps)',
    shortTitle: 'Helm, Kustomize & GitOps',
    icon: '🐙',
    faIcon: 'fa-solid fa-code-branch',
    category: 'GitOps & K8s',
    stage: 5,
    accent: 'purple',
    tags: ['Helm v3/OCI', 'Kustomize', 'Argo CD', 'Flux CD', 'ApplicationSet'],
    description: 'Đóng gói và triển khai Kubernetes chuẩn thực chiến: Helm v3 OCI Charts, Kustomize Overlays & Helm Inflator, luồng Pull-based GitOps với Argo CD (Sync Waves, ApplicationSet, App-of-Apps), Flux CD và Argo Rollouts.',
    questionCount: 200,
    theoryCount: 8
  },
  {
    id: 'kafka',
    title: 'Apache Kafka & Event Streaming',
    shortTitle: 'Apache Kafka',
    icon: '⚡',
    faIcon: 'fa-solid fa-bolt',
    category: 'Messaging & Streaming',
    stage: 5,
    accent: 'amber',
    tags: ['Topics', 'Partitions', 'KRaft', 'Consumer Group', 'EOS'],
    description: 'Hệ thống Event Streaming phân tán: Partitions, Replication/ISR, Producer/Consumer tuning, Kafka Connect và Schema Registry.',
    questionCount: 200
  },
  {
    id: 'devsecops-secrets',
    title: 'DevSecOps, Secrets Management & K8s RBAC',
    shortTitle: 'DevSecOps & Vault',
    icon: '🔐',
    faIcon: 'fa-solid fa-vault',
    category: 'DevSecOps',
    stage: 6,
    accent: 'red',
    tags: ['HashiCorp Vault', 'AWS Secrets/SSM', 'Trivy/SBOM', 'SonarQube', 'IAM & K8s RBAC'],
    description: 'Bảo mật chuỗi cung ứng phần mềm & vận hành container: HashiCorp Vault Dynamic Secrets, AWS Secrets Manager vs SSM Parameter Store, External Secrets Operator, Trivy SBOM/Cosign, SonarQube Quality Gate, IAM Least Privilege & Kubernetes RBAC.',
    questionCount: 200,
    theoryCount: 8
  },
  {
    id: 'caching-backup-dr',
    title: 'Caching, Object Storage, Backup & Disaster Recovery',
    shortTitle: 'Cache, Backup & DR',
    icon: '💾',
    faIcon: 'fa-solid fa-hard-drive',
    category: 'Resilience & DR',
    stage: 6,
    accent: 'amber',
    tags: ['Redis Patterns', 'S3 / R2 WORM', 'PostgreSQL PITR', 'RPO / RTO', '4 Chiến lược DR'],
    description: 'Thiết kế hệ thống bền bỉ dữ liệu: chiến lược Redis Caching & chống Stampede/Penetration, Object Storage S3/Cloudflare R2 & Object Lock WORM chống Ransomware, Backup/Restore PostgreSQL PITR (WAL) và lập kế hoạch RPO/RTO theo 4 cấp độ DR.',
    questionCount: 200,
    theoryCount: 8
  },
  {
    id: 'monitoring',
    title: 'Monitoring & Observability',
    shortTitle: 'Monitoring',
    icon: '📊',
    faIcon: 'fa-solid fa-chart-line',
    category: 'Observability',
    stage: 7,
    accent: 'green',
    tags: ['Prometheus', 'Grafana', 'Loki/ELK', 'OTel', 'SLI/SLO'],
    description: 'Giám sát 3 trụ cột Metrics, Logs, Traces với Prometheus, PromQL, Grafana, Alertmanager, ELK/Loki và OpenTelemetry.',
    questionCount: 200
  },
  {
    id: 'logging-tracing-sre',
    title: 'Logging, Distributed Tracing & Incident Response',
    shortTitle: 'Logs, Traces & SRE',
    icon: '🔎',
    faIcon: 'fa-solid fa-magnifying-glass-chart',
    category: 'Observability & SRE',
    stage: 7,
    accent: 'green',
    tags: ['Grafana Loki/ELK', 'OpenTelemetry', 'Jaeger/Tempo', 'Alertmanager', 'SLO Burn Rate'],
    description: 'Hoàn thiện 3 trụ cột Observability & quy trình SRE thực chiến: Logging quy mô lớn với Grafana Loki (LogQL) & ELK, OpenTelemetry Collector & Jaeger/Tempo Tracing, Alertmanager Routing/Inhibition, Multi-Window SLO Burn Rate Alerts và Blameless Postmortem.',
    questionCount: 200,
    theoryCount: 8
  },
  {
    id: 'finops',
    title: 'Cloud FinOps & Tối ưu Chi phí Cloud',
    shortTitle: 'Cloud FinOps',
    icon: '💰',
    faIcon: 'fa-solid fa-coins',
    category: 'FinOps',
    stage: 8,
    accent: 'amber',
    tags: ['FinOps FOCUS', 'Savings/RI/Spot', 'Right-Sizing', 'Kubecost/Karpenter', 'Infracost'],
    description: 'Kiểm soát và tối ưu hóa đơn Cloud theo chuẩn FinOps Foundation: đọc CUR & FOCUS, Tagging/Showback/Chargeback/Unit Economics, tối ưu Spot/Reserved/Savings Plans, Right-Sizing & ARM Graviton, triệt tiêu chi phí NAT/Egress và Kubecost/OpenCost/Infracost.',
    questionCount: 200,
    theoryCount: 8
  },
  {
    id: 'idp-platform-eng',
    title: 'Internal Developer Platform (IDP) & Platform Engineering',
    shortTitle: 'IDP & Backstage',
    icon: '🏛️',
    faIcon: 'fa-solid fa-layer-group',
    category: 'Platform Engineering',
    stage: 8,
    accent: 'purple',
    tags: ['Platform Eng', 'Golden Paths', 'Backstage', 'Crossplane/Score', 'DORA & SPACE'],
    description: 'Tư duy Platform-as-a-Product & Team Topologies: xây dựng Golden Paths tự phục vụ (Self-Service), triển khai Spotify Backstage (Software Catalog, Scaffolder, TechDocs, Soundcheck), Infrastructure Abstraction (Crossplane/Score) và đo lường DORA & SPACE.',
    questionCount: 200,
    theoryCount: 8
  }
];

window.TOPIC_MAP = Object.fromEntries(window.DEVOPS_TOPICS.map(t => [t.id, t]));

window.ROADMAP_STAGES = [
  {
    step: '01',
    name: 'Foundations — Linux, Scripting, Git & An toàn mạng',
    subtitle: 'Làm chủ hệ điều hành Linux, mạng TCP/IP, tự động hóa hằng ngày bằng Bash/Python + Git nâng cao và nền tảng An toàn mạng máy tính (NT101).',
    badge: 'Bắt buộc',
    accent: 'gray',
    layout: 'triple',
    nodes: [
      {
        topicId: 'linux-networking',
        role: 'Core Foundation',
        highlights: ['Linux FHS & Permissions', 'Systemd & Processes', 'TCP/IP, DNS, HTTP/TLS', 'SSH, Firewall & tcpdump']
      },
      {
        topicId: 'scripting-git',
        role: 'Automation & Git Pro',
        highlights: ['Bash Strict & Log Ops', 'Python API & Automation', 'GitFlow vs Trunk-Based', 'Rebase, Cherry-pick & Hooks']
      },
      {
        topicId: 'network-security',
        role: 'NT101 · Network Security',
        highlights: ['CIA/AAA & Hacking/Scan', 'Classical, DES, AES & RSA', 'PKI, IPSec, TLS & Kerberos', 'Firewall, Snort & Wi-Fi']
      }
    ]
  },
  {
    step: '02',
    name: 'Containers, Reverse Proxy & Application Runtime',
    subtitle: 'Đóng gói container với Docker, làm chủ Nginx/HAProxy/Traefik/Caddy tầng Reverse Proxy & Load Balancing và kiến trúc Backend/Database.',
    badge: 'Cốt lõi',
    accent: 'blue',
    layout: 'triple',
    nodes: [
      {
        topicId: 'docker',
        role: 'Containerization',
        highlights: ['Dockerfile & Multi-stage', 'Namespaces & cgroups', 'Networking & Volumes', 'Docker Compose & Security']
      },
      {
        topicId: 'reverse-proxy-lb',
        role: 'Edge & Traffic Control',
        highlights: ['Nginx, HAProxy, Traefik', 'TLS 1.3, HTTP/2 & HTTP/3', 'L4/L7 LB Algorithms', 'Rate Limiting & Keepalive']
      },
      {
        topicId: 'backend-db',
        role: 'App & Data Tier',
        highlights: ['API Gateway & Microservices', 'PostgreSQL MVCC & Index', 'PgBouncer & Read Replicas', 'Zero-downtime Migration']
      }
    ]
  },
  {
    step: '03',
    name: 'CI/CD Automation Pipelines',
    subtitle: 'Tự động hóa Build, Test, Security Scan và Deployment. Chọn làm chủ ít nhất 1–2 công cụ CI/CD chuẩn doanh nghiệp.',
    badge: 'Tự động hóa',
    accent: 'amber',
    layout: 'triple',
    nodes: [
      {
        topicId: 'github-actions',
        role: 'Cloud-native CI/CD',
        highlights: ['Workflows & Matrix', 'Caching & Artifacts', 'OIDC Keyless Deploy', 'Reusable Workflows']
      },
      {
        topicId: 'gitlab-ci',
        role: 'All-in-One DevSecOps',
        highlights: ['.gitlab-ci.yml & DAG', 'Runners & Kaniko', 'Review Apps & Rules', 'SAST/DAST Scanning']
      },
      {
        topicId: 'jenkins',
        role: 'Enterprise Automation',
        highlights: ['Controller & Agents', 'Declarative Jenkinsfile', 'Shared Libraries', 'K8s Dynamic Agents']
      }
    ]
  },
  {
    step: '04',
    name: 'Distributed Computing, Cloud, IaC & Config Management',
    subtitle: 'Hiểu sâu Hệ tính toán phân bố (NT533), thiết kế kiến trúc AWS SAA-C03, cấp phát hạ tầng với Terraform và cấu hình OS/service bằng Ansible.',
    badge: 'Hạ tầng & Cloud',
    accent: 'purple',
    layout: 'quad',
    nodes: [
      {
        topicId: 'distributed-computing',
        role: 'NT533 · Cloud & Distributed',
        highlights: ['Laws & Cluster HA/HPC/HTC', 'VM, Container & VXLAN', 'OpenStack, Azure & FaaS', 'HDFS, MapReduce & HBase']
      },
      {
        topicId: 'aws',
        role: 'AWS SAA-C03 · Bilingual VI/EN',
        highlights: ['120+ In-Scope Services', 'Hard Limits & Scope', 'Network & Cross-Account', 'Trade-offs · 500 Qs']
      },
      {
        topicId: 'terraform',
        role: 'Infrastructure as Code',
        highlights: ['HCL, Providers & Plan', 'Remote State & Lock', 'Reusable Modules', 'Drift & GitOps CI']
      },
      {
        topicId: 'ansible',
        role: 'Configuration Management',
        highlights: ['Agentless SSH & Idempotency', 'Playbooks, Roles & FQCN', 'Ansible Vault & EE/AAP', 'Terraform + Ansible Flow']
      }
    ]
  },
  {
    step: '05',
    name: 'Kubernetes, GitOps Ecosystem & Event Streaming',
    subtitle: 'Điều phối container trên Kubernetes, triển khai chuẩn GitOps bằng Helm/Kustomize/Argo CD và xử lý sự kiện phân tán với Apache Kafka.',
    badge: 'Production Scale',
    accent: 'blue',
    layout: 'triple',
    nodes: [
      {
        topicId: 'kubernetes',
        role: 'Container Orchestration',
        highlights: ['Control Plane & etcd', 'Pods, Deployments, STS', 'Services, Ingress & CNI', 'HPA, Probes & Scheduling']
      },
      {
        topicId: 'k8s-gitops',
        role: 'Helm · Kustomize · Argo CD',
        highlights: ['Helm v3 & OCI Registries', 'Kustomize Overlays/Patches', 'Argo CD Pull GitOps & Sync', 'Flux CD & Argo Rollouts']
      },
      {
        topicId: 'kafka',
        role: 'Event Streaming',
        highlights: ['Topics & Partitions', 'Replication, ISR & KRaft', 'Consumer Groups & Lag', 'EOS, Connect & Schema']
      }
    ]
  },
  {
    step: '06',
    name: 'DevSecOps, Secrets Management & Disaster Recovery',
    subtitle: 'Siết chặt bảo mật chuỗi cung ứng, quản trị secrets tập trung (Vault/KMS), K8s RBAC và đảm bảo sống sót dữ liệu với Redis Cache, S3/R2 WORM & DR.',
    badge: 'Bảo mật & Bền bỉ',
    accent: 'red',
    layout: 'dual',
    nodes: [
      {
        topicId: 'devsecops-secrets',
        role: 'DevSecOps & Vault',
        highlights: ['HashiCorp Vault & ESO', 'AWS Secrets vs SSM', 'Trivy SBOM & SonarQube', 'IAM Least Privilege & RBAC']
      },
      {
        topicId: 'caching-backup-dr',
        role: 'Cache · Storage · DR',
        highlights: ['Redis Patterns & Stampede', 'S3 / R2 & Object Lock WORM', 'PostgreSQL WAL & PITR', 'RPO/RTO & 4 DR Strategies']
      }
    ]
  },
  {
    step: '07',
    name: 'Full-Stack Observability & Incident Response (SRE)',
    subtitle: 'Làm chủ đủ 3 trụ cột Metrics (Prometheus/Grafana), Logs (Loki/ELK), Traces (OpenTelemetry/Jaeger) cùng SLO Burn Rate Alerts & Incident Response.',
    badge: 'Vận hành & SRE',
    accent: 'green',
    layout: 'dual',
    nodes: [
      {
        topicId: 'monitoring',
        role: 'Metrics & Dashboards',
        highlights: ['Prometheus & PromQL', 'Grafana Dashboards', '4 Golden Signals & RED', 'SLI / SLO & Exporters']
      },
      {
        topicId: 'logging-tracing-sre',
        role: 'Logs · Traces · Incident',
        highlights: ['Grafana Loki & ELK Stack', 'OTel Collector & Jaeger/Tempo', 'Alertmanager & Burn Rate', 'Sev1 Runbook & Postmortem']
      }
    ]
  },
  {
    step: '08',
    name: 'Cloud FinOps & Platform Engineering (IDP)',
    subtitle: 'Mở rộng lên tầm Senior/Staff: tối ưu hóa đơn Cloud theo chuẩn FinOps và xây dựng Internal Developer Platform (Golden Paths, Backstage) nâng trải nghiệm Dev.',
    badge: 'Mở rộng · Senior',
    accent: 'purple',
    layout: 'dual',
    nodes: [
      {
        topicId: 'finops',
        role: 'Cloud Cost Optimization',
        highlights: ['FinOps Domains & FOCUS', 'Spot, RI & Savings Plans', 'Right-Sizing & Graviton', 'Kubecost, Karpenter & Infracost']
      },
      {
        topicId: 'idp-platform-eng',
        role: 'IDP & Developer Experience',
        highlights: ['Team Topologies & Golden Paths', 'Backstage Catalog & Scaffolder', 'Crossplane & Score Spec', 'DORA & SPACE Metrics']
      }
    ]
  }
];

// Interactive System Architecture Blueprint Nodes & Details
window.ARCH_COMPONENTS = {
  client: {
    id: 'client',
    name: 'Client (Web / Mobile / API)',
    diagramTitle: 'Client',
    short: 'Web · Mobile · API',
    icon: '💻',
    topicId: 'linux-networking',
    relatedTopics: ['linux-networking', 'network-security'],
    zone: 'Edge',
    protocol: 'HTTPS / HTTP3 / WebSocket',
    summary: 'Người dùng cuối gửi yêu cầu từ trình duyệt, ứng dụng di động hoặc API client qua Internet. Truy vấn DNS để phân giải tên miền và thiết lập kết nối TLS 1.3.',
    responsibilities: [
      'Phân giải tên miền (DNS Resolution: A/AAAA/CNAME)',
      'Thiết lập TCP 3-way Handshake / QUIC & TLS 1.3 Encryption',
      'Gửi HTTP/2 hoặc HTTP/3 request kèm JWT/Session token'
    ]
  },
  edge: {
    id: 'edge',
    name: 'DNS · CDN · WAF',
    diagramTitle: 'DNS · CDN · WAF',
    short: 'Cloudflare · Route53',
    icon: '🌐',
    topicId: 'aws',
    relatedTopics: ['aws', 'network-security', 'distributed-computing'],
    zone: 'Edge',
    protocol: 'Anycast DNS · WAF · TLS',
    summary: 'Tầng biên (Edge) phân phối tài nguyên tĩnh gần người dùng nhất, chống tấn công DDoS/SQLi/XSS bằng WAF và điều hướng lưu lượng thông minh theo khu vực địa lý.',
    responsibilities: [
      'Cache ảnh, JS, CSS tại Edge Locations giảm độ trễ (LCP) & egress',
      'Chặn traffic độc hại tại WAF & Rate Limiting tầng biên',
      'Health-check failover giữa nhiều Region trên Cloud'
    ]
  },
  ingress: {
    id: 'ingress',
    name: 'Reverse Proxy & Load Balancer',
    diagramTitle: 'Proxy & LB',
    short: 'Nginx · HAProxy · Traefik',
    icon: '🔀',
    topicId: 'reverse-proxy-lb',
    relatedTopics: ['reverse-proxy-lb', 'backend-db', 'linux-networking'],
    zone: 'Traffic & Edge',
    protocol: 'L4 TCP / L7 HTTP · TLS 1.3',
    summary: 'Reverse Proxy & Load Balancer (Nginx, HAProxy, Traefik, Caddy, ALB/NLB) đảm nhiệm TLS Termination, định tuyến L7 theo host/path, thuật toán cân bằng tải (Least Conn, EWMA) và Rate Limiting.',
    responsibilities: [
      'TLS 1.3 Termination, OCSP Stapling, HSTS & forward X-Forwarded-For',
      'Định tuyến L7 (/api/orders → Order Service) & Canary traffic splitting',
      'Áp dụng Rate Limit (Leaky/Token Bucket), circuit breaking & keepalive pool'
    ]
  },
  secrets: {
    id: 'secrets',
    name: 'Secrets, DevSecOps & RBAC',
    diagramTitle: 'Vault & RBAC',
    short: 'Vault · KMS · ESO · Trivy',
    icon: '🔐',
    topicId: 'devsecops-secrets',
    relatedTopics: ['devsecops-secrets', 'network-security', 'aws'],
    zone: 'Security',
    protocol: 'OIDC · mTLS · Dynamic Leases',
    summary: 'Trung tâm quản lý bí mật & danh tính (HashiCorp Vault, AWS Secrets Manager/SSM, External Secrets Operator, K8s RBAC): cấp credentials động ngắn hạn, tự động rotate và kiểm soát quyền tối thiểu.',
    responsibilities: [
      'Cấp Dynamic DB Credentials & chứng chỉ PKI ngắn hạn (auto-revoke)',
      'Đồng bộ secret an toàn vào K8s qua External Secrets Operator (không commit Git)',
      'Thực thi IAM Least Privilege, IRSA/OIDC và Kubernetes RBAC theo namespace'
    ]
  },
  monitoring: {
    id: 'monitoring',
    name: 'Observability, SRE & FinOps',
    diagramTitle: 'Obs & FinOps',
    short: 'Prom · Loki · OTel · Cost',
    icon: '📊',
    topicId: 'logging-tracing-sre',
    relatedTopics: ['monitoring', 'logging-tracing-sre', 'finops'],
    zone: 'Observability & FinOps',
    protocol: 'PromQL · OTLP · FOCUS',
    summary: 'Hợp nhất 3 trụ cột Observability (Prometheus Metrics, Grafana Loki/ELK Logs, OpenTelemetry/Tempo Traces), cảnh báo SLO Burn Rate qua Alertmanager và theo dõi chi phí Cloud/K8s (Kubecost/OpenCost/FOCUS).',
    responsibilities: [
      'Thu thập Metrics, Logs, Distributed Traces có trace_id liên kết chéo',
      'Cảnh báo Multi-Window SLO Burn Rate qua Alertmanager tới Slack/PagerDuty',
      'Theo dõi Unit Economics, phát hiện idle resources & tối ưu hóa đơn Cloud'
    ]
  },
  idp: {
    id: 'idp',
    name: 'IDP, Golden Paths & Scripting',
    diagramTitle: 'IDP & Backstage',
    short: 'Backstage · Git · Scripts',
    icon: '🏛️',
    topicId: 'idp-platform-eng',
    relatedTopics: ['idp-platform-eng', 'scripting-git'],
    zone: 'Platform & DX',
    protocol: 'Software Catalog · Git Hooks',
    summary: 'Cổng nội bộ Internal Developer Platform (Backstage) kết hợp chuẩn Git Workflow (Trunk-Based/GitFlow) và bộ Bash/Python automation giúp lập trình viên tự khởi tạo service chuẩn production trong vài phút.',
    responsibilities: [
      'Khởi tạo microservice mới qua Backstage Scaffolder theo Golden Path sẵn sàng CI/CD & K8s',
      'Quản lý Software Catalog, TechDocs và chấm điểm chất lượng dịch vụ (Soundcheck)',
      'Chuẩn hóa Git hooks (pre-commit), nhánh phát triển và công cụ CLI/Script vận hành'
    ]
  },
  cicd: {
    id: 'cicd',
    name: 'CI/CD & DevSecOps Pipeline',
    diagramTitle: 'CI/CD Pipeline',
    short: 'GHA · GitLab · Jenkins · Trivy',
    icon: '🚀',
    topicId: 'github-actions',
    relatedTopics: ['github-actions', 'gitlab-ci', 'jenkins', 'devsecops-secrets'],
    zone: 'Delivery',
    protocol: 'Git Webhook · OIDC · SBOM',
    summary: 'Tự động hóa build, kiểm thử, quét lỗ hổng mã nguồn & container (SonarQube, Trivy SBOM), ký image (Cosign) và kiểm tra ước tính chi phí hạ tầng (Infracost) trên từng Pull Request.',
    responsibilities: [
      'Chạy Lint, Unit/Integration Test, SonarQube Quality Gate trên mọi PR/MR',
      'Build multi-stage Docker image, quét CVE bằng Trivy & ký chữ ký số Cosign',
      'Đẩy OCI artifact lên Registry và cập nhật tag bất biến (digest) sang GitOps repo'
    ]
  },
  gitops: {
    id: 'gitops',
    name: 'GitOps Controller (Argo CD / Flux)',
    diagramTitle: 'GitOps · Helm',
    short: 'Argo CD · Helm · Kustomize',
    icon: '🐙',
    topicId: 'k8s-gitops',
    relatedTopics: ['k8s-gitops', 'kubernetes'],
    zone: 'Delivery',
    protocol: 'Pull-based GitOps · OCI Helm',
    summary: 'Argo CD / Flux CD liên tục đối chiếu trạng thái thực tế trong cụm Kubernetes với Git repo (Single Source of Truth) dùng Helm Charts & Kustomize Overlays, tự động đồng bộ và chống drift.',
    responsibilities: [
      'Render manifest đa môi trường bằng Helm v3 OCI Charts & Kustomize Overlays',
      'Pull-based Reconciliation, Self-Heal chống sửa tay `kubectl edit` gây drift',
      'Triển khai đa cụm với ApplicationSet và Progressive Delivery (Canary/Blue-Green)'
    ]
  },
  terraform: {
    id: 'terraform',
    name: 'Terraform (IaC) & Ansible',
    diagramTitle: 'Terraform & Ansible',
    short: 'IaC · Config Mgmt · Cloud',
    icon: '🏗️',
    topicId: 'terraform',
    relatedTopics: ['terraform', 'ansible', 'aws', 'finops'],
    zone: 'Infra & Config',
    protocol: 'Cloud APIs · SSH Agentless',
    summary: 'Terraform khai báo & cấp phát tài nguyên Cloud (VPC, EKS, RDS, S3, IAM) với Remote State Locking & Infracost; Ansible tiếp nối cấu hình OS, hardening bảo mật và đồng bộ phần mềm bên trong VM/Node.',
    responsibilities: [
      'Terraform provisioning hạ tầng Cloud tái sử dụng theo Modules & Remote State',
      'Ansible cấu hình OS/service idempotent bằng Playbooks, Roles & Dynamic Inventory',
      'Chạy Infracost trên PR để dự báo chênh lệch chi phí Cloud trước khi apply'
    ]
  },
  k8s: {
    id: 'k8s',
    name: 'Kubernetes Cluster (EKS / GKE)',
    diagramTitle: 'Kubernetes Cluster',
    short: 'Container Orchestration',
    icon: '☸️',
    topicId: 'kubernetes',
    relatedTopics: ['kubernetes', 'k8s-gitops', 'finops'],
    zone: 'Compute',
    protocol: 'K8s API · CoreDNS · CNI',
    summary: 'Bộ não điều phối toàn bộ workload trên nhiều Worker Nodes: tự chữa lành Pod (self-healing), rolling update không downtime, HPA/VPA và Karpenter autoscaling tối ưu Spot/On-Demand.',
    responsibilities: [
      'Lập lịch (Scheduler) đặt Pod tối ưu tài nguyên, affinity & PodDisruptionBudget',
      'Tự động co giãn Pod (HPA/KEDA) và Node (Karpenter/Cluster Autoscaler)',
      'Cô lập mạng bằng NetworkPolicy, Service Mesh & kiểm soát quyền RBAC'
    ]
  },
  docker: {
    id: 'docker',
    name: 'Docker & OCI Containers',
    diagramTitle: 'Docker Pods',
    short: 'Multi-stage · Non-root · SBOM',
    icon: '🐳',
    topicId: 'docker',
    relatedTopics: ['docker', 'devsecops-secrets'],
    zone: 'Compute',
    protocol: 'containerd / OCI Image',
    summary: 'Mỗi Backend service và Worker được đóng gói thành OCI Image tối giản (distroless/multi-stage), chạy non-root với read-only rootfs bên trong Kubernetes Pods qua Linux Namespaces & cgroups.',
    responsibilities: [
      'Đảm bảo tính bất biến (immutable) từ môi trường dev đến staging và production',
      'Tối ưu dung lượng và giảm bề mặt tấn công với Multi-stage build & non-root user',
      'Gắn tag bất biến theo SHA256 digest & kèm chứng thực SBOM từ CI pipeline'
    ]
  },
  backend: {
    id: 'backend',
    name: 'Backend Microservices',
    diagramTitle: 'Backend APIs',
    short: 'REST · gRPC · OTel · Healthz',
    icon: '⚙️',
    topicId: 'backend-db',
    relatedTopics: ['backend-db', 'logging-tracing-sre', 'scripting-git'],
    zone: 'Compute',
    protocol: 'REST / gRPC / OTLP',
    summary: 'Các dịch vụ nghiệp vụ (API, Auth, Payment, Worker) xử lý logic chính, đọc/ghi Redis & PostgreSQL, phát sự kiện vào Kafka, xuất OpenTelemetry Traces/Metrics và structured JSON logs.',
    responsibilities: [
      'Xử lý nghiệp vụ với timeout, retry có jitter, idempotency key & circuit breaker',
      'Cung cấp /healthz, /readyz, /metrics và lan truyền W3C Trace Context (traceparent)',
      'Ghi structured JSON logs kèm trace_id ra stdout để Loki/Fluent Bit thu thập'
    ]
  },
  kafka: {
    id: 'kafka',
    name: 'Apache Kafka Cluster',
    diagramTitle: 'Apache Kafka',
    short: 'Topics · Partitions · KRaft',
    icon: '⚡',
    topicId: 'kafka',
    relatedTopics: ['kafka', 'distributed-computing'],
    zone: 'Streaming',
    protocol: 'Kafka Binary TCP · KRaft',
    summary: 'Xương sống giao tiếp bất đồng bộ (Event-Driven): tách rời (decouple) giữa các microservices, chịu tải đột biến (traffic spikes) và truyền luồng sự kiện thời gian thực bền vững.',
    responsibilities: [
      'Lưu trữ sự kiện theo Topic & Partition có Replication (ISR) chống mất dữ liệu',
      'Cho phép nhiều Consumer Group đọc song song (Email, Analytics, Audit, CDC)',
      'Giám sát Consumer Lag và hỗ trợ Exactly-Once Semantics (EOS) & Schema Registry'
    ]
  },
  redis: {
    id: 'redis',
    name: 'Redis Cache & Distributed Lock',
    diagramTitle: 'Redis Cache',
    short: 'Cache-Aside · Sentinel · Lock',
    icon: '🟥',
    topicId: 'caching-backup-dr',
    relatedTopics: ['caching-backup-dr', 'backend-db'],
    zone: 'Data & DR',
    protocol: 'RESP3 / TLS · Port 6379',
    summary: 'Bộ nhớ đệm trong RAM giảm tải 80–90% truy vấn đọc lặp lại xuống Database, đồng thời lưu Session, Rate Limiter và Distributed Lock với kiến trúc HA (Sentinel / Redis Cluster).',
    responsibilities: [
      'Áp dụng Cache-Aside / Write-Through kèm TTL có jitter chống Cache Avalanche',
      'Phòng thủ Cache Penetration (Bloom Filter / Null Cache) & Cache Stampede (Singleflight)',
      'Cấu hình maxmemory eviction (allkeys-lru/lfu) & persistence RDB/AOF phù hợp'
    ]
  },
  database: {
    id: 'database',
    name: 'PostgreSQL Database',
    diagramTitle: 'PostgreSQL DB',
    short: 'Primary · Replicas · WAL PITR',
    icon: '🗄️',
    topicId: 'backend-db',
    relatedTopics: ['backend-db', 'caching-backup-dr'],
    zone: 'Data & DR',
    protocol: 'TCP 5432 · TLS · WAL Stream',
    summary: 'Cơ sở dữ liệu quan hệ cốt lõi đảm bảo ACID, chạy kiến trúc Primary + Read Replicas qua Streaming Replication, tối ưu pool với PgBouncer và đẩy WAL liên tục cho Point-in-Time Recovery (PITR).',
    responsibilities: [
      'Lưu trữ giao dịch bền vững với MVCC, B-Tree/GIN Index & EXPLAIN ANALYZE',
      'Kết nối qua PgBouncer transaction pooling & credentials động từ Vault',
      'Thực hiện zero-downtime migration (Expand-and-Contract) & đẩy WAL archive liên tục'
    ]
  },
  backup: {
    id: 'backup',
    name: 'Object Storage, Backup & DR',
    diagramTitle: 'S3/R2 & DR',
    short: 'S3/R2 · WORM · RPO/RTO',
    icon: '💾',
    topicId: 'caching-backup-dr',
    relatedTopics: ['caching-backup-dr', 'aws', 'finops'],
    zone: 'Data & DR',
    protocol: 'S3 API · Object Lock · CRR',
    summary: 'Lưu trữ đối tượng (AWS S3 / Cloudflare R2 Zero-Egress) chứa media, base backup & WAL archives bất biến (Object Lock WORM chống Ransomware) và sao chép chéo vùng phục vụ Disaster Recovery đạt mục tiêu RPO/RTO.',
    responsibilities: [
      'Áp dụng quy tắc 3-2-1-1-0 với S3 Object Lock (Compliance WORM) chống mã hóa dữ liệu',
      'Tối ưu chi phí bằng Lifecycle Tiering (Intelligent-Tiering / Glacier) & Cloudflare R2',
      'Diễn tập định kỳ (GameDay) khôi phục PITR & failover theo chiến lược Pilot Light / Warm Standby'
    ]
  }
};

window.ARCH_FLOWS = {
  all: {
    label: 'Tất cả luồng',
    description: 'Toàn cảnh kiến trúc Production DevOps & Platform Engineering hiện đại: User Request, Event Streaming, IDP/CI/CD/GitOps/IaC, DevSecOps/Vault/DR và Observability/FinOps.'
  },
  request: {
    label: 'User Request',
    description: 'Luồng xử lý yêu cầu người dùng: Client → DNS/CDN/WAF → Reverse Proxy & LB (Nginx/HAProxy/Traefik) → K8s Backend Pods → Redis Cache / PostgreSQL.'
  },
  event: {
    label: 'Event-Driven',
    description: 'Luồng bất đồng bộ: Backend Microservices phát sự kiện vào Apache Kafka Topics → Consumer Workers xử lý song song & cập nhật PostgreSQL.'
  },
  cicd: {
    label: 'IDP · CI/CD · GitOps',
    description: 'Luồng bàn giao phần mềm & hạ tầng: Backstage IDP → CI/CD (GHA/GitLab/Jenkins) build OCI Image → Argo CD/Helm GitOps đồng bộ K8s; Terraform & Ansible cấp phát Cloud & cấu hình OS.'
  },
  security: {
    label: 'DevSecOps · Vault · DR',
    description: 'Luồng bảo mật & bền bỉ dữ liệu: WAF/TLS 1.3 tầng biên → Trivy/Cosign quét Image → Vault/ESO/RBAC cấp bí mật động cho K8s & DB → PostgreSQL đẩy WAL/Backup bất biến (WORM) sang S3/R2 DR.'
  },
  monitor: {
    label: 'Observability & FinOps',
    description: 'Luồng giám sát & tối ưu chi phí: Backend, Kafka, DB & Storage đẩy Metrics (Prometheus), Logs (Loki/ELK), Traces (OTel/Tempo) & dữ liệu Cost (Kubecost/FOCUS) về nền tảng Observability & FinOps.'
  }
};
