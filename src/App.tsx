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
import { MyChatProjectPage } from '@/pages/MyChatProjectPage';

function normalizePath(pathname: string): string {
  return pathname.replace(/\/+$/, '') || '/';
}

const PROJECT_ROUTES = new Set(['/projects/mychat', '/project', '/projects']);

export function App() {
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

  const isMyChatPage = PROJECT_ROUTES.has(route);

  useEffect(() => {
    if (isMyChatPage) {
      document.title = 'MyChat Hybrid Cloud Architecture & Benchmarks | Minh Nguyen';
      document.documentElement.style.colorScheme = 'light';
      document.body.style.backgroundColor = '#f8fafc';
    } else {
      document.title = 'Minh Nguyen — Cloud, DevOps & Backend Engineer';
      document.documentElement.style.colorScheme = 'dark';
      document.body.style.backgroundColor = '#050505';
    }
  }, [isMyChatPage]);

  return (
    <MotionConfig reducedMotion="user">
      {isMyChatPage ? (
        <MyChatProjectPage onBackHome={() => navigate('/')} />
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

export default App;
