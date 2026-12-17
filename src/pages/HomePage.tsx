import { useState } from 'react';
import {
  ArrowRight,
  ChevronRight,
  ChevronsDown,
  ExternalLink,
  MapPin,
  Phone,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  AppRoute,
  COMPANY_INFO,
  GALLERY_ITEMS,
  REAL_PHOTOS,
  SERVICES_LIST,
  buildWhatsAppUrl,
} from '../data/vidrovelData';
import {
  MERCADO_LIVRE_STORE_URL,
  selectRepresentativeProductsByCategory,
} from '../data/catalogConstants';
import { CatalogProduct } from '../types/catalog';
import { ProductCard } from '../components/ProductCard';
import { ProductDetailModal } from '../components/ProductDetailModal';
import { ResilientImage } from '../components/ResilientImage';
import { WhatsAppIcon } from '../components/WhatsAppIcon';

const HERO_DESKTOP_IMAGE = '/src/assets/images/hero_vidrovel_cinema_desktop_1797518213467.jpg';
const HERO_MOBILE_IMAGE = '/src/assets/images/hero_vidrovel_cinema_mobile_1797518213910.jpg';

interface HomePageProps {
  products: CatalogProduct[];
  onNavigate: (route: AppRoute, prefillService?: string) => void;
}

export function HomePage({ products, onNavigate }: HomePageProps) {
  const [selectedProduct, setSelectedProduct] = useState<CatalogProduct | null>(null);
  const [desktopHeroError, setDesktopHeroError] = useState(false);
  const [mobileHeroError, setMobileHeroError] = useState(false);

  const whatsappHeroUrl = buildWhatsAppUrl(
    'Olá, equipe VIDROVEL! Gostaria de solicitar um orçamento para vidro ou peça automotiva.'
  );

  const featuredSolutions = SERVICES_LIST.slice(0, 4);
  const featuredProducts = selectRepresentativeProductsByCategory(products, 9);
  const previewGallery = [GALLERY_ITEMS[1], GALLERY_ITEMS[3], GALLERY_ITEMS[4]];

  const scrollToServices = () => {
    const target = document.getElementById('servicos-oficina');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      onNavigate('/servicos');
    }
  };

  return (
    <div>
      {/* 1. PRIMEIRA DOBRA — REPRODUÇÃO FIEL DA REFERÊNCIA VISUAL VIDROVEL */}
      <section className="relative bg-[#07090D] text-white overflow-hidden min-h-[calc(100svh-76px)] sm:min-h-[calc(100svh-88px)] lg:min-h-[calc(100svh-96px)] flex flex-col justify-between">
        {/* Camada fotográfica cinematográfica: automóvel em baixo + fachada de vidro arquitetônico ao fundo */}
        <div className="pointer-events-none absolute inset-0 select-none overflow-hidden" aria-hidden="true">
          {!desktopHeroError && (
            <img
              src={HERO_DESKTOP_IMAGE}
              alt=""
              width={1920}
              height={1080}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              onError={() => setDesktopHeroError(true)}
              className="hidden md:block w-full h-full object-cover object-[50%_72%]"
            />
          )}

          {!mobileHeroError && (
            <img
              src={HERO_MOBILE_IMAGE}
              alt=""
              width={1080}
              height={1440}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              onError={() => setMobileHeroError(true)}
              className="md:hidden w-full h-full object-cover object-[50%_82%]"
            />
          )}

          {/* Sobreposição escura graduada para garantir leitura mantendo automóvel e fachada visíveis */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/78 via-[#070B12]/48 to-black/30" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,rgba(6,8,12,0.72)_0%,rgba(6,8,12,0.34)_56%,rgba(4,6,10,0.58)_100%)]" />

          {/* Plano geométrico diagonal escuro translúcido à esquerda (como na referência) */}
          <div
            className="hidden sm:block absolute inset-0 bg-gradient-to-br from-[#0F1115]/78 via-[#12141A]/42 to-transparent"
            style={{ clipPath: 'polygon(0 0, 56% 0, 12% 72%, 0 78%)' }}
          />
          <div
            className="sm:hidden absolute inset-0 bg-gradient-to-br from-[#0F1115]/80 via-[#14161D]/45 to-transparent"
            style={{ clipPath: 'polygon(0 0, 62% 0, 0 58%)' }}
          />

          {/* Elementos geométricos diagonais vermelhos no canto superior esquerdo */}
          <div
            className="absolute top-0 left-0 w-32 h-32 sm:w-44 sm:h-44 lg:w-52 lg:h-52 bg-gradient-to-br from-[#FF141C] to-[#A80A10] shadow-[0_0_28px_rgba(255,20,28,0.45)]"
            style={{ clipPath: 'polygon(0 0, 72% 0, 0 72%)' }}
          />
          <div
            className="absolute top-0 left-0 w-40 h-40 sm:w-56 sm:h-56 lg:w-64 lg:h-64 bg-[#FF1F27]"
            style={{ clipPath: 'polygon(84% 0, 91% 0, 0 91%, 0 84%)' }}
          />

          {/* Elemento geométrico diagonal vermelho no canto inferior direito */}
          <div
            className="absolute bottom-0 right-0 w-28 h-36 sm:w-40 sm:h-52 lg:w-48 lg:h-64 bg-gradient-to-tl from-[#E8131B] to-[#FF222B]"
            style={{ clipPath: 'polygon(100% 34%, 100% 56%, 56% 100%, 34% 100%)' }}
          />
          <div
            className="absolute bottom-0 right-0 w-28 h-36 sm:w-40 sm:h-52 lg:w-48 lg:h-64 bg-black"
            style={{ clipPath: 'polygon(100% 56%, 100% 100%, 56% 100%)' }}
          />
        </div>

        {/* Conteúdo centralizado fiel à hierarquia e proporção da referência */}
        <div className="relative z-10 flex-1 max-w-4xl w-full mx-auto px-5 sm:px-8 pt-8 sm:pt-12 lg:pt-14 pb-24 sm:pb-28 lg:pb-32 flex flex-col items-center justify-center text-center">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="w-full flex flex-col items-center"
          >
            <h1 className="font-display font-extrabold italic tracking-tight text-center select-none drop-shadow-[0_6px_26px_rgba(0,0,0,0.92)]">
              <span
                className="block text-white leading-[1.06]"
                style={{ fontSize: 'clamp(1.75rem, 3.8vw, 3.05rem)' }}
              >
                Venda e instalação
              </span>
              <span
                className="block leading-[0.94] mt-0.5 bg-gradient-to-b from-[#FFE655] via-[#FFCC00] to-[#F39C00] bg-clip-text text-transparent drop-shadow-[0_4px_24px_rgba(255,196,0,0.22)]"
                style={{ fontSize: 'clamp(2.9rem, 6.8vw, 5.15rem)' }}
              >
                de vidros
              </span>
              <span
                className="block text-white leading-[1.02] mt-0.5"
                style={{ fontSize: 'clamp(2.2rem, 4.9vw, 3.7rem)' }}
              >
                automotivos
              </span>
            </h1>

            <p className="mt-4 sm:mt-5 italic text-zinc-200 text-[15px] sm:text-[18px] lg:text-[19px] leading-snug max-w-[320px] sm:max-w-[440px] mx-auto drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
              Qualidade, segurança e o melhor atendimento para o seu veículo.
            </p>

            {/* Filete luminoso vermelho discreto entre descrição e botões */}
            <div
              className="mt-5 sm:mt-6 w-44 sm:w-56 h-[1.5px] bg-gradient-to-r from-transparent via-[#FF1F27] to-transparent shadow-[0_0_12px_rgba(255,31,39,0.85)]"
              aria-hidden="true"
            />

            {/* Dois botões centralizados, um abaixo do outro, conforme referência */}
            <div className="mt-5 sm:mt-6 w-full flex flex-col items-center gap-3.5">
              <a
                href={whatsappHeroUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full max-w-[318px] sm:max-w-[356px] h-[52px] sm:h-[56px] px-6 rounded-full inline-flex items-center justify-between gap-3 bg-gradient-to-b from-[#EF1922] via-[#CC1118] to-[#98090F] hover:from-[#ff252e] hover:via-[#db141c] hover:to-[#ad0b12] active:scale-[0.99] text-white border border-[#ff7a7e]/45 shadow-[0_0_24px_rgba(235,24,34,0.58),0_10px_24px_rgba(0,0,0,0.65)] transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
              >
                <WhatsAppIcon className="w-6 h-6 shrink-0" />
                <span className="text-[15px] sm:text-base font-bold tracking-tight">
                  Orçamento pelo WhatsApp
                </span>
                <ChevronRight className="w-5 h-5 shrink-0 opacity-95" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={scrollToServices}
                className="w-full max-w-[288px] sm:max-w-[316px] h-[46px] sm:h-[50px] px-6 rounded-full inline-flex items-center justify-between gap-3 bg-black/50 hover:bg-white/12 backdrop-blur-[2px] text-white border-[1.5px] border-white/85 hover:border-white transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
              >
                <Wrench className="w-4 h-4 text-white shrink-0" aria-hidden="true" />
                <span className="text-sm sm:text-[15px] font-medium">
                  Conheça nossos serviços
                </span>
                <ChevronRight className="w-4 h-4 shrink-0 opacity-95" aria-hidden="true" />
              </button>
            </div>

            {/* Indicador animado de rolagem com duas setas para baixo */}
            <div className="mt-7 sm:mt-8 flex justify-center">
              <button
                type="button"
                onClick={scrollToServices}
                aria-label="Rolar para conhecer nossos serviços"
                className="vidrovel-scroll-float inline-flex items-center justify-center w-11 h-11 rounded-full text-white/90 hover:text-white hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
              >
                <ChevronsDown className="w-7 h-7" strokeWidth={2.2} aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FAIXA DE DADOS INSTITUCIONAIS (4 COLUNAS) */}
      <section id="dados-institucionais" className="bg-white border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            <div className="space-y-1">
              <p className="text-xs text-zinc-500 font-medium">Fundação registrada</p>
              <p className="text-xl font-display font-bold text-zinc-950 font-mono-tech">
                31/07/1996
              </p>
              <p className="text-xs text-zinc-600">Estabelecimento consolidado em Mauá</p>
            </div>

            <div className="space-y-1">
              <p className="text-xs text-zinc-500 font-medium">Comércio e instalação</p>
              <p className="text-xl font-display font-bold text-zinc-950">
                Nacionais e Importados
              </p>
              <p className="text-xs text-zinc-600">Para-brisas, laterais, vigias e peças</p>
            </div>

            <div className="space-y-1">
              <p className="text-xs text-zinc-500 font-medium">Localização em Mauá</p>
              <p className="text-xl font-display font-bold text-zinc-950">Av. Capitão João, 1982</p>
              <p className="text-xs text-zinc-600">Vila Vitória · CEP 09360-120</p>
            </div>

            <div className="space-y-1">
              <p className="text-xs text-zinc-500 font-medium">Telefones de contato</p>
              <p className="text-xl font-display font-bold text-[#C8161D] font-mono-tech">
                {COMPANY_INFO.contacts.phonePrimary}
              </p>
              <p className="text-xs text-zinc-600 font-mono-tech">
                {COMPANY_INFO.contacts.phoneSecondary}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. APRESENTAÇÃO DA EMPRESA COM OFICINA REAL */}
      <section className="bg-zinc-50 py-16 sm:py-20 border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <p className="text-xs font-bold text-[#C8161D] uppercase tracking-wider">
                  Tradição desde 1996
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 text-balance">
                  Estrutura completa de oficina, estoque e balcão de atendimento
                </h2>
                <p className="text-zinc-600 leading-relaxed">
                  Registrada como <strong>{COMPANY_INFO.legalName}</strong> desde julho de 1996, a
                  VIDROVEL atua na venda de vidros automotivos, instalação técnica em oficina
                  coberta e manutenção de mecanismos de porta e acessórios.
                </p>
                <p className="text-zinc-600 leading-relaxed">
                  Nossa sede reúne baias internas para atendimento simultâneo de veículos, estoque
                  organizado de para-brisas e vidros laterais/traseiros, balcão de peças e sala de
                  espera equipada para comodidade dos clientes.
                </p>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('/sobre')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[#C8161D] hover:bg-[#a61016] text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Conhecer nossas instalações
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/orcamento')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-yellow-400 hover:bg-yellow-300 text-zinc-950 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Solicitar orçamento
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[320px] max-h-[460px] rounded-xl overflow-hidden border border-zinc-200 bg-zinc-900">
                <ResilientImage
                  src={REAL_PHOTOS.oficinaEquipeAtendimento}
                  alt="Equipe técnica da VIDROVEL em atendimento simultâneo nas baias internas da oficina em Mauá"
                  loading="eager"
                  fallbackTitle="Oficina VIDROVEL — Mauá/SP"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PRINCIPAIS SOLUÇÕES E SERVIÇOS REAIS */}
      <section id="servicos-oficina" className="scroll-mt-20 bg-white py-16 sm:py-20 border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-bold text-[#C8161D] uppercase tracking-wider">
                Serviços na oficina
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 text-balance">
                Para-brisas, máquinas de vidro, retrovisores e restauração de faróis
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/servicos')}
              className="inline-flex items-center gap-2 text-sm font-bold text-[#C8161D] hover:text-[#9F1117] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ver todos os serviços
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredSolutions.map((service, idx) => {
              const isWide = idx === 0 || idx === 3;
              return (
                <article
                  key={service.id}
                  className={`${
                    isWide ? 'md:col-span-2' : 'md:col-span-1'
                  } group rounded-xl border border-zinc-200 bg-zinc-50 overflow-hidden flex flex-col justify-between transition-colors hover:border-[#C8161D]/50`}
                >
                  <div className="h-60 sm:h-64 w-full overflow-hidden bg-zinc-900">
                    <ResilientImage
                      src={service.image}
                      alt={service.imageAlt}
                      containerVariant={isWide ? 'wide' : 'default'}
                      isIllustrative={service.isIllustrative}
                      showIllustrativeLabel={service.isIllustrative}
                      fallbackTitle={service.title}
                    />
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs text-zinc-500">
                        <span className="font-mono-tech font-bold text-[#C8161D]">
                          {service.index}.
                        </span>
                        <span>{service.categoryLabel}</span>
                      </div>
                      <h3 className="font-display text-lg sm:text-xl font-bold text-zinc-950">
                        {service.title}
                      </h3>
                      <p className="text-sm text-zinc-600 leading-relaxed">{service.summary}</p>
                    </div>

                    <div className="pt-3 flex items-center justify-between gap-4 border-t border-zinc-200">
                      <button
                        type="button"
                        onClick={() => onNavigate('/orcamento', service.quoteServiceValue)}
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C8161D] hover:text-[#9F1117] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Solicitar orçamento
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('/servicos')}
                        className="text-xs font-medium text-zinc-500 hover:text-zinc-900 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Detalhes
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. VENDA DE VIDROS AUTOMOTIVOS E ESTOQUE REAL */}
      <section className="bg-[#0B0C0E] text-white py-16 sm:py-20 border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-xs font-bold text-yellow-400 uppercase tracking-wider">
                Venda de vidros automotivos e peças
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white text-balance">
                Para-brisas, vidros laterais, vigias e peças específicas por modelo
              </h2>
              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                Comercializamos vidros automotivos nacionais e importados, além de máquinas de
                vidro, fechaduras, borrachas e acessórios. Consulte a aplicação exata para o ano e
                versão do seu veículo.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('/produtos')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-yellow-400 hover:bg-yellow-300 text-zinc-950 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Explorar Catálogo de Produtos
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <a
                  href={MERCADO_LIVRE_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-[#C8161D] hover:bg-[#a61016] text-white border border-yellow-400/40 text-xs sm:text-sm font-bold transition-colors sm:whitespace-nowrap text-center"
                >
                  VER TODOS OS PRODUTOS NO MERCADO LIVRE
                  <ExternalLink className="w-4 h-4 text-yellow-300 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <figure className="rounded-xl overflow-hidden border border-zinc-800 bg-zinc-900">
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <ResilientImage
                    src={REAL_PHOTOS.estoqueVidros}
                    alt="Fotografia real do estoque de vidros automotivos organizado na VIDROVEL"
                    fallbackTitle="Estoque de Vidros Automotivos VIDROVEL"
                  />
                </div>
                <figcaption className="px-4 py-2.5 bg-zinc-950 border-t border-zinc-800 text-xs text-zinc-400">
                  Estoque real organizado por linha e modelo de veículo na VIDROVEL Mauá
                </figcaption>
              </figure>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                variant="dark"
                onQuote={onNavigate}
                onSelectProduct={setSelectedProduct}
              />
            ))}
          </div>

          {/* Diferenciais */}
          <div className="pt-4 grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-zinc-800">
            <div className="space-y-2 pt-4">
              <div className="inline-flex items-center gap-2 text-yellow-400 text-sm font-semibold">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Avaliação técnica transparente</span>
              </div>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Orientamos claramente quando o reparo da trinca é possível ou quando a substituição
                do vidro garante a segurança.
              </p>
            </div>

            <div className="space-y-2 pt-4">
              <div className="inline-flex items-center gap-2 text-yellow-400 text-sm font-semibold">
                <Wrench className="w-4 h-4" aria-hidden="true" />
                <span>Vidros e mecanismos de porta</span>
              </div>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Atendimento integrado para troca de vidros, máquinas de vidro manuais e elétricas,
                travas, fechaduras e borrachas.
              </p>
            </div>

            <div className="space-y-2 pt-4">
              <div className="inline-flex items-center gap-2 text-yellow-400 text-sm font-semibold">
                <MapPin className="w-4 h-4" aria-hidden="true" />
                <span>Estrutura própria desde 1996</span>
              </div>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Fácil acesso na Av. Capitão João, 1982, com balcão de atendimento e sala de espera
                equipada com Wi-Fi e bebedouro.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. PRÉVIA DA GALERIA DE FOTOS REAIS */}
      <section className="bg-zinc-50 py-16 sm:py-20 border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#C8161D] uppercase tracking-wider">
                Conheça por dentro
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950">
                Fachada, balcão de atendimento e sala de espera
              </h2>
              <p className="text-sm text-zinc-600">
                Registros reais do atendimento ao cliente e da infraestrutura da VIDROVEL em Mauá.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/galeria')}
              className="inline-flex items-center gap-2 text-sm font-bold text-[#C8161D] hover:text-[#9F1117] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ver galeria completa
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {previewGallery.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate('/galeria')}
                className="group text-left rounded-xl border border-zinc-200 bg-white overflow-hidden transition-colors hover:border-[#C8161D]/60 cursor-pointer"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-900">
                  <ResilientImage
                    src={item.image}
                    alt={item.alt}
                    isIllustrative={item.isIllustrative}
                  />
                </div>
                <div className="p-4 space-y-1">
                  <p className="text-xs font-semibold text-[#C8161D]">{item.categoryLabel}</p>
                  <h3 className="font-display text-base font-bold text-zinc-950">{item.title}</h3>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 6. CHAMADA PARA ORÇAMENTO + LOCALIZAÇÃO */}
      <section className="bg-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-xl border-2 border-[#C8161D] bg-[#0B0C0E] text-white p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs font-bold text-yellow-400 uppercase tracking-wider">
                Orçamento rápido em Mauá
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white text-balance">
                Precisa de vidro automotivo, máquina de vidro ou película?
              </h2>
              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-2xl">
                Informe marca, modelo, ano e o serviço desejado para receber atendimento rápido pelo
                WhatsApp, telefone ou e-mail.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('/orcamento')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-yellow-400 hover:bg-yellow-300 text-zinc-950 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Preencher Formulário de Orçamento
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <a
                  href={COMPANY_INFO.contacts.phonePrimaryHref}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-[#C8161D] hover:bg-[#a61016] text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0"
                >
                  <Phone className="w-4 h-4 text-yellow-300" aria-hidden="true" />
                  <span className="font-mono-tech">{COMPANY_INFO.contacts.phonePrimary}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4 border-t lg:border-t-0 lg:border-l border-zinc-800 pt-6 lg:pt-0 lg:pl-8">
              <div className="space-y-1">
                <p className="text-xs text-zinc-400">Endereço em Mauá</p>
                <p className="font-display font-bold text-yellow-400">
                  {COMPANY_INFO.address.street}
                </p>
                <p className="text-sm text-zinc-200">
                  {COMPANY_INFO.address.neighborhood} · {COMPANY_INFO.address.city}/
                  {COMPANY_INFO.address.state}
                </p>
                <p className="text-xs text-zinc-400 font-mono-tech">
                  CEP {COMPANY_INFO.address.cep}
                </p>
              </div>

              <div className="flex flex-wrap gap-4 pt-1">
                <a
                  href={COMPANY_INFO.maps.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-yellow-400 hover:text-yellow-300 whitespace-nowrap shrink-0"
                >
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                  Traçar rota no Google Maps
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('/contato')}
                  className="text-sm font-medium text-zinc-300 hover:text-white underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Ver todos os contatos
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onQuote={onNavigate}
      />
    </div>
  );
}
