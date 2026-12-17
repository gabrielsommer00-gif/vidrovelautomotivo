import { useMemo, useState } from 'react';
import { ExternalLink, Layers, Search, Settings, Store, X } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { ProductDetailModal } from '../components/ProductDetailModal';
import { ResilientImage } from '../components/ResilientImage';
import {
  MERCADO_LIVRE_STORE_URL,
  buildDynamicCategories,
  getCategoryLabel,
} from '../data/catalogConstants';
import { AppRoute, REAL_PHOTOS } from '../data/vidrovelData';
import { CatalogCategorySlug, CatalogProduct } from '../types/catalog';

interface ProductsPageProps {
  products: CatalogProduct[];
  loading: boolean;
  onNavigate: (route: AppRoute, prefillService?: string) => void;
}

type CategoryFilter = 'todos' | CatalogCategorySlug;

export function ProductsPage({ products, loading, onNavigate }: ProductsPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('todos');
  const [selectedBrand, setSelectedBrand] = useState<string>('todas');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<CatalogProduct | null>(null);

  const activeProducts = useMemo(() => products.filter((p) => p.active), [products]);

  const dynamicCategories = useMemo(
    () => buildDynamicCategories(activeProducts),
    [activeProducts]
  );

  const availableBrands = useMemo(() => {
    const brands = Array.from(
      new Set(
        activeProducts
          .map((p) => p.vehicleBrand.trim())
          .filter(
            (b) =>
              b &&
              b !== 'Diversas montadoras' &&
              b !== 'Linha Automotiva' &&
              b !== 'Consultar montadora'
          )
      )
    ).sort((a, b) => a.localeCompare(b, 'pt-BR'));
    return brands;
  }, [activeProducts]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of activeProducts) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, [activeProducts]);

  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return activeProducts.filter((item) => {
      const matchesCat = selectedCategory === 'todos' || item.category === selectedCategory;
      const matchesBrand =
        selectedBrand === 'todas' ||
        item.vehicleBrand.toLowerCase() === selectedBrand.toLowerCase();
      const catLabel = getCategoryLabel(item.category, item.categoryLabel).toLowerCase();
      const specsText = Array.isArray(item.specifications)
        ? item.specifications.join(' ').toLowerCase()
        : '';
      const matchesQuery =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.vehicleBrand.toLowerCase().includes(query) ||
        item.vehicleModel.toLowerCase().includes(query) ||
        item.vehicleYear.toLowerCase().includes(query) ||
        item.partSide.toLowerCase().includes(query) ||
        item.skuCode.toLowerCase().includes(query) ||
        (item.externalId || '').toLowerCase().includes(query) ||
        catLabel.includes(query) ||
        specsText.includes(query);

      return matchesCat && matchesBrand && matchesQuery;
    });
  }, [activeProducts, selectedCategory, selectedBrand, searchTerm]);

  const clearFilters = () => {
    setSelectedCategory('todos');
    setSelectedBrand('todas');
    setSearchTerm('');
  };

  return (
    <div className="bg-zinc-50">
      {/* Cabeçalho da Loja / Vitrine Oficial integrada ao Mercado Livre */}
      <section className="bg-[#0B0C0E] text-white py-12 sm:py-16 border-b-4 border-[#C8161D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-bold text-yellow-400 uppercase tracking-wider">
              Loja VIDROVEL · Vitrine Integrada ao Mercado Livre
            </p>
            <h1 className="font-display font-extrabold tracking-tight text-white text-balance text-3xl sm:text-4xl lg:text-5xl leading-tight">
              Loja de vidros, máquinas, lanternas e acessórios VIDROVEL
            </h1>
            <p className="text-base sm:text-lg text-zinc-300 max-w-2xl leading-relaxed">
              Pesquise peças por veículo, ano ou categoria, confira fotos e ficha técnica completa
              e finalize a compra com segurança diretamente no anúncio oficial da VIDROVEL no
              Mercado Livre.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-3.5">
              <a
                href={MERCADO_LIVRE_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-yellow-400 hover:bg-yellow-300 text-zinc-950 text-xs sm:text-sm font-extrabold tracking-wide transition-colors"
              >
                <Store className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>VER TODOS OS PRODUTOS NO MERCADO LIVRE</span>
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={() => onNavigate('/orcamento')}
                className="min-h-[44px] inline-flex items-center justify-center px-5 py-3 rounded-md bg-[#C8161D] hover:bg-[#a61016] text-white border border-yellow-400/40 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
              >
                Orçamento com Instalação em Mauá
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <figure className="rounded-xl overflow-hidden border border-zinc-800 bg-zinc-900">
              <div className="aspect-[4/3] w-full overflow-hidden">
                <ResilientImage
                  src={REAL_PHOTOS.estoqueVidros}
                  alt="Fotografia real do estoque de vidros automotivos na VIDROVEL Mauá"
                  loading="eager"
                />
              </div>
              <figcaption className="px-4 py-2.5 bg-zinc-950 text-xs text-zinc-300 flex items-center justify-between gap-2">
                <span>Estoque real VIDROVEL · Envio nacional e retirada em Mauá</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Filtros de Categorias + Busca Mobile-First */}
      <section className="bg-white border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-xl">
              <Search
                className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Pesquisar peça, marca, modelo, ano ou código..."
                aria-label="Pesquisar peça, marca, modelo, ano ou código"
                className="w-full min-h-[44px] pl-10 pr-10 py-2.5 text-sm bg-zinc-50 border border-zinc-300 rounded-md text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#C8161D] focus:border-[#C8161D]"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  aria-label="Limpar busca"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {availableBrands.length > 0 && (
                <select
                  value={selectedBrand}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                  aria-label="Filtrar por marca do veículo"
                  className="min-h-[44px] px-3.5 py-2 text-sm bg-zinc-50 border border-zinc-300 rounded-md text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#C8161D]"
                >
                  <option value="todas">Todas as montadoras</option>
                  {availableBrands.map((brand) => (
                    <option key={brand} value={brand}>
                      {brand}
                    </option>
                  ))}
                </select>
              )}

              <button
                type="button"
                onClick={() => onNavigate('/admin')}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-zinc-300 bg-white hover:bg-zinc-100 text-xs font-semibold text-zinc-700 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5 text-[#C8161D]" aria-hidden="true" />
                <span>Gerenciar Catálogo</span>
              </button>
            </div>
          </div>

          {/* Barra de Categorias Dinâmicas sem duplicação */}
          <div
            className="flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap"
            role="tablist"
            aria-label="Categorias de produtos VIDROVEL"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'todos'}
              onClick={() => setSelectedCategory('todos')}
              className={`min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === 'todos'
                  ? 'bg-[#C8161D] text-white'
                  : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 hover:text-zinc-950'
              }`}
            >
              Todas ({activeProducts.length})
            </button>

            {dynamicCategories.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              const count = categoryCounts[cat.id] || 0;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#C8161D] text-white'
                      : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 hover:text-zinc-950'
                  }`}
                >
                  {cat.label}
                  {count > 0 ? ` (${count})` : ''}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Grade de Produtos */}
      <section className="py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-zinc-200 bg-white overflow-hidden animate-pulse"
                >
                  <div className="aspect-[4/3] bg-zinc-200" />
                  <div className="p-6 space-y-3">
                    <div className="h-3 w-28 bg-zinc-200 rounded" />
                    <div className="h-5 w-3/4 bg-zinc-200 rounded" />
                    <div className="h-12 w-full bg-zinc-100 rounded" />
                    <div className="h-11 w-full bg-zinc-200 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="rounded-xl border border-zinc-200 bg-white p-10 text-center space-y-4">
              <Layers className="w-8 h-8 text-zinc-400 mx-auto" aria-hidden="true" />
              <div className="space-y-1.5 max-w-lg mx-auto">
                <h2 className="font-display text-lg font-bold text-zinc-950">
                  Nenhum produto cadastrado exibido para este filtro
                </h2>
                <p className="text-sm text-zinc-600 leading-relaxed">
                  Você pode limpar os filtros para ver todo o catálogo, consultar a loja oficial da
                  VIDROVEL no Mercado Livre ou informar o modelo do seu veículo no orçamento.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="min-h-[44px] px-4 py-2 rounded-md border border-zinc-300 bg-white hover:bg-zinc-100 text-sm font-semibold text-zinc-900 cursor-pointer"
                >
                  Mostrar todo o catálogo
                </button>
                <a
                  href={MERCADO_LIVRE_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-yellow-400 hover:bg-yellow-300 text-zinc-950 text-sm font-extrabold"
                >
                  <span>VER TODOS OS PRODUTOS NO MERCADO LIVRE</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('/orcamento')}
                  className="min-h-[44px] px-4 py-2 rounded-md bg-[#C8161D] hover:bg-[#a61016] text-sm font-bold text-white cursor-pointer"
                >
                  Consultar no orçamento
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuote={onNavigate}
                  onSelectProduct={setSelectedProduct}
                />
              ))}
            </div>
          )}

          {/* Faixa Oficial da Loja VIDROVEL no Mercado Livre */}
          <div className="rounded-xl border-2 border-[#C8161D] bg-[#0B0C0E] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-bold text-yellow-400 uppercase tracking-wider">
                Loja Oficial VIDROVEL · Mercado Livre
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                Compra direta e segura pelos anúncios oficiais da VIDROVEL
              </h2>
              <p className="text-sm text-zinc-300 leading-relaxed">
                Todas as compras são finalizadas diretamente dentro do Mercado Livre, com cálculo de
                frete e proteção ao comprador. Não encontrou sua peça específica listada? Solicite
                um orçamento direto com nossa equipe em Mauá.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <a
                href={MERCADO_LIVRE_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-yellow-400 hover:bg-yellow-300 text-zinc-950 text-xs sm:text-sm font-extrabold tracking-wide whitespace-nowrap shrink-0"
              >
                <span>VER TODOS OS PRODUTOS NO MERCADO LIVRE</span>
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => onNavigate('/orcamento')}
                className="min-h-[44px] inline-flex items-center justify-center px-5 py-3 rounded-md bg-[#C8161D] hover:bg-[#a61016] text-white text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
              >
                Consultar peça específica
              </button>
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
