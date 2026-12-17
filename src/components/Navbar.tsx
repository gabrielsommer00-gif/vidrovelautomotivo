import { useEffect, useRef, useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import { AppRoute, COMPANY_INFO, buildWhatsAppUrl } from '../data/vidrovelData';
import { BrandLogo } from './BrandLogo';
import { WhatsAppIcon } from './WhatsAppIcon';

interface NavbarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

const MENU_LINKS: Array<{ route: AppRoute; label: string }> = [
  { route: '/', label: 'Início' },
  { route: '/sobre', label: 'Sobre' },
  { route: '/servicos', label: 'Serviços' },
  { route: '/produtos', label: 'Produtos' },
  { route: '/galeria', label: 'Galeria' },
  { route: '/contato', label: 'Contato' },
];

export function Navbar({ currentRoute, onNavigate }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  const whatsappHeaderUrl = buildWhatsAppUrl(
    'Olá, equipe VIDROVEL! Gostaria de solicitar um orçamento automotivo.'
  );

  const handleNav = (route: AppRoute) => {
    setMenuOpen(false);
    onNavigate(route);
  };

  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [menuOpen]);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 w-full bg-black border-b border-white/15"
    >
      {/* Cabeçalho fiel à referência: fundo preto absoluto, menu hambúrguer à esquerda, logo centralizada e WhatsApp à direita */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-[76px] sm:h-[88px] lg:h-[96px] grid grid-cols-[44px_1fr_44px] sm:grid-cols-[52px_1fr_52px] items-center gap-2 sm:gap-4">
        <div className="flex items-center justify-start">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center w-11 h-11 rounded-md text-white hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
            aria-expanded={menuOpen}
            aria-controls="site-nav-menu"
            aria-label={menuOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
          >
            {menuOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
          </button>
        </div>

        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNav('/');
          }}
          className="inline-flex items-center justify-center justify-self-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 rounded-sm"
          aria-label="Ir para a página inicial da VIDROVEL"
        >
          <BrandLogo variant="light" size="header" withSheen />
        </a>

        <div className="flex items-center justify-end">
          <a
            href={whatsappHeaderUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Falar com a VIDROVEL pelo WhatsApp"
            title="WhatsApp VIDROVEL"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
          >
            <WhatsAppIcon className="w-7 h-7" />
          </a>
        </div>
      </div>

      {/* Gaveta de navegação completa (mobile e desktop) */}
      {menuOpen && (
        <div
          id="site-nav-menu"
          className="absolute inset-x-0 top-full bg-[#060709]/98 backdrop-blur-md border-b border-white/15 shadow-2xl"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
            <nav className="flex flex-col md:flex-row md:flex-wrap gap-1.5 md:gap-2" aria-label="Navegação principal">
              {MENU_LINKS.map((item) => {
                const isActive = currentRoute === item.route;
                return (
                  <a
                    key={item.route}
                    href={item.route}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav(item.route);
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={`px-4 py-2.5 rounded-md text-sm sm:text-base font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#C8161D] text-white'
                        : 'text-zinc-200 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>

            <div className="pt-3 md:pt-0 border-t md:border-t-0 border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleNav('/orcamento')}
                className="py-2.5 px-5 bg-[#C8161D] hover:bg-[#a61016] text-white font-bold rounded-full text-sm transition-colors whitespace-nowrap cursor-pointer"
              >
                Solicitar Orçamento
              </button>
              <a
                href={COMPANY_INFO.contacts.phonePrimaryHref}
                className="py-2.5 px-4 border border-zinc-700 text-zinc-200 hover:bg-zinc-900 rounded-full text-sm font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Phone className="w-4 h-4 text-yellow-400" aria-hidden="true" />
                {COMPANY_INFO.contacts.phonePrimary}
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
