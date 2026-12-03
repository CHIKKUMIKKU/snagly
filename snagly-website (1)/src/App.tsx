import { useCallback, useEffect, useState } from 'react';
import { ArchitectureWorkflowSection } from './components/ArchitectureWorkflowSection';
import { BlogArticlePage } from './components/BlogArticlePage';
import { BlogHomeSection } from './components/BlogHomeSection';
import { BlogIndexPage } from './components/BlogIndexPage';
import { ComparisonAndUseCasesSection } from './components/ComparisonAndUseCasesSection';
import { EarnPage } from './components/EarnPage';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { HowItWorksAndCompliance } from './components/HowItWorksAndCompliance';
import { LegalPages } from './components/LegalPages';
import { Navbar } from './components/Navbar';
import { PricingSection } from './components/PricingSection';
import { SponsoredAd } from './components/SponsoredAd';
import { getArticleBySlug } from './data/blogArticles';
import { AppRoute } from './data/snaglyData';
import { applyRouteSeo } from './utils/seo';

function normalizePath(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/blog') {
    return '/blog';
  }
  if (clean.startsWith('/blog/')) {
    return clean as `/blog/${string}`;
  }
  if (
    clean === '/architecture' ||
    clean === '/features' ||
    clean === '/pricing' ||
    clean === '/terms' ||
    clean === '/refund-policy' ||
    clean === '/privacy' ||
    clean === '/contact' ||
    clean === '/earn'
  ) {
    return clean;
  }
  return '/';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/'
  );
  const [pendingSection, setPendingSection] = useState<string | null>(null);

  const navigate = useCallback((nextRoute: AppRoute, sectionId?: string) => {
    setRoute(nextRoute);
    setPendingSection(sectionId ?? null);
    if (typeof window !== 'undefined') {
      const targetUrl = sectionId ? `${nextRoute}#${sectionId}` : nextRoute;
      window.history.pushState({}, '', targetUrl);
      if (!sectionId) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const targetId =
      pendingSection ??
      (route === '/pricing'
        ? 'pricing'
        : route === '/features'
          ? 'features'
          : route === '/architecture'
            ? 'architecture'
            : null);

    if (!targetId) return;

    const timer = window.setTimeout(() => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      setPendingSection(null);
    }, 40);

    return () => window.clearTimeout(timer);
  }, [route, pendingSection]);

  const activeArticle = route.startsWith('/blog/')
    ? getArticleBySlug(route.slice('/blog/'.length))
    : undefined;

  useEffect(() => {
    applyRouteSeo(route, activeArticle);
  }, [route, activeArticle]);

  const isLegalRoute =
    route === '/terms' ||
    route === '/refund-policy' ||
    route === '/privacy' ||
    route === '/contact';

  const isBlogRoute = route === '/blog' || route.startsWith('/blog/');

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA] text-slate-900">
      <Navbar currentRoute={route} onNavigate={navigate} />

      {route === '/earn' ? (
        <EarnPage />
      ) : isLegalRoute ? (
        <LegalPages route={route} onNavigate={navigate} />
      ) : isBlogRoute ? (
        activeArticle ? (
          <BlogArticlePage article={activeArticle} onNavigate={navigate} />
        ) : (
          <BlogIndexPage onNavigate={navigate} />
        )
      ) : (
        <main className="flex-1">
          <HeroSection onNavigate={navigate} />
          <ArchitectureWorkflowSection />
          <SponsoredAd src="/ads/native.html" height={280} />
          <ComparisonAndUseCasesSection />
          <PricingSection onNavigate={navigate} />
          <BlogHomeSection onNavigate={navigate} />
          <HowItWorksAndCompliance onNavigate={navigate} />
          <SponsoredAd src="/ads/banner.html" width={300} height={250} />
        </main>
      )}

      <Footer onNavigate={navigate} />
    </div>
  );
}
