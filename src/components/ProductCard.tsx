import { ExternalLink, Eye, MessageSquare } from 'lucide-react';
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

interface ProductCardProps {
  product: CatalogProduct;
  onQuote?: (route: AppRoute, prefillService?: string) => void;
  onSelectProduct?: (product: CatalogProduct) => void;
  variant?: 'light' | 'dark';
}

export function ProductCard({
  product,
  onQuote,
  onSelectProduct,
  variant = 'light',
}: ProductCardProps) {
  const hasIndividualLink = hasIndividualMercadoLivreLink(product.mercadoLivreUrl);
  const categoryLabel = getCategoryLabel(product.category, product.categoryLabel);
  const gallery = getProductGallery(product);
  const specs = getProductSpecifications(product).slice(0, 2);
  const isDark = variant === 'dark';

  const cardBg = isDark
    ? 'bg-[#111317] border-zinc-800 hover:border-yellow-400/50 text-white'
    : 'bg-white border-zinc-200 hover:border-[#C8161D]/50 text-zinc-950';

  const mutedText = isDark ? 'text-zinc-400' : 'text-zinc-600';
  const strongLabel = isDark ? 'text-zinc-200' : 'text-zinc-800';
  const dividerClass = isDark ? 'border-zinc-800' : 'border-zinc-100';
  const categoryColor = isDark ? 'text-yellow-400' : 'text-[#C8161D]';
  const showSide = product.partSide && product.partSide !== 'Não aplicável';
  const refLabel = product.skuCode || product.externalId;
  const isStudioProductPhoto =
    product.imageUrl.startsWith('/assets/vidrovel/produtos/') ||
    product.imageUrl.startsWith('data:') ||
    product.imageUrl.includes('produto-teto');
  const imageBoxBg = isStudioProductPhoto
    ? isDark
      ? 'bg-white'
      : 'bg-white border-b border-zinc-100'
    : 'bg-zinc-900';

  return (
    <article
      className={`rounded-xl border overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 ${cardBg}`}
    >
      {onSelectProduct ? (
        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          aria-label={`Ver detalhes de ${product.name}`}
          className={`aspect-[4/3] w-full overflow-hidden ${imageBoxBg} block text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8161D]`}
        >
          <ResilientImage
            src={product.imageUrl}
            alt={product.imageAlt || product.name}
            objectFit={isStudioProductPhoto ? 'contain' : 'cover'}
            fallbackTitle={product.name}
          />
        </button>
      ) : (
        <div className={`aspect-[4/3] w-full overflow-hidden ${imageBoxBg}`}>
          <ResilientImage
            src={product.imageUrl}
            alt={product.imageAlt || product.name}
            objectFit={isStudioProductPhoto ? 'contain' : 'cover'}
            fallbackTitle={product.name}
          />
        </div>
      )}

      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            <span className={`font-bold ${categoryColor}`}>{categoryLabel}</span>
            {refLabel && (
              <>
                <span aria-hidden="true" className="text-zinc-400">
                  ·
                </span>
                <span className={`font-mono-tech ${mutedText}`}>Ref. {refLabel}</span>
              </>
            )}
            {gallery.length > 1 && (
              <>
                <span aria-hidden="true" className="text-zinc-400">
                  ·
                </span>
                <span className={mutedText}>{gallery.length} fotos</span>
              </>
            )}
          </div>

          {onSelectProduct ? (
            <button
              type="button"
              onClick={() => onSelectProduct(product)}
              className="text-left block w-full cursor-pointer hover:underline underline-offset-4"
            >
              <h3 className="font-display text-base sm:text-lg font-bold leading-snug">
                {product.name}
              </h3>
            </button>
          ) : (
            <h3 className="font-display text-base sm:text-lg font-bold leading-snug">
              {product.name}
            </h3>
          )}

          <p className={`text-sm leading-relaxed line-clamp-3 ${mutedText}`}>
            {product.description}
          </p>

          <dl className={`pt-2 border-t ${dividerClass} space-y-1 text-xs`}>
            <div className="flex flex-wrap gap-x-1.5">
              <dt className={`font-semibold ${strongLabel}`}>Veículo:</dt>
              <dd className={mutedText}>
                {product.vehicleBrand} {product.vehicleModel}
              </dd>
            </div>
            <div className="flex flex-wrap gap-x-1.5">
              <dt className={`font-semibold ${strongLabel}`}>Ano de aplicação:</dt>
              <dd className={`font-mono-tech ${mutedText}`}>{product.vehicleYear}</dd>
            </div>
            {showSide && (
              <div className="flex flex-wrap gap-x-1.5">
                <dt className={`font-semibold ${strongLabel}`}>Lado / Posição:</dt>
                <dd className={mutedText}>{product.partSide}</dd>
              </div>
            )}
          </dl>

          {specs.length > 0 && (
            <ul className={`pt-2 border-t ${dividerClass} space-y-1 text-xs ${mutedText}`}>
              {specs.map((spec, idx) => (
                <li key={`${product.id}-card-spec-${idx}`} className="truncate">
                  · {spec}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={`pt-4 border-t ${dividerClass} space-y-3`}>
          {product.hasPrice && product.priceCents > 0 ? (
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display text-xl font-extrabold font-mono-tech tabular-nums">
                {formatPriceBRL(product.priceCents)}
              </span>
              {product.priceUpdatedAt && (
                <span className={`text-[11px] ${mutedText}`}>
                  Atualizado em {product.priceUpdatedAt}
                </span>
              )}
            </div>
          ) : (
            <p className={`text-xs ${mutedText}`}>
              Consulte valor atualizado e frete na loja oficial no Mercado Livre.
            </p>
          )}

          <div className="space-y-2">
            {hasIndividualLink ? (
              <a
                href={product.mercadoLivreUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md bg-yellow-400 hover:bg-yellow-300 active:bg-yellow-500 text-zinc-950 text-xs sm:text-sm font-extrabold tracking-wide transition-colors text-center"
              >
                <span>COMPRAR NO MERCADO LIVRE</span>
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            ) : (
              <a
                href={MERCADO_LIVRE_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md bg-[#C8161D] hover:bg-[#a61016] text-white border border-yellow-400/40 text-xs sm:text-sm font-bold transition-colors text-center"
              >
                <span>Consultar disponibilidade no Mercado Livre</span>
                <ExternalLink className="w-4 h-4 text-yellow-300 shrink-0" aria-hidden="true" />
              </a>
            )}

            {onSelectProduct && (
              <button
                type="button"
                onClick={() => onSelectProduct(product)}
                className={`w-full min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-md border text-xs font-semibold transition-colors cursor-pointer ${
                  isDark
                    ? 'border-zinc-700 text-zinc-200 hover:bg-zinc-800'
                    : 'border-zinc-300 text-zinc-800 hover:bg-zinc-100'
                }`}
              >
                <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Ver detalhes e especificações</span>
              </button>
            )}
          </div>

          {onQuote && (
            <button
              type="button"
              onClick={() => onQuote('/orcamento', product.name)}
              className={`w-full min-h-[36px] inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                isDark ? 'text-zinc-300 hover:text-yellow-400' : 'text-zinc-600 hover:text-[#C8161D]'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Solicitar orçamento com instalação em Mauá</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
