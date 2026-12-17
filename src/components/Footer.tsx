import { Mail, MapPin, Phone } from 'lucide-react';
import { AppRoute, COMPANY_INFO } from '../data/vidrovelData';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const handleLink = (e: React.MouseEvent, route: AppRoute) => {
    e.preventDefault();
    onNavigate(route);
  };

  return (
    <footer className="bg-[#0B0C0E] text-zinc-300 border-t-2 border-[#C8161D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-zinc-800">
          {/* Bloco Institucional */}
          <div className="md:col-span-5 space-y-4">
            <BrandLogo variant="light" showPlaceholderNote />
            <p className="text-sm text-zinc-400 leading-relaxed max-w-md">
              Atuação em Mauá/SP desde {COMPANY_INFO.foundingDate} no comércio e instalação de
              vidros automotivos, para-brisas, mecanismos de portas, películas e acessórios.
            </p>
            <div className="text-xs text-zinc-400 space-y-1 font-mono-tech pt-1">
              <p>{COMPANY_INFO.legalName}</p>
              <p>CNPJ: {COMPANY_INFO.cnpj}</p>
            </div>
          </div>

          {/* Links Rápidos */}
          <div className="md:col-span-3 space-y-3">
            <h2 className="text-sm font-display font-semibold text-white">Navegação</h2>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="/"
                  onClick={(e) => handleLink(e, '/')}
                  className="hover:text-yellow-400 transition-colors"
                >
                  Página Inicial
                </a>
              </li>
              <li>
                <a
                  href="/sobre"
                  onClick={(e) => handleLink(e, '/sobre')}
                  className="hover:text-yellow-400 transition-colors"
                >
                  Sobre a Vidrovel
                </a>
              </li>
              <li>
                <a
                  href="/servicos"
                  onClick={(e) => handleLink(e, '/servicos')}
                  className="hover:text-yellow-400 transition-colors"
                >
                  Serviços Automotivos
                </a>
              </li>
              <li>
                <a
                  href="/produtos"
                  onClick={(e) => handleLink(e, '/produtos')}
                  className="hover:text-yellow-400 transition-colors"
                >
                  Produtos e Vidros
                </a>
              </li>
              <li>
                <a
                  href="/galeria"
                  onClick={(e) => handleLink(e, '/galeria')}
                  className="hover:text-yellow-400 transition-colors"
                >
                  Galeria de Fotos
                </a>
              </li>
              <li>
                <a
                  href="/orcamento"
                  onClick={(e) => handleLink(e, '/orcamento')}
                  className="text-yellow-400 hover:text-yellow-300 font-semibold transition-colors"
                >
                  Solicitar Orçamento
                </a>
              </li>
              <li>
                <a
                  href="/admin"
                  onClick={(e) => handleLink(e, '/admin')}
                  className="text-zinc-400 hover:text-white text-xs transition-colors"
                >
                  Painel Administrativo (Produtos)
                </a>
              </li>
            </ul>
          </div>

          {/* Contato e Localização */}
          <div className="md:col-span-4 space-y-3">
            <h2 className="text-sm font-display font-semibold text-white">
              Atendimento em Mauá
            </h2>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {COMPANY_INFO.address.street} — {COMPANY_INFO.address.neighborhood},{' '}
                  {COMPANY_INFO.address.city}/{COMPANY_INFO.address.state} · CEP{' '}
                  <span className="font-mono-tech">{COMPANY_INFO.address.cep}</span>
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-yellow-400 shrink-0" aria-hidden="true" />
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono-tech text-xs sm:text-sm">
                  <a
                    href={COMPANY_INFO.contacts.phonePrimaryHref}
                    className="hover:text-white transition-colors"
                  >
                    {COMPANY_INFO.contacts.phonePrimary}
                  </a>
                  <span aria-hidden="true" className="text-zinc-600">
                    ·
                  </span>
                  <a
                    href={COMPANY_INFO.contacts.phoneSecondaryHref}
                    className="hover:text-white transition-colors"
                  >
                    {COMPANY_INFO.contacts.phoneSecondary}
                  </a>
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-yellow-400 shrink-0" aria-hidden="true" />
                <a
                  href={`mailto:${COMPANY_INFO.contacts.email}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {COMPANY_INFO.contacts.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-zinc-500">
          <p>
            © {new Date().getFullYear()} {COMPANY_INFO.legalName}. Todos os direitos reservados.
          </p>
          <p>
            Fotografias reais da fachada, recepção, estoque e oficina em Mauá/SP.
          </p>
        </div>
      </div>
    </footer>
  );
}
