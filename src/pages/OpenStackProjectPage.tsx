import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Cpu,
  GitBranch,
  Github,
  Layers,
  Menu,
  MoveHorizontal,
  Sliders,
  Terminal,
  X,
} from 'lucide-react';
import { LanguageToggle } from '@/components/LanguageToggle';
import { useLanguage, type LocalizedText } from '@/context/LanguageContext';
import { profile } from '@/data/profile';
import { cn } from '@/lib/utils';

interface OpenStackProjectPageProps {
  onBackHome: () => void;
}

type OsNodeId = 'gui' | 'keystone' | 'nova' | 'neutron' | 'glance' | 'octavia';

interface OsNodeSpec {
  id: OsNodeId;
  title: string;
  badge: string;
  role: LocalizedText;
  bullets: LocalizedText[];
  snippet: string;
}

const OS_NODE_SPECS: Record<OsNodeId, OsNodeSpec> = {
  gui: {
    id: 'gui',
    title: 'Python Tkinter Control Plane (Open_Stack.py)',
    badge: 'DESKTOP CLIENT · ASYNC THREADS',
    role: {
      en: 'Non-blocking desktop GUI with 3 tabbed modules and a live green-on-dark REST API console log. Dispatches every HTTP call via daemon threading.Thread so UI remains responsive.',
      vi: 'Giao diện desktop gồm 3 tab chức năng kèm khung log REST API trực tiếp. Mọi yêu cầu HTTP chạy trên luồng nền daemon threading.Thread để giao diện không bao giờ bị treo.',
    },
    bullets: [
      {
        en: 'Auto-loads OS_USERNAME, OS_PASSWORD & OS_PROJECT_NAME from environment variables',
        vi: 'Tự đọc biến môi trường OS_USERNAME, OS_PASSWORD & OS_PROJECT_NAME khi khởi chạy',
      },
      {
        en: 'Zero heavy OpenStack SDK dependency — pure requests + JSON orchestration',
        vi: 'Không phụ thuộc OpenStack SDK nặng — điều phối thuần qua requests + JSON',
      },
    ],
    snippet: 'threading.Thread(target=func, args=args, daemon=True).start()',
  },
  keystone: {
    id: 'keystone',
    title: 'Keystone Identity v3',
    badge: 'AUTH · POST /v3/auth/tokens',
    role: {
      en: 'Authenticates user credentials scoped to the UIT OpenStack project (Default domain) and extracts the X-Subject-Token header + project ID for all downstream REST calls.',
      vi: 'Xác thực tài khoản theo phạm vi project trên cụm OpenStack UIT (domain Default), trích xuất header X-Subject-Token và project_id dùng chung cho mọi API phía sau.',
    },
    bullets: [
      {
        en: 'Endpoint: https://cloud-identity.uitiot.vn/v3/auth/tokens (HTTP 201 Created)',
        vi: 'Endpoint: https://cloud-identity.uitiot.vn/v3/auth/tokens (HTTP 201 Created)',
      },
      {
        en: 'Injects {"X-Auth-Token": token} across Nova, Neutron, Glance & Octavia',
        vi: 'Gắn header {"X-Auth-Token": token} cho Nova, Neutron, Glance và Octavia',
      },
    ],
    snippet: 'POST /v3/auth/tokens -> res.headers["X-Subject-Token"]',
  },
  nova: {
    id: 'nova',
    title: 'Nova Compute v2.1',
    badge: 'COMPUTE · /v2.1/servers',
    role: {
      en: 'Discovers flavors & running instances, boots volume-backed VMs (block_device_mapping_v2 with delete_on_termination: True), injects Base64 Cloud-Init Nginx scripts, attaches Floating IPs, and executes Scale Up/Down.',
      vi: 'Liệt kê flavor & máy ảo, tạo VM chạy volume (block_device_mapping_v2 kèm delete_on_termination: True), nhúng Cloud-Init Base64 cài sẵn Nginx, gán Floating IP và hỗ trợ Scale Up/Down.',
    },
    bullets: [
      {
        en: 'Injects Base64 user_data script to install Nginx and serve VM hostname/IP page',
        vi: 'Nhúng script user_data mã hóa Base64 tự cài Nginx và xuất trang hiển thị IP máy ảo',
      },
      {
        en: '1-click elastic Scale Up (+1 10GB VM) & Scale Down (DELETE /servers/{id})',
        vi: 'Scale Up (+1 VM 10GB) và Scale Down (DELETE /servers/{id}) chỉ bằng 1 nút bấm',
      },
    ],
    snippet: 'POST /v2.1/servers { block_device_mapping_v2, user_data: base64(nginx_script) }',
  },
  neutron: {
    id: 'neutron',
    title: 'Neutron Networking v2.0',
    badge: 'NETWORK · /v2.0/networks',
    role: {
      en: 'Auto-detects the router:external network, creates isolated group private networks & CIDR 192.168.10.0/24 subnets, links routers to the external gateway, and allocates Floating IPs.',
      vi: 'Tự nhận diện mạng External (router:external), tạo mạng nội bộ & subnet 192.168.10.0/24 cho từng nhóm, nối Router ra gateway ngoài và cấp phát Floating IP.',
    },
    bullets: [
      {
        en: 'Creates nhom_{grp}_net, nhom_{grp}_sub (192.168.10.0/24) & nhom_{grp}_router',
        vi: 'Tự động tạo nhom_{grp}_net, nhom_{grp}_sub (192.168.10.0/24) và nhom_{grp}_router',
      },
      {
        en: 'PUT /routers/{id}/add_router_interface + POST /floatingips for public reachability',
        vi: 'Gắn interface bằng PUT /routers/{id}/add_router_interface và cấp Floating IP',
      },
    ],
    snippet: 'POST /v2.0/subnets { cidr: "192.168.10.0/24" } -> PUT /routers/{id}/add_router_interface',
  },
  glance: {
    id: 'glance',
    title: 'Glance Image Service v2',
    badge: 'IMAGES · GET /v2/images',
    role: {
      en: 'Fetches available cloud OS images and maps human-readable names to image UUIDs inside the Builder dropdown and automated provisioning flows.',
      vi: 'Truy vấn danh sách cloud image hiện có và ánh xạ tên hiển thị sang image UUID cho dropdown Custom VM Builder và luồng Auto Deploy.',
    },
    bullets: [
      {
        en: 'Endpoint: https://cloud-image.uitiot.vn/v2/images',
        vi: 'Endpoint: https://cloud-image.uitiot.vn/v2/images',
      },
      {
        en: 'Feeds source_type: "image" -> destination_type: "volume" boot mappings',
        vi: 'Cung cấp nguồn source_type: "image" → destination_type: "volume" khi boot VM',
      },
    ],
    snippet: 'GET https://cloud-image.uitiot.vn/v2/images -> map_img[name] = image_id',
  },
  octavia: {
    id: 'octavia',
    title: 'Octavia Load Balancer v2.0',
    badge: 'LBAAS · /v2.0/lbaas/loadbalancers',
    role: {
      en: 'Finds the group private subnet created during Auto Deploy and provisions a dedicated Load Balancer VIP (lb_{grp}) via the OpenStack LBaaS REST API.',
      vi: 'Tự tìm subnet nội bộ của nhóm vừa triển khai và khởi tạo Load Balancer VIP (lb_{grp}) thông qua OpenStack Octavia LBaaS REST API.',
    },
    bullets: [
      {
        en: 'Endpoint: https://cloud-loadbalancer.uitiot.vn/v2.0/lbaas/loadbalancers',
        vi: 'Endpoint: https://cloud-loadbalancer.uitiot.vn/v2.0/lbaas/loadbalancers',
      },
      {
        en: 'Binds vip_subnet_id automatically to nhom_{grp}_sub',
        vi: 'Tự động ánh xạ vip_subnet_id vào subnet nhom_{grp}_sub của nhóm',
      },
    ],
    snippet: 'POST /v2.0/lbaas/loadbalancers { name: "lb_{grp}", vip_subnet_id }',
  },
};

const API_ENDPOINTS: {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  service: string;
  path: string;
  purpose: LocalizedText;
}[] = [
  {
    method: 'POST',
    service: 'Keystone v3',
    path: '/v3/auth/tokens',
    purpose: { en: 'Authenticate project & issue X-Subject-Token', vi: 'Xác thực project & cấp X-Subject-Token' },
  },
  {
    method: 'GET',
    service: 'Glance / Nova / Neutron',
    path: '/v2/images · /flavors/detail · /networks · /servers',
    purpose: { en: 'Discover cloud resources & External Network', vi: 'Tải Images, Flavors, Networks, VMs & Ext-Net' },
  },
  {
    method: 'POST',
    service: 'Neutron v2.0',
    path: '/networks · /subnets · /routers',
    purpose: { en: 'Create private VPC, 192.168.10.0/24 subnet & gateway router', vi: 'Tạo mạng riêng, subnet 192.168.10.0/24 & Router GW' },
  },
  {
    method: 'PUT',
    service: 'Neutron v2.0',
    path: '/routers/{id}/add_router_interface',
    purpose: { en: 'Connect private subnet to external-gateway router', vi: 'Gắn subnet nội bộ vào Router kết nối ra ngoài' },
  },
  {
    method: 'POST',
    service: 'Nova v2.1',
    path: '/servers & /servers/{id}/action',
    purpose: { en: 'Boot Volume VM + Cloud-Init Nginx & attach Floating IP', vi: 'Tạo Volume VM + Cloud-Init Nginx & gán Floating IP' },
  },
  {
    method: 'POST',
    service: 'Octavia LBaaS',
    path: '/v2.0/lbaas/loadbalancers',
    purpose: { en: 'Provision group Load Balancer VIP on private subnet', vi: 'Khởi tạo Load Balancer VIP trên subnet của nhóm' },
  },
  {
    method: 'DELETE',
    service: 'Nova v2.1',
    path: '/servers/{vm_id}',
    purpose: { en: '1-click Scale Down & terminate latest instance', vi: 'Scale Down 1-click & xóa máy ảo mới nhất' },
  },
];

const METHOD_BADGE: Record<'GET' | 'POST' | 'PUT' | 'DELETE', string> = {
  GET: 'border-sky-200 bg-sky-50 text-sky-700',
  POST: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  PUT: 'border-amber-200 bg-amber-50 text-amber-700',
  DELETE: 'border-rose-200 bg-rose-50 text-rose-700',
};

export function OpenStackProjectPage({ onBackHome }: OpenStackProjectPageProps) {
  const { t, lang } = useLanguage();
  const [selectedNode, setSelectedNode] = useState<OsNodeId>('keystone');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const nodeDetail = OS_NODE_SPECS[selectedNode];

  const navLinks = [
    { href: '#architecture', label: t({ en: 'Architecture', vi: 'Kiến trúc REST' }) },
    { href: '#workflow', label: t({ en: 'Auto-Deploy & APIs', vi: 'Workflow & APIs' }) },
    { href: '#pipeline', label: t({ en: 'GUI & CI/CD', vi: 'GUI & Pipeline' }) },
  ];

  const workflowStages = [
    { label: 'Keystone v3', sub: 'X-Auth-Token', color: '#ea580c', bg: '#fff7ed' },
    { label: 'Neutron Net', sub: '192.168.10.0/24', color: '#0284c7', bg: '#f0f9ff' },
    { label: 'Router + GW', sub: 'Add Interface', color: '#7c3aed', bg: '#f5f3ff' },
    { label: 'Nova + Init', sub: 'Nginx Web VM', color: '#059669', bg: '#ecfdf5' },
    { label: 'FIP & Octavia', sub: 'Public IP + LB', color: '#d97706', bg: '#fffbeb' },
  ];

  return (
    <div
      className="relative min-h-screen overflow-x-hidden bg-[#f8fafc] pb-20 text-slate-900 selection:bg-orange-200 selection:text-slate-950 sm:pb-24"
      style={{
        backgroundImage:
          'radial-gradient(circle at 18% 0%, rgba(249, 115, 22, 0.08) 0%, transparent 42%), radial-gradient(circle at 86% 6%, rgba(14, 165, 233, 0.07) 0%, transparent 38%), radial-gradient(#cbd5e1 1px, transparent 1px)',
        backgroundSize: '100% 100%, 100% 100%, 26px 26px',
      }}
    >
      {/* Top Floating Frosted-White Pill Navbar */}
      <header className="fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-4">
        <nav
          aria-label="OpenStack project navigation"
          className="mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-full border border-slate-200/90 bg-white/90 px-3 py-2 shadow-[0_8px_30px_rgba(15,23,42,0.08)] backdrop-blur-md sm:px-5 sm:py-2.5"
        >
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onBackHome();
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700 sm:gap-2 sm:px-3.5"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-orange-600" />
            <span className="hidden sm:inline">
              {t({ en: 'Back to Portfolio', vi: 'Về Portfolio' })}
            </span>
            <span className="sm:hidden">{t({ en: 'Back', vi: 'Quay lại' })}</span>
          </a>

          <div className="hidden items-center gap-1 md:flex">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950"
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <LanguageToggle variant="light" />

            <a
              href="https://github.com/MinhNguyen2xx6/OpenStack-REST-App"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-orange-300 hover:text-orange-600 sm:inline-flex"
            >
              <Github className="h-3.5 w-3.5" />
              <span>GitHub</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle section menu"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:border-orange-300 hover:text-orange-600 md:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </nav>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className="mx-auto mt-2 max-w-6xl rounded-3xl border border-slate-200 bg-white/95 p-3 shadow-xl backdrop-blur-xl md:hidden"
            >
              <div className="flex flex-col gap-1">
                {navLinks.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-2xl px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-orange-50 hover:text-orange-700"
                  >
                    {item.label}
                  </a>
                ))}
                <a
                  href="https://github.com/MinhNguyen2xx6/OpenStack-REST-App"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800"
                >
                  <span>OpenStack-REST-App Repo</span>
                  <ArrowUpRight className="h-4 w-4 text-orange-600" />
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 pt-24 sm:px-8 sm:pt-28">
        {/* Executive Hero Card */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10 rounded-3xl border border-slate-200/90 bg-white/95 p-5 shadow-[0_12px_40px_-16px_rgba(15,23,42,0.08)] sm:mb-12 sm:p-10"
        >
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 font-mono text-[11px] font-bold text-orange-700 sm:px-3.5 sm:text-xs">
              <Layers className="h-3.5 w-3.5 text-orange-600" />
              <span>CLOUD AUTOMATION · UIT NT533</span>
            </span>
            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-[11px] font-medium text-slate-600 sm:text-xs">
              10/2026 · Python 3.10 + OpenStack REST APIs
            </span>
          </div>

          <h1 className="font-display text-2xl font-bold leading-[1.16] tracking-tight text-slate-950 sm:text-4xl lg:text-5xl lg:leading-[1.1]">
            {lang === 'vi' ? (
              <>
                OpenStack REST App —{' '}
                <span className="bg-gradient-to-r from-orange-600 to-amber-500 bg-clip-text text-transparent">
                  Bảng điều khiển &amp; Cấp phát Cloud tự động
                </span>
              </>
            ) : (
              <>
                OpenStack REST App —{' '}
                <span className="bg-gradient-to-r from-orange-600 to-amber-500 bg-clip-text text-transparent">
                  Cloud Dashboard &amp; Automated Provisioner
                </span>
              </>
            )}
          </h1>

          <p className="mt-4 max-w-4xl text-sm leading-relaxed text-slate-600 sm:mt-5 sm:text-base sm:leading-7">
            {t({
              en: 'A lightweight Python desktop application built with Tkinter and multithreaded HTTP requests that orchestrates 5 core OpenStack REST APIs directly (Keystone, Nova, Neutron, Glance, Octavia)—automating private network creation, Cloud-Init Nginx web server deployment, Floating IP allocation, Load Balancer provisioning, elastic VM scaling, and Windows .exe CI/CD packaging.',
              vi: 'Ứng dụng desktop viết bằng Python (Tkinter + Requests đa luồng) gọi trực tiếp 5 OpenStack HTTPS REST API lõi (Keystone, Nova, Neutron, Glance, Octavia)—tự động hóa tạo mạng nội bộ, triển khai máy chủ Web Nginx qua Cloud-Init, gán Floating IP, khởi tạo Load Balancer, Scale Up/Down và đóng gói file .exe bằng GitHub Actions.',
            })}
          </p>

          {/* 4 Concise KPIs */}
          <div className="mt-7 grid grid-cols-2 gap-3.5 sm:mt-8 lg:grid-cols-4 lg:gap-4">
            {[
              {
                label: t({ en: 'OPENSTACK SERVICES', vi: 'DỊCH VỤ OPENSTACK' }),
                value: '5 REST APIs',
                sub: 'Keystone · Nova · Neutron · Glance · Octavia',
                accent: 'text-orange-600',
                border: 'border-orange-200/80 bg-orange-50/40',
              },
              {
                label: t({ en: 'AUTOMATED PROVISIONING', vi: 'CẤP PHÁT TỰ ĐỘNG' }),
                value: '1-Click',
                sub: t({
                  en: 'VPC + Subnet + Router + Cloud-Init VM + FIP',
                  vi: 'Mạng + Subnet + Router + VM Nginx + FIP',
                }),
                accent: 'text-emerald-600',
                border: 'border-emerald-200/80 bg-emerald-50/40',
              },
              {
                label: t({ en: 'CONTROL PLANE', vi: 'GIAO DIỆN QUẢN TRỊ' }),
                value: '3 GUI Tabs',
                sub: t({
                  en: 'Async worker threads + Live REST console log',
                  vi: 'Đa luồng nền + Console log REST trực tiếp',
                }),
                accent: 'text-sky-600',
                border: 'border-sky-200/80 bg-sky-50/40',
              },
              {
                label: t({ en: 'RELEASE PIPELINE', vi: 'ĐÓNG GÓI CI/CD' }),
                value: 'Auto .EXE',
                sub: 'GitHub Actions + PyInstaller --onefile',
                accent: 'text-violet-600',
                border: 'border-violet-200/80 bg-violet-50/40',
              },
            ].map((kpi) => (
              <div key={kpi.label} className={`rounded-2xl border p-4 sm:p-5 ${kpi.border}`}>
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {kpi.label}
                </p>
                <p className={`mt-1.5 font-display text-xl font-bold sm:text-2xl ${kpi.accent}`}>
                  {kpi.value}
                </p>
                <p className="mt-1 text-xs leading-snug text-slate-600">{kpi.sub}</p>
              </div>
            ))}
          </div>
        </motion.section>

        {/* SECTION 01: INTERACTIVE OPENSTACK REST ARCHITECTURE */}
        <section id="architecture" className="scroll-mt-24">
          <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_12px_36px_-18px_rgba(15,23,42,0.08)] sm:p-8">
            <div className="mb-5 sm:mb-6">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-orange-600">
                {t({
                  en: '01 · Interactive OpenStack REST Architecture',
                  vi: '01 · Sơ đồ kiến trúc giao tiếp OpenStack REST tương tác',
                })}
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-slate-950 sm:text-2xl">
                {t({
                  en: 'Click any service to inspect its HTTPS endpoint & orchestration role',
                  vi: 'Bấm vào từng thành phần để xem endpoint HTTPS và vai trò điều phối',
                })}
              </h2>
            </div>

            <p className="mb-2 flex items-center gap-1.5 font-mono text-[11px] text-slate-500 md:hidden">
              <MoveHorizontal className="h-3.5 w-3.5 text-orange-600" />
              <span>
                {t({
                  en: 'Swipe horizontally & tap nodes to inspect APIs',
                  vi: 'Vuốt ngang & chạm vào từng node để xem API',
                })}
              </span>
            </p>

            {/* Light Blueprint Architecture SVG */}
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-[#f8fafc] p-3 sm:p-4">
              <svg
                viewBox="0 0 980 390"
                className="mx-auto w-full min-w-[740px]"
                role="img"
                aria-label="OpenStack REST API Architecture Diagram"
              >
                <defs>
                  <filter id="osLightShadow" x="-8%" y="-8%" width="116%" height="124%">
                    <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#0f172a" floodOpacity="0.06" />
                  </filter>
                </defs>

                {/* Cloud Zone Container */}
                <rect
                  x="560"
                  y="16"
                  width="400"
                  height="358"
                  rx="18"
                  fill="#f0f9ff"
                  stroke="#bae6fd"
                  strokeWidth="1.5"
                />
                <text x="582" y="42" fill="#0369a1" fontFamily="monospace" fontSize="11" fontWeight="700">
                  UIT OPENSTACK CLOUD · HTTPS REST ENDPOINTS
                </text>

                {/* Connectors */}
                <path d="M236 196H314" stroke="#ea580c" strokeWidth="2.6" className="svg-flow-animated" />
                <polygon points="314,191 324,196 314,201" fill="#ea580c" />

                <path d="M494 166C532 166 534 92 580 92" fill="none" stroke="#059669" strokeWidth="2.3" className="svg-flow-animated" />
                <path d="M494 186C532 186 534 170 580 170" fill="none" stroke="#0284c7" strokeWidth="2.3" className="svg-flow-animated" />
                <path d="M494 206C532 206 534 248 580 248" fill="none" stroke="#d97706" strokeWidth="2.3" className="svg-flow-animated" />
                <path d="M494 226C532 226 534 326 580 326" fill="none" stroke="#7c3aed" strokeWidth="2.3" className="svg-flow-animated" />

                {/* Node: GUI Client */}
                <g
                  onClick={() => setSelectedNode('gui')}
                  className="cursor-pointer transition-opacity hover:opacity-100"
                  filter="url(#osLightShadow)"
                >
                  <rect
                    x="22"
                    y="112"
                    width="214"
                    height="168"
                    rx="16"
                    fill="#ffffff"
                    stroke={selectedNode === 'gui' ? '#ea580c' : '#94a3b8'}
                    strokeWidth={selectedNode === 'gui' ? 2.6 : 1.5}
                  />
                  <text x="129" y="144" textAnchor="middle" fill="#64748b" fontFamily="monospace" fontSize="10" fontWeight="700">
                    PYTHON 3.10 DESKTOP
                  </text>
                  <text x="129" y="172" textAnchor="middle" fill="#0f172a" fontFamily="sans-serif" fontSize="16" fontWeight="700">
                    Open_Stack.py GUI
                  </text>
                  <text x="129" y="196" textAnchor="middle" fill="#ea580c" fontFamily="monospace" fontSize="10.5" fontWeight="600">
                    Tkinter + daemon Threads
                  </text>
                  <rect x="44" y="214" width="170" height="24" rx="12" fill="#f1f5f9" />
                  <text x="129" y="230" textAnchor="middle" fill="#334155" fontFamily="monospace" fontSize="10">
                    3 Tabs · Live Log Console
                  </text>
                  <text x="129" y="260" textAnchor="middle" fill="#64748b" fontFamily="monospace" fontSize="9.5">
                    Pure HTTPS / JSON (No SDK)
                  </text>
                </g>

                {/* Node: Keystone v3 */}
                <g
                  onClick={() => setSelectedNode('keystone')}
                  className="cursor-pointer"
                  filter="url(#osLightShadow)"
                >
                  <rect
                    x="326"
                    y="124"
                    width="168"
                    height="144"
                    rx="16"
                    fill="#fff7ed"
                    stroke="#ea580c"
                    strokeWidth={selectedNode === 'keystone' ? 2.8 : 1.8}
                  />
                  <text x="410" y="154" textAnchor="middle" fill="#c2410c" fontFamily="monospace" fontSize="10" fontWeight="700">
                    IDENTITY v3
                  </text>
                  <text x="410" y="182" textAnchor="middle" fill="#0f172a" fontFamily="sans-serif" fontSize="16" fontWeight="700">
                    Keystone Auth
                  </text>
                  <text x="410" y="206" textAnchor="middle" fill="#475569" fontFamily="monospace" fontSize="10">
                    /v3/auth/tokens
                  </text>
                  <rect x="350" y="224" width="120" height="24" rx="12" fill="#ea580c" />
                  <text x="410" y="240" textAnchor="middle" fill="#ffffff" fontFamily="monospace" fontSize="10" fontWeight="700">
                    X-Auth-Token
                  </text>
                </g>

                {/* Node: Nova */}
                <g onClick={() => setSelectedNode('nova')} className="cursor-pointer" filter="url(#osLightShadow)">
                  <rect
                    x="582"
                    y="58"
                    width="356"
                    height="66"
                    rx="12"
                    fill="#ffffff"
                    stroke={selectedNode === 'nova' ? '#ea580c' : '#10b981'}
                    strokeWidth={selectedNode === 'nova' ? 2.6 : 1.5}
                  />
                  <text x="602" y="83" fill="#059669" fontFamily="monospace" fontSize="10" fontWeight="700">
                    NOVA COMPUTE v2.1 · /v2.1/servers
                  </text>
                  <text x="602" y="106" fill="#0f172a" fontFamily="sans-serif" fontSize="12" fontWeight="700">
                    Volume-Backed VMs · Cloud-Init Nginx · Scale Up/Down
                  </text>
                </g>

                {/* Node: Neutron */}
                <g onClick={() => setSelectedNode('neutron')} className="cursor-pointer" filter="url(#osLightShadow)">
                  <rect
                    x="582"
                    y="136"
                    width="356"
                    height="66"
                    rx="12"
                    fill="#ffffff"
                    stroke={selectedNode === 'neutron' ? '#ea580c' : '#0284c7'}
                    strokeWidth={selectedNode === 'neutron' ? 2.6 : 1.5}
                  />
                  <text x="602" y="161" fill="#0369a1" fontFamily="monospace" fontSize="10" fontWeight="700">
                    NEUTRON NETWORKING v2.0 · /v2.0
                  </text>
                  <text x="602" y="184" fill="#0f172a" fontFamily="sans-serif" fontSize="12" fontWeight="700">
                    Networks · 192.168.10.0/24 · Router GW · Floating IP
                  </text>
                </g>

                {/* Node: Glance */}
                <g onClick={() => setSelectedNode('glance')} className="cursor-pointer" filter="url(#osLightShadow)">
                  <rect
                    x="582"
                    y="214"
                    width="356"
                    height="66"
                    rx="12"
                    fill="#ffffff"
                    stroke={selectedNode === 'glance' ? '#ea580c' : '#d97706'}
                    strokeWidth={selectedNode === 'glance' ? 2.6 : 1.5}
                  />
                  <text x="602" y="239" fill="#b45309" fontFamily="monospace" fontSize="10" fontWeight="700">
                    GLANCE IMAGE SERVICE v2 · /v2/images
                  </text>
                  <text x="602" y="262" fill="#0f172a" fontFamily="sans-serif" fontSize="12" fontWeight="700">
                    Cloud OS Image Discovery &amp; Dropdown Mapping
                  </text>
                </g>

                {/* Node: Octavia */}
                <g onClick={() => setSelectedNode('octavia')} className="cursor-pointer" filter="url(#osLightShadow)">
                  <rect
                    x="582"
                    y="292"
                    width="356"
                    height="66"
                    rx="12"
                    fill="#ffffff"
                    stroke={selectedNode === 'octavia' ? '#ea580c' : '#7c3aed'}
                    strokeWidth={selectedNode === 'octavia' ? 2.6 : 1.5}
                  />
                  <text x="602" y="317" fill="#6d28d9" fontFamily="monospace" fontSize="10" fontWeight="700">
                    OCTAVIA LBAAS v2.0 · /v2.0/lbaas/loadbalancers
                  </text>
                  <text x="602" y="340" fill="#0f172a" fontFamily="sans-serif" fontSize="12" fontWeight="700">
                    Automated Private-Subnet Load Balancer VIP
                  </text>
                </g>
              </svg>
            </div>

            {/* Compact Live Service Inspector */}
            <div className="mt-5 rounded-2xl border border-orange-200 bg-orange-50/40 p-4 sm:mt-6 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-orange-700">
                    <Cpu className="h-3.5 w-3.5" />
                    <span>{nodeDetail.badge}</span>
                  </span>
                  <h3 className="mt-1 font-display text-lg font-bold text-slate-950 sm:text-xl">
                    {nodeDetail.title}
                  </h3>
                </div>
                <span className="rounded-full border border-orange-200 bg-white px-3 py-1 font-mono text-[10px] font-semibold text-slate-500">
                  {t({ en: 'Click any service node above', vi: 'Bấm bất kỳ dịch vụ nào phía trên' })}
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-700 sm:text-sm">
                {t(nodeDetail.role)}
              </p>

              <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-2">
                {nodeDetail.bullets.map((b, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-slate-700 shadow-sm"
                  >
                    {t(b)}
                  </div>
                ))}
              </div>

              <div className="mt-4 overflow-x-auto rounded-xl bg-slate-900 px-3.5 py-2.5 font-mono text-[11px] text-orange-300 sm:px-4 sm:text-xs">
                <code>{nodeDetail.snippet}</code>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 02: 1-CLICK AUTO DEPLOY WORKFLOW & REST ENDPOINT TABLE */}
        <section id="workflow" className="mt-10 scroll-mt-24 sm:mt-12">
          <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_12px_36px_-18px_rgba(15,23,42,0.08)] sm:p-8">
            <div className="mb-5 sm:mb-6">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-orange-600">
                {t({
                  en: '02 · 1-Click Auto Provisioning Workflow & REST API Map',
                  vi: '02 · Luồng Auto Deploy 1-Click & Bảng ánh xạ REST API',
                })}
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-slate-950 sm:text-2xl">
                {t({
                  en: 'Automated topology sequence from Keystone token to public Nginx VM & LB',
                  vi: 'Chuỗi cấp phát tự động từ Token Keystone đến Web Server Nginx & Load Balancer',
                })}
              </h2>
            </div>

            <p className="mb-2 flex items-center gap-1.5 font-mono text-[11px] text-slate-500 md:hidden">
              <MoveHorizontal className="h-3.5 w-3.5 text-orange-600" />
              <span>{t({ en: 'Swipe horizontally to follow stages', vi: 'Vuốt ngang để xem chuỗi cấp phát' })}</span>
            </p>

            {/* 5-Stage Animated SVG Strip */}
            <div className="mb-6 overflow-x-auto rounded-2xl border border-slate-200 bg-[#f8fafc] p-3 sm:p-4">
              <svg viewBox="0 0 1000 116" className="mx-auto w-full min-w-[720px]" aria-hidden="true">
                {workflowStages.map((stage, i) => {
                  const x = 16 + i * 200;
                  const isLast = i === workflowStages.length - 1;
                  return (
                    <g key={stage.label}>
                      <rect
                        x={x}
                        y={16}
                        width={164}
                        height={84}
                        rx={14}
                        fill={stage.bg}
                        stroke={stage.color}
                        strokeOpacity={0.75}
                        strokeWidth={1.6}
                      />
                      <text x={x + 82} y={42} textAnchor="middle" fill={stage.color} fontFamily="monospace" fontSize="10" fontWeight="700">
                        STEP 0{i + 1}
                      </text>
                      <text x={x + 82} y={64} textAnchor="middle" fill="#0f172a" fontFamily="sans-serif" fontSize="13" fontWeight="700">
                        {stage.label}
                      </text>
                      <text x={x + 82} y={84} textAnchor="middle" fill="#475569" fontFamily="monospace" fontSize="10">
                        {stage.sub}
                      </text>
                      {!isLast && (
                        <>
                          <line
                            x1={x + 164}
                            y1={58}
                            x2={x + 194}
                            y2={58}
                            stroke="#ea580c"
                            strokeWidth="2.4"
                            className="svg-flow-animated"
                          />
                          <polygon points={`${x + 192},53 ${x + 200},58 ${x + 192},63`} fill="#ea580c" />
                        </>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Concise REST Endpoint Reference Table */}
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full min-w-[620px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3 pl-4 pr-3">Method</th>
                    <th className="py-3 px-3">{t({ en: 'Service', vi: 'Dịch vụ' })}</th>
                    <th className="py-3 px-3">Endpoint</th>
                    <th className="py-3 pl-3 pr-4">{t({ en: 'Action', vi: 'Chức năng' })}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {API_ENDPOINTS.map((ep, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/80">
                      <td className="py-3 pl-4 pr-3">
                        <span
                          className={cn(
                            'inline-block rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold',
                            METHOD_BADGE[ep.method]
                          )}
                        >
                          {ep.method}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-900">{ep.service}</td>
                      <td className="py-3 px-3 font-mono text-[11px] text-orange-700">{ep.path}</td>
                      <td className="py-3 pl-3 pr-4 text-slate-600">{t(ep.purpose)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* SECTION 03: 3-TAB GUI MODULES & GITHUB ACTIONS BUILD PIPELINE */}
        <section id="pipeline" className="mt-10 scroll-mt-24 sm:mt-12">
          <div className="space-y-6">
            {/* 3 GUI Tabs Summary */}
            <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_12px_36px_-18px_rgba(15,23,42,0.08)] sm:p-8">
              <div className="mb-6">
                <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-orange-600">
                  {t({
                    en: '03 · Desktop Control Plane & Automated .EXE CI/CD Pipeline',
                    vi: '03 · 3 Phân hệ giao diện Desktop & Pipeline đóng gói .EXE tự động',
                  })}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-slate-950 sm:text-2xl">
                  {t({
                    en: 'Modular Tkinter workflow paired with GitHub Actions Windows build',
                    vi: 'Tổ chức 3 tab trực quan kèm GitHub Actions biên dịch file chạy Windows',
                  })}
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {[
                  {
                    icon: Terminal,
                    tab: 'Tab 1',
                    title: { en: 'Auth & Resource Discovery', vi: 'Đăng nhập & Tải tài nguyên' },
                    desc: {
                      en: 'Reads env credentials, fetches Keystone v3 token, loads Images/Flavors/Networks/VMs, and auto-detects the External Network.',
                      vi: 'Tự điền biến môi trường, lấy Token Keystone v3, tải Images/Flavors/Networks/VMs và tự nhận diện External Network.',
                    },
                  },
                  {
                    icon: Sliders,
                    tab: 'Tab 2',
                    title: { en: 'Custom VM Builder', vi: 'Tạo máy ảo tùy chỉnh' },
                    desc: {
                      en: 'Dynamically populated dropdowns for Image, Flavor (RAM/Disk), Network, and custom root volume size (default 20 GB) via block_device_mapping_v2.',
                      vi: 'Chọn Image, Flavor (RAM/Disk), Network từ dropdown dữ liệu thực tế cùng dung lượng ổ đĩa tùy chỉnh (mặc định 20 GB).',
                    },
                  },
                  {
                    icon: Layers,
                    tab: 'Tab 3',
                    title: { en: 'Auto Deploy, LB & Scale', vi: 'Auto Deploy, LB & Co giãn' },
                    desc: {
                      en: 'One-click full lab topology (Net/Subnet/Router/Nginx VM/FIP), Octavia Load Balancer creation, and instant Scale Up (+1) / Scale Down (-1).',
                      vi: 'Triển khai trọn bộ hạ tầng Lab 1 chỉ với 1 nút bấm, tạo Octavia Load Balancer và tăng/giảm số lượng VM linh hoạt.',
                    },
                  },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={card.tab}
                      className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 transition-colors hover:border-orange-300 hover:bg-white"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-orange-200 bg-orange-50 text-orange-600">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 font-mono text-[10px] font-bold text-slate-600">
                          {card.tab}
                        </span>
                      </div>
                      <h3 className="font-display text-base font-bold text-slate-900">
                        {t(card.title)}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">{t(card.desc)}</p>
                    </div>
                  );
                })}
              </div>

              {/* Compact GitHub Actions Build Pipeline */}
              <div className="mt-6 rounded-2xl border border-sky-200/80 bg-sky-50/50 p-4 sm:p-5">
                <div className="mb-4 flex items-center gap-2.5">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
                    <GitBranch className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-sky-700">
                      .github/workflows/build_win.yml
                    </p>
                    <h3 className="font-display text-sm font-bold text-slate-900 sm:text-base">
                      {t({
                        en: 'Automated Windows Executable Packaging Pipeline',
                        vi: 'Pipeline tự động đóng gói tệp thực thi Windows (.exe)',
                      })}
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    {
                      step: '01',
                      name: 'Trigger',
                      detail: { en: 'Push main/master or manual dispatch', vi: 'Push main/master hoặc chạy tay' },
                    },
                    {
                      step: '02',
                      name: 'Setup Runner',
                      detail: { en: 'windows-latest + Python 3.10 + pip', vi: 'windows-latest + Python 3.10 + pip' },
                    },
                    {
                      step: '03',
                      name: 'PyInstaller Build',
                      detail: { en: '--onefile --windowed Open_Stack.py', vi: '--onefile --windowed Open_Stack.py' },
                    },
                    {
                      step: '04',
                      name: 'Publish Artifact',
                      detail: { en: 'Upload OpenStackApp-Windows (dist/*.exe)', vi: 'Xuất gói OpenStackApp-Windows (.exe)' },
                    },
                  ].map((st) => (
                    <div
                      key={st.step}
                      className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm"
                    >
                      <span className="font-mono text-[10px] font-bold text-sky-700">
                        {st.step}
                      </span>
                      <p className="mt-1 font-display text-sm font-bold text-slate-900">
                        {st.name}
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-slate-600">{t(st.detail)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Footer CTA */}
        <div className="mt-12 flex flex-col gap-4 border-t border-slate-200 pt-8 sm:mt-14 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-orange-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-orange-500/20 transition-all hover:-translate-y-0.5 hover:bg-orange-500 sm:w-auto"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t({ en: 'Back to Main Portfolio', vi: 'Quay về Portfolio chính' })}</span>
          </button>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <a
              href="https://github.com/MinhNguyen2xx6/OpenStack-REST-App"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-orange-300 hover:text-orange-600"
            >
              <Github className="h-3.5 w-3.5 text-orange-600" />
              <span>{t({ en: 'View GitHub Repository', vi: 'Xem mã nguồn GitHub' })}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href={profile.learnHubUrl}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-orange-300 hover:text-orange-600"
            >
              <BookOpen className="h-3.5 w-3.5 text-orange-600" />
              <span>DevOps Learning Hub (/learn)</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
