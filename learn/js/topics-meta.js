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
    id: 'monitoring',
    title: 'Monitoring & Observability',
    shortTitle: 'Monitoring',
    icon: '📊',
    faIcon: 'fa-solid fa-chart-line',
    category: 'Observability',
    stage: 6,
    accent: 'green',
    tags: ['Prometheus', 'Grafana', 'Loki/ELK', 'OTel', 'SLI/SLO'],
    description: 'Giám sát 3 trụ cột Metrics, Logs, Traces với Prometheus, PromQL, Grafana, Alertmanager, ELK/Loki và OpenTelemetry.',
    questionCount: 200
  }
];

window.TOPIC_MAP = Object.fromEntries(window.DEVOPS_TOPICS.map(t => [t.id, t]));

window.ROADMAP_STAGES = [
  {
    step: '01',
    name: 'Foundations — Hệ điều hành, Mạng & An toàn mạng',
    subtitle: 'Hiểu sâu Linux kernel, giao thức mạng TCP/IP và trọn bộ nền tảng An toàn mạng máy tính (NT101) từ Mật mã học đến Firewall, IDS/IPS & Wi-Fi.',
    badge: 'Bắt buộc',
    accent: 'gray',
    layout: 'dual',
    nodes: [
      {
        topicId: 'linux-networking',
        role: 'Core Foundation',
        highlights: ['Linux FHS & Permissions', 'Systemd & Processes', 'TCP/IP, DNS, HTTP/TLS', 'SSH, Firewall & tcpdump']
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
    name: 'Containers & Application Runtime',
    subtitle: 'Đóng gói ứng dụng bằng Docker và nắm vững tầng Backend, Reverse Proxy, Database & Cache.',
    badge: 'Cốt lõi',
    accent: 'blue',
    layout: 'dual',
    nodes: [
      {
        topicId: 'docker',
        role: 'Containerization',
        highlights: ['Dockerfile & Multi-stage', 'Namespaces & cgroups', 'Networking & Volumes', 'Docker Compose & Security']
      },
      {
        topicId: 'backend-db',
        role: 'App & Data Tier',
        highlights: ['Nginx & API Gateway', 'Load Balancing L4/L7', 'PostgreSQL MVCC & Index', 'Redis Cache & Scaling']
      }
    ]
  },
  {
    step: '03',
    name: 'CI/CD Automation Pipelines',
    subtitle: 'Tự động hóa Build, Test, Security Scan và Deployment. Chọn làm chủ ít nhất 1–2 công cụ.',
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
    name: 'Distributed Computing, Cloud & IaC',
    subtitle: 'Nắm vững nền tảng Hệ tính toán phân bố & Cloud Computing, thiết kế kiến trúc AWS SAA-C03 và quản lý hạ tầng bằng code.',
    badge: 'Hạ tầng & Cloud',
    accent: 'purple',
    layout: 'triple',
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
      }
    ]
  },
  {
    step: '05',
    name: 'Orchestration & Event-Driven Scale',
    subtitle: 'Vận hành hàng trăm microservices trên Kubernetes và xử lý dữ liệu thời gian thực với Kafka.',
    badge: 'Production Scale',
    accent: 'blue',
    layout: 'dual',
    nodes: [
      {
        topicId: 'kubernetes',
        role: 'Container Orchestration',
        highlights: ['Control Plane & etcd', 'Pods, Deployments, STS', 'Services, Ingress & CNI', 'HPA, RBAC & Helm']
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
    name: 'Observability, Monitoring & SRE',
    subtitle: 'Thu thập Metrics, Logs, Traces để phát hiện sự cố sớm, đảm bảo SLO và tối ưu độ tin cậy.',
    badge: 'Vận hành & SRE',
    accent: 'green',
    layout: 'single',
    nodes: [
      {
        topicId: 'monitoring',
        role: 'Metrics · Logs · Traces',
        highlights: ['Prometheus & PromQL', 'Grafana Dashboards', 'Loki / ELK Logging', 'OpenTelemetry & Alerts']
      }
    ]
  }
];

// Interactive System Architecture Blueprint Nodes & Details
window.ARCH_COMPONENTS = {
  client: {
    id: 'client',
    name: 'Client (Web / Mobile)',
    diagramTitle: 'Client',
    short: 'Web · Mobile · API',
    icon: '💻',
    topicId: 'linux-networking',
    relatedTopics: ['linux-networking', 'network-security'],
    zone: 'Edge',
    protocol: 'HTTPS / HTTP3 / WebSocket',
    summary: 'Người dùng cuối gửi yêu cầu từ trình duyệt, ứng dụng di động hoặc API client qua Internet. Truy vấn DNS để phân giải tên miền và thiết lập kết nối TLS.',
    responsibilities: [
      'Phân giải tên miền (DNS Resolution: A/AAAA/CNAME)',
      'Thiết lập TCP 3-way Handshake & TLS 1.3 Encryption',
      'Gửi HTTP/2 hoặc HTTP/3 request kèm JWT/Session token'
    ]
  },
  edge: {
    id: 'edge',
    name: 'DNS · CDN · WAF',
    diagramTitle: 'DNS · CDN · WAF',
    short: 'Cloudflare / Route53',
    icon: '🌐',
    topicId: 'aws',
    relatedTopics: ['aws', 'network-security', 'distributed-computing'],
    zone: 'Edge',
    protocol: 'Anycast DNS · TLS Termination',
    summary: 'Tầng biên (Edge) phân phối tài nguyên tĩnh gần người dùng nhất, chống tấn công DDoS/SQLi/XSS bằng WAF và điều hướng lưu lượng thông minh theo khu vực địa lý.',
    responsibilities: [
      'Cache ảnh, JS, CSS tại Edge Locations giảm độ trễ (LCP)',
      'Chặn traffic độc hại tại WAF & Rate Limiting tầng biên',
      'Health-check failover giữa nhiều Region trên Cloud'
    ]
  },
  ingress: {
    id: 'ingress',
    name: 'Load Balancer / Ingress',
    diagramTitle: 'LB / Ingress',
    short: 'ALB · Nginx · Gateway',
    icon: '🔀',
    topicId: 'backend-db',
    zone: 'Cloud',
    protocol: 'L4 TCP / L7 HTTP Routing',
    summary: 'Cân bằng tải (ALB/NLB) và Kubernetes Ingress Controller (Nginx/Envoy) tiếp nhận traffic từ Edge, giải mã SSL và định tuyến tới đúng Backend Service theo path/host.',
    responsibilities: [
      'SSL/TLS Termination & chuyển tiếp header X-Forwarded-For',
      'Định tuyến L7 (/api/orders → Order Service, /api/auth → Auth)',
      'Áp dụng Rate Limit, CORS và phân bổ tải đều đến các Pod khỏe mạnh'
    ]
  },
  k8s: {
    id: 'k8s',
    name: 'Kubernetes Cluster (EKS/GKE)',
    diagramTitle: 'Kubernetes Cluster',
    short: 'Container Orchestration',
    icon: '☸️',
    topicId: 'kubernetes',
    zone: 'Compute',
    protocol: 'K8s API · CoreDNS · CNI',
    summary: 'Bộ não điều phối toàn bộ container trên nhiều Worker Nodes: tự động khởi động lại Pod lỗi (self-healing), rolling update không downtime và autoscale theo CPU/RAM/custom metrics.',
    responsibilities: [
      'Lập lịch (Scheduler) đặt Pod tối ưu tài nguyên trên các Node',
      'Tự động co giãn số lượng Pod (HPA) và Node (Cluster Autoscaler)',
      'Quản lý cấu hình qua ConfigMap, Secret, RBAC & NetworkPolicy'
    ]
  },
  docker: {
    id: 'docker',
    name: 'Docker Containers',
    diagramTitle: 'Docker Pods',
    short: 'OCI Images · Runtime',
    icon: '🐳',
    topicId: 'docker',
    zone: 'Compute',
    protocol: 'containerd / OCI Image',
    summary: 'Mỗi Backend service và Worker được đóng gói thành Docker Image bất biến (immutable) và chạy cô lập bên trong Kubernetes Pods bằng Linux Namespaces và cgroups.',
    responsibilities: [
      'Đảm bảo môi trường đồng nhất từ máy dev tới staging và production',
      'Tối ưu dung lượng và bảo mật với Multi-stage build & non-root user',
      'Đẩy lên Container Registry (GHCR / ECR / GitLab Registry) gắn tag theo Git SHA'
    ]
  },
  backend: {
    id: 'backend',
    name: 'Backend Microservices',
    diagramTitle: 'Backend APIs',
    short: 'API · Auth · Workers',
    icon: '⚙️',
    topicId: 'backend-db',
    zone: 'Compute',
    protocol: 'REST / gRPC / Healthz',
    summary: 'Các dịch vụ nghiệp vụ (API Service, Auth, Payment, Worker) xử lý logic chính, đọc/ghi cache & database, phát sự kiện bất đồng bộ sang Kafka và xuất metrics cho Prometheus.',
    responsibilities: [
      'Xử lý nghiệp vụ đồng bộ qua REST/gRPC với timeout & circuit breaker',
      'Cung cấp endpoint /healthz, /readyz và /metrics cho K8s & Prometheus',
      'Ghi structured JSON logs ra stdout để hệ thống Logging thu thập'
    ]
  },
  kafka: {
    id: 'kafka',
    name: 'Apache Kafka Cluster',
    diagramTitle: 'Apache Kafka',
    short: 'Topics · Partitions',
    icon: '⚡',
    topicId: 'kafka',
    zone: 'Data',
    protocol: 'Kafka Binary TCP · Partitions',
    summary: 'Xương sống giao tiếp bất đồng bộ (Event-Driven): tách rời (decouple) giữa các microservices, chịu tải đột biến (traffic spikes) và truyền luồng sự kiện thời gian thực bền vững.',
    responsibilities: [
      'Lưu trữ sự kiện theo Topic & Partition có Replication (ISR) chống mất dữ liệu',
      'Cho phép nhiều Consumer Group đọc song song (Email, Analytics, Audit)',
      'Kết nối CDC (Debezium) hoặc Data Warehouse qua Kafka Connect'
    ]
  },
  redis: {
    id: 'redis',
    name: 'Redis Cache & Session',
    diagramTitle: 'Redis Cache',
    short: 'In-Memory · Rate Limit',
    icon: '🟥',
    topicId: 'backend-db',
    zone: 'Data',
    protocol: 'RESP / TCP 6379',
    summary: 'Bộ nhớ đệm siêu tốc trong RAM giúp giảm tải 80–90% truy vấn đọc lặp lại xuống Database, đồng thời lưu Session, Distributed Lock và bộ đếm Rate Limiter.',
    responsibilities: [
      'Áp dụng mô hình Cache-Aside với TTL hợp lý để giảm latency dưới 1ms',
      'Chống Cache Stampede / Penetration và cấu hình eviction (allkeys-lru)',
      'Hỗ trợ Redis Sentinel / Cluster để đảm bảo High Availability'
    ]
  },
  database: {
    id: 'database',
    name: 'PostgreSQL Database',
    diagramTitle: 'PostgreSQL DB',
    short: 'Primary · Read Replicas',
    icon: '🗄️',
    topicId: 'backend-db',
    zone: 'Data',
    protocol: 'TCP 5432 · TLS · WAL',
    summary: 'Cơ sở dữ liệu quan hệ cốt lõi đảm bảo tính toàn vẹn ACID, chạy kiến trúc Primary + Read Replicas qua Streaming Replication và backup Point-in-Time Recovery (PITR).',
    responsibilities: [
      'Lưu trữ dữ liệu giao dịch bền vững với MVCC và Write-Ahead Log (WAL)',
      'Tối ưu hiệu năng bằng B-Tree/GIN Index, EXPLAIN ANALYZE và PgBouncer',
      'Thực hiện zero-downtime schema migration theo mẫu Expand-and-Contract'
    ]
  },
  cicd: {
    id: 'cicd',
    name: 'CI/CD Pipeline',
    diagramTitle: 'CI/CD Pipeline',
    short: 'GH Actions · GitLab · Jenkins',
    icon: '🚀',
    topicId: 'github-actions',
    relatedTopics: ['github-actions', 'gitlab-ci', 'jenkins'],
    zone: 'Delivery',
    protocol: 'Git Webhook · OIDC · Helm',
    summary: 'Tự động hóa toàn bộ vòng đời từ khi dev push code: chạy Lint, Unit/Integration Test, quét bảo mật (SAST/Trivy), build Docker Image, push Registry và deploy lên Kubernetes.',
    responsibilities: [
      'Chạy kiểm thử tự động trên mỗi Pull Request / Merge Request',
      'Build & sign Docker image, đẩy lên Container Registry',
      'Deploy lên Staging/Production theo chiến lược Rolling/Canary/GitOps'
    ]
  },
  terraform: {
    id: 'terraform',
    name: 'Terraform (IaC) & Cloud',
    diagramTitle: 'Terraform IaC',
    short: 'VPC · EKS · RDS · IAM',
    icon: '🏗️',
    topicId: 'terraform',
    relatedTopics: ['terraform', 'aws', 'distributed-computing'],
    zone: 'Infra',
    protocol: 'Cloud APIs · Remote State',
    summary: 'Khai báo toàn bộ hạ tầng Cloud (VPC, Subnets, EKS/GKE, RDS, MSK Kafka, IAM Roles) bằng code HCL trong Git. Mọi thay đổi hạ tầng đều được review qua `terraform plan` trước khi apply.',
    responsibilities: [
      'Khởi tạo đồng bộ môi trường Dev / Staging / Prod bằng Modules',
      'Lưu Remote State tập trung (S3/GCS) kèm State Locking chống xung đột',
      'Phát hiện Drift và kiểm tra bảo mật hạ tầng tự động trong CI'
    ]
  },
  monitoring: {
    id: 'monitoring',
    name: 'Monitoring & Observability',
    diagramTitle: 'Monitoring Stack',
    short: 'Prometheus · Grafana · Loki',
    icon: '📊',
    topicId: 'monitoring',
    zone: 'Observability',
    protocol: 'Pull /metrics · OTLP · Log Ship',
    summary: 'Thu thập liên tục Metrics (Prometheus), Logs tập trung (Loki/ELK) và Distributed Traces (OpenTelemetry/Tempo) từ toàn bộ K8s, Backend, Kafka, Database để vẽ Dashboard trên Grafana và bắn Alert.',
    responsibilities: [
      'Theo dõi 4 Golden Signals: Latency, Traffic, Errors, Saturation',
      'Trực quan hóa sức khỏe toàn hệ thống trên Grafana Dashboards',
      'Cảnh báo tức thì qua Alertmanager tới Slack/PagerDuty khi vượt ngưỡng SLO'
    ]
  }
};

window.ARCH_FLOWS = {
  all: {
    label: 'Tất cả luồng',
    description: 'Toàn cảnh kiến trúc hệ thống Production hiện đại: Traffic người dùng, Event Streaming, CI/CD, IaC và Observability.'
  },
  request: {
    label: 'User Request',
    description: 'Luồng xử lý yêu cầu người dùng: Client → DNS/CDN/WAF → Load Balancer/Ingress → K8s Backend (Docker) → Redis Cache / PostgreSQL.'
  },
  event: {
    label: 'Event-Driven',
    description: 'Luồng bất đồng bộ: Backend Service phát sự kiện vào Apache Kafka Topics → Consumer Workers xử lý song song & cập nhật Database.'
  },
  cicd: {
    label: 'CI/CD & IaC',
    description: 'Luồng bàn giao phần mềm & hạ tầng: GitHub Actions / GitLab / Jenkins build Docker Image → Deploy vào K8s; Terraform cấp phát hạ tầng Cloud.'
  },
  monitor: {
    label: 'Observability',
    description: 'Luồng giám sát: Prometheus thu thập Metrics, Fluent Bit/Promtail gom Logs (Loki/ELK), OTel thu Traces từ K8s, Backend, Kafka & DB → Grafana & Alerts.'
  }
};
