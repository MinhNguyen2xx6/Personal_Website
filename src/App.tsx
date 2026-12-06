import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { AboutSection } from '@/components/AboutSection';
import { CertificatesSection } from '@/components/CertificatesSection';
import { ContactFooter } from '@/components/ContactFooter';
import { CvModal } from '@/components/CvModal';
import { HeroSection } from '@/components/HeroSection';
import { Navbar } from '@/components/Navbar';
import { ProjectsSection } from '@/components/ProjectsSection';
import { ShootingStars } from '@/components/ShootingStars';
import { SkillsSection } from '@/components/SkillsSection';
import { StarsBackground } from '@/components/StarsBackground';
import { LanguageProvider, useLanguage } from '@/context/LanguageContext';
import { MyChatProjectPage } from '@/pages/MyChatProjectPage';
import { OpenStackProjectPage } from '@/pages/OpenStackProjectPage';

function normalizePath(pathname: string): string {
  return pathname.replace(/\/+$/, '') || '/';
}

const MYCHAT_ROUTES = new Set(['/projects/mychat', '/project', '/projects']);
const OPENSTACK_ROUTES = new Set(['/projects/openstack', '/openstack']);

function AppContent() {
  const { lang } = useLanguage();
  const [isCvOpen, setIsCvOpen] = useState(false);
  const [route, setRoute] = useState<string>(() => normalizePath(window.location.pathname));

  const navigate = useCallback((targetPath: string) => {
    const normalized = normalizePath(targetPath);
    if (normalizePath(window.location.pathname) !== normalized) {
      window.history.pushState({}, '', normalized);
    }
    setRoute(normalized);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizePath(window.location.pathname));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const isMyChatPage = MYCHAT_ROUTES.has(route);
  const isOpenStackPage = OPENSTACK_ROUTES.has(route);
  const isLightCaseStudy = isMyChatPage || isOpenStackPage;

  useEffect(() => {
    if (isMyChatPage) {
      document.title =
        lang === 'vi'
          ? 'MyChat — Kiến trúc Hybrid Cloud & Số liệu thực nghiệm | Minh Nguyễn'
          : 'MyChat Hybrid Cloud Architecture & Benchmarks | Minh Nguyen';
    } else if (isOpenStackPage) {
      document.title =
        lang === 'vi'
          ? 'OpenStack REST App — Bảng điều khiển & Tự động Cấp phát | Minh Nguyễn'
          : 'OpenStack REST API Dashboard & Provisioning Tool | Minh Nguyen';
    } else {
      document.title =
        lang === 'vi'
          ? 'Minh Nguyễn — Kỹ sư Cloud, DevOps & Backend'
          : 'Minh Nguyen — Cloud, DevOps & Backend Engineer';
    }

    document.documentElement.style.colorScheme = isLightCaseStudy ? 'light' : 'dark';
    document.body.style.backgroundColor = isLightCaseStudy ? '#f8fafc' : '#050505';
  }, [isMyChatPage, isOpenStackPage, isLightCaseStudy, lang]);

  return (
    <MotionConfig reducedMotion="user">
      {isMyChatPage ? (
        <MyChatProjectPage onBackHome={() => navigate('/')} />
      ) : isOpenStackPage ? (
        <OpenStackProjectPage onBackHome={() => navigate('/')} />
      ) : (
        <div className="relative min-h-screen text-zinc-100">
          {/* Fixed Space Background Layer for Dark Portfolio */}
          <StarsBackground />
          <ShootingStars />

          {/* Floating Pill Navbar */}
          <Navbar />

          {/* Main Portfolio Content */}
          <main>
            <HeroSection onOpenCv={() => setIsCvOpen(true)} />
            <AboutSection />
            <ProjectsSection onNavigate={navigate} />
            <SkillsSection />
            <CertificatesSection />
          </main>

          {/* Contact & Copyright Footer */}
          <ContactFooter />

          {/* Resume / CV Preview Modal */}
          <CvModal isOpen={isCvOpen} onClose={() => setIsCvOpen(false)} />
        </div>
      )}
    </MotionConfig>
  );
}

export function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}

export default App;
