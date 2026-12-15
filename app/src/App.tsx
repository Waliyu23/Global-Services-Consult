import { Routes, Route, useLocation } from 'react-router-dom';
import { lazy, Suspense, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import Home from '@/pages/Home';
import About from '@/pages/About';
import Services from '@/pages/Services';
import Opportunities from '@/pages/Opportunities';
import Resources from '@/pages/Resources';
import Contact from '@/pages/Contact';
import Apply from '@/pages/Apply';
import BackToTop from '@/components/BackToTop';
import { Bell, MessageCircle, X } from 'lucide-react';
import { ContentLoading } from '@/components/ContentStates';

// Loaded on demand so visitors never download the admin dashboard or the Markdown renderer up front.
const AdminApp = lazy(() => import('@/admin/AdminApp'));
const OpportunityDetail = lazy(() => import('@/pages/OpportunityDetail'));
const BlogPost = lazy(() => import('@/pages/BlogPost'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/opportunities" element={<Opportunities />} />
          <Route
            path="/opportunities/:slug"
            element={
              <Suspense fallback={<ContentLoading label="Loading opportunity..." />}>
                <OpportunityDetail />
              </Suspense>
            }
          />
          <Route path="/resources" element={<Resources />} />
          <Route
            path="/resources/:slug"
            element={
              <Suspense fallback={<ContentLoading label="Loading article..." />}>
                <BlogPost />
              </Suspense>
            }
          />
          <Route path="/contact" element={<Contact />} />
          <Route path="/apply" element={<Apply />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

function LoadingScreen() {
  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-white px-6"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      role="status"
      aria-label="Loading Global Services Consult"
    >
      <div className="flex flex-col items-center">
        <div className="relative flex h-40 w-40 items-center justify-center">
          <span className="absolute inset-0 rounded-full border-4 border-gsc-light-blue" />
          <span className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-gsc-orange border-r-gsc-blue" />
          <img
            src="/header_logo.png"
            alt="Global Services Consult"
            width={448}
            height={305}
            className="h-20 w-28 object-contain"
          />
        </div>
        <p className="mt-6 text-xs font-montserrat font-bold uppercase tracking-[0.22em] text-gsc-blue">
          Loading your global journey
        </p>
      </div>
    </motion.div>
  );
}

function ChannelSubscriptionPopup() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const initialTimer = window.setTimeout(() => setIsOpen(true), 1800);
    const repeatTimer = window.setInterval(() => setIsOpen(true), 3 * 60 * 1000);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(repeatTimer);
    };
  }, []);

  const dismiss = () => {
    setIsOpen(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-gsc-blue/30 p-3 sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={dismiss}
          role="presentation"
        >
          <motion.section
            className="relative grid max-h-[calc(100dvh-1.5rem)] w-full max-w-3xl grid-cols-[0.8fr_1.2fr] overflow-x-hidden overflow-y-auto rounded-3xl bg-white shadow-2xl sm:max-h-[calc(100dvh-2rem)] sm:grid-cols-[0.9fr_1.1fr]"
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="channel-popup-title"
          >
            <button
              type="button"
              onClick={dismiss}
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-gsc-blue shadow-sm transition-colors hover:bg-gsc-light-blue"
              aria-label="Close subscription notification"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="min-h-[280px] w-full bg-gsc-light-blue sm:min-h-[360px]">
              <img
                src="/social.jpg"
                alt="Global Services Consult community"
                width={700}
                height={620}
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div className="p-4 text-left sm:p-8">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#25D366] text-white shadow-lg ring-4 ring-white sm:h-14 sm:w-14">
                <Bell className="h-7 w-7" aria-hidden="true" />
              </div>
              <p className="mb-2 text-xs font-montserrat font-semibold uppercase tracking-[2px] text-gsc-orange">Stay Updated</p>
              <h2 id="channel-popup-title" className="mb-3 text-lg font-montserrat font-bold uppercase leading-tight text-gsc-blue sm:text-2xl">
                Join Our WhatsApp Channel
              </h2>
              <p className="mb-5 font-inter text-xs leading-relaxed text-gsc-medium-gray sm:mb-6 sm:text-sm">
                Follow Global Services Consult for the latest scholarships, travel news, opportunities, and useful updates.
              </p>
              <a
                href="https://whatsapp.com/channel/0029Vb6F4LC3AzNUg7g6KP0j"
                target="_blank"
                rel="noopener noreferrer"
                onClick={dismiss}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-3 py-3 text-xs font-montserrat font-bold uppercase text-white transition-colors hover:bg-[#128C7E] sm:px-6 sm:py-3.5 sm:text-sm"
              >
                <MessageCircle className="h-5 w-5" /> Follow on WhatsApp
              </a>
              <button
                type="button"
                onClick={dismiss}
                className="mt-4 text-xs font-inter font-semibold text-gsc-medium-gray transition-colors hover:text-gsc-blue"
              >
                Maybe later
              </button>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function App() {
  const { pathname } = useLocation();
  const isAdminArea = pathname === '/admin' || pathname.startsWith('/admin/');

  if (isAdminArea) {
    return (
      <Suspense fallback={<ContentLoading label="Loading dashboard..." />}>
        <AdminApp />
      </Suspense>
    );
  }

  return <PublicSite />;
}

function PublicSite() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const finishLoading = () => {
      window.setTimeout(() => setIsLoading(false), 650);
    };

    if (document.readyState === 'complete') {
      finishLoading();
      return;
    }

    window.addEventListener('load', finishLoading, { once: true });
    return () => window.removeEventListener('load', finishLoading);
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <AnimatePresence>{isLoading && <LoadingScreen />}</AnimatePresence>
      <ChannelSubscriptionPopup />
      <ScrollToTop />
      <Navigation />
      <main className="flex-1 pt-[70px]">
        <AnimatedRoutes />
      </main>
      <Footer />
      <BackToTop />
    </div>
  );
}
