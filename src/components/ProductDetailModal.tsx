import { useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MessageSquare,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  MERCADO_LIVRE_STORE_URL,
  formatPriceBRL,
  getCategoryLabel,
  getProductGallery,
  getProductSpecifications,
  hasIndividualMercadoLivreLink,
} from '../data/catalogConstants';
import { AppRoute } from '../data/vidrovelData';
import { CatalogProduct } from '../types/catalog';
import { ResilientImage } from './ResilientImage';

interface ProductDetailModalProps {
  product: CatalogProduct | null;
  onClose: () => void;
  onQuote?: (route: AppRoute, prefillService?: string) => void;
}

export function ProductDetailModal({ product, onClose, onQuote }: ProductDetailModalProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const gallery = getProductGallery(product);
  const safeIndex = activeIndex < gallery.length ? activeIndex : 0;
  const activeImage = gallery[safeIndex] || product.imageUrl;
  const specs = getProductSpecifications(product);
  const categoryLabel = getCategoryLabel(product.category, product.categoryLabel);
  const hasIndividualLink = hasIndividualMercadoLivreLink(product.mercadoLivreUrl);
  const buyUrl = hasIndividualLink ? product.mercadoLivreUrl : MERCADO_LIVRE_STORE_URL;
  const showSide = product.partSide && product.partSide !== 'Não aplicável';

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % gallery.length);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl rounded-2xl border border-zinc-200 bg-white text-zinc-950 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Barra Superior do Modal */}
        <div className="bg-[#0B0C0E] text-white px-5 py-3.5 border-b-2 border-[#C8161D] flex items-center justify-between gap-4 shrink-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
            <span className="font-bold text-yellow-400 uppercase tracking-wider">
              {categoryLabel}
            </span>
            {(product.skuCode || product.externalId) && (
              <>
                <span aria-hidden="true" className="text-zinc-500">
                  ·
                </span>
                <span className="font-mono-tech text-zinc-300">
                  {product.externalId || `Ref. ${product.skuCode}`}
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes do produto"
            className="inline-flex items-center justify-center w-9 h-9 rounded-md text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Conteúdo Principal Scrollável */}
        <div className="overflow-y-auto p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8">
          {/* Coluna Esquerda: Galeria de Imagens Padronizada */}
          <div className="lg:col-span-6 space-y-3">
            <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden border border-zinc-200 bg-zinc-50">
              <ResilientImage
                src={activeImage}
                alt={product.imageAlt || product.name}
                objectFit="contain"
                loading="eager"
                fallbackTitle={product.name}
              />

              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Foto anterior"
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/70 hover:bg-black text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Próxima foto"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/70 hover:bg-black text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-zinc-500">
                  <span>Galeria de fotos do produto</span>
                  <span className="font-mono-tech">
                    {safeIndex + 1} / {gallery.length}
                  </span>
                </div>
                <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
                  {gallery.map((imgUrl, idx) => {
                    const isSelected = idx === safeIndex;
                    return (
                      <button
                        key={`${product.id}-thumb-${idx}`}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`Visualizar foto ${idx + 1} de ${gallery.length}`}
                        className={`aspect-square rounded-lg overflow-hidden border-2 bg-zinc-50 transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#C8161D] ring-2 ring-[#C8161D]/25'
                            : 'border-zinc-200 hover:border-zinc-400'
                        }`}
                      >
                        <ResilientImage
                          src={imgUrl}
                          alt={`${product.name} — miniatura ${idx + 1}`}
                          objectFit="contain"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Coluna Direita: Ficha Técnica e Ação de Compra */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div className="space-y-2">
                <h2
                  id="product-modal-title"
                  className="font-display text-xl sm:text-2xl font-extrabold text-zinc-950 leading-tight"
                >
                  {product.name}
                </h2>
                <p className="text-sm text-zinc-600 leading-relaxed">{product.description}</p>
              </div>

              {/* Aplicação Veicular */}
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Aplicação e compatibilidade
                </p>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  <div>
                    <dt className="text-xs text-zinc-500">Marca</dt>
                    <dd className="font-semibold text-zinc-900">{product.vehicleBrand}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-zinc-500">Modelo</dt>
                    <dd className="font-semibold text-zinc-900">{product.vehicleModel}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-zinc-500">Ano de aplicação</dt>
                    <dd className="font-mono-tech font-semibold text-zinc-900">
                      {product.vehicleYear}
                    </dd>
                  </div>
                  {showSide && (
                    <div>
                      <dt className="text-xs text-zinc-500">Lado / Posição</dt>
                      <dd className="font-semibold text-zinc-900">{product.partSide}</dd>
                    </div>
                  )}
                </dl>
              </div>

              {/* Características / Especificações Técnicas */}
              {specs.length > 0 && (
                <div className="space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                    Características principais
                  </p>
                  <ul className="space-y-1.5">
                    {specs.map((spec, idx) => (
                      <li
                        key={`${product.id}-spec-${idx}`}
                        className="flex items-start gap-2 text-sm text-zinc-700"
                      >
                        <Check
                          className="w-4 h-4 text-[#C8161D] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Bloco de Preço + Compra Direta no Mercado Livre */}
            <div className="pt-5 border-t border-zinc-200 space-y-4">
              {product.hasPrice && product.priceCents > 0 ? (
                <div className="flex items-baseline justify-between gap-3">
                  <div>
                    <p className="text-xs text-zinc-500">Valor de referência</p>
                    <p className="font-display text-2xl sm:text-3xl font-extrabold font-mono-tech tabular-nums text-zinc-950">
                      {formatPriceBRL(product.priceCents)}
                    </p>
                  </div>
                  {product.priceUpdatedAt && (
                    <span className="text-xs text-zinc-500">
                      Atualizado em {product.priceUpdatedAt}
                    </span>
                  )}
                </div>
              ) : (
                <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                  Consulte valor atualizado, opções de parcelamento e frete diretamente no anúncio
                  oficial da VIDROVEL no Mercado Livre.
                </p>
              )}

              <div className="space-y-2.5">
                <a
                  href={buyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-md bg-yellow-400 hover:bg-yellow-300 active:bg-yellow-500 text-zinc-950 text-sm font-extrabold tracking-wide transition-colors text-center"
                >
                  <span>
                    {hasIndividualLink
                      ? 'COMPRAR NO MERCADO LIVRE'
                      : 'CONSULTAR NA LOJA OFICIAL NO MERCADO LIVRE'}
                  </span>
                  <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>

                {onQuote && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onQuote('/orcamento', product.name);
                    }}
                    className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-800 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4 text-[#C8161D]" aria-hidden="true" />
                    <span>Solicitar orçamento com instalação em Mauá</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs text-zinc-500 pt-1">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                <span>
                  Compra finalizada diretamente no ambiente seguro do Mercado Livre.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
