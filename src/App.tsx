import { useCallback, useEffect, useState } from 'react';
import { AppRoute, ROUTE_META } from './data/vidrovelData';
import { INITIAL_VIDROVEL_SHOWCASE } from './data/catalogConstants';
import { fetchPublicCatalog } from './services/catalogService';
import { CatalogProduct } from './types/catalog';
import { ErrorBoundary } from './components/ErrorBoundary';
import { IntroVignette } from './components/IntroVignette';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { ProductsPage } from './pages/ProductsPage';
import { GalleryPage } from './pages/GalleryPage';
import { QuotePage } from './pages/QuotePage';
import { ContactPage } from './pages/ContactPage';
import { AdminProductsPage } from './pages/AdminProductsPage';

const VALID_ROUTES: AppRoute[] = [
  '/',
  '/sobre',
  '/servicos',
  '/produtos',
  '/galeria',
  '/orcamento',
  '/contato',
  '/admin',
];

function resolvePathToRoute(pathname: string): AppRoute {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/loja') {
    return '/produtos';
  }
  if (VALID_ROUTES.includes(normalized as AppRoute)) {
    return normalized as AppRoute;
  }
  return '/';
}

export default function App() {
  const [showIntro, setShowIntro] = useState<boolean>(true);
  const [siteRevealed, setSiteRevealed] = useState<boolean>(false);
  const [route, setRoute] = useState<AppRoute>(() =>
    resolvePathToRoute(window.location.pathname)
  );
  const [prefillService, setPrefillService] = useState<string | undefined>(undefined);
  const [catalogProducts, setCatalogProducts] = useState<CatalogProduct[]>(INITIAL_VIDROVEL_SHOWCASE);
  const [catalogLoading, setCatalogLoading] = useState<boolean>(true);

  const loadPublicCatalog = useCallback(async () => {
    setCatalogLoading(true);
    try {
      const result = await fetchPublicCatalog();
      setCatalogProducts(result.products);
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPublicCatalog();
  }, [loadPublicCatalog]);

  const navigate = (nextRoute: AppRoute, serviceHint?: string) => {
    setPrefillService(serviceHint);
    if (nextRoute !== route) {
      window.history.pushState({}, '', nextRoute);
      setRoute(nextRoute);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handlePopState = () => {
      setRoute(resolvePathToRoute(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const meta = ROUTE_META[route];
    document.title = meta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) {
      descEl.setAttribute('content', meta.description);
    }
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
      ogTitle.setAttribute('content', meta.title);
    }
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) {
      ogDesc.setAttribute('content', meta.description);
    }
  }, [route]);

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-zinc-50 text-zinc-950">
        {showIntro && (
          <IntroVignette
            onStartReveal={() => setSiteRevealed(true)}
            onFinished={() => {
              setSiteRevealed(true);
              setShowIntro(false);
            }}
          />
        )}
        <div
          aria-hidden={!siteRevealed}
          className={`min-h-screen flex flex-col ${
            siteRevealed ? 'opacity-100' : 'opacity-0 pointer-events-none select-none'
          }`}
        >
          <Navbar currentRoute={route} onNavigate={(r) => navigate(r)} />

          <main className="flex-1">
            {route === '/' && <HomePage products={catalogProducts} onNavigate={navigate} />}
            {route === '/sobre' && <AboutPage onNavigate={(r) => navigate(r)} />}
            {route === '/servicos' && <ServicesPage onNavigate={navigate} />}
            {route === '/produtos' && (
              <ProductsPage
                products={catalogProducts}
                loading={catalogLoading}
                onNavigate={navigate}
              />
            )}
            {route === '/galeria' && <GalleryPage onNavigate={navigate} />}
            {route === '/orcamento' && <QuotePage prefillService={prefillService} />}
            {route === '/contato' && <ContactPage onNavigate={navigate} />}
            {route === '/admin' && (
              <AdminProductsPage
                onNavigate={(r) => navigate(r)}
                onCatalogChanged={loadPublicCatalog}
              />
            )}
          </main>

          <Footer onNavigate={(r) => navigate(r)} />
          <FloatingWhatsApp currentRoute={route} />
        </div>
      </div>
    </ErrorBoundary>
  );
}
