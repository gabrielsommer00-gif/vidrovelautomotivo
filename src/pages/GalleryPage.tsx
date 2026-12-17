import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { AppRoute, GALLERY_ITEMS, GalleryItem } from '../data/vidrovelData';
import { ResilientImage } from '../components/ResilientImage';

interface GalleryPageProps {
  onNavigate: (route: AppRoute) => void;
}

type GalleryFilter = 'todos' | GalleryItem['category'];

const GALLERY_FILTERS: Array<{ id: GalleryFilter; label: string }> = [
  { id: 'todos', label: 'Todas as Fotos' },
  { id: 'fachada', label: 'Fachada' },
  { id: 'instalacoes', label: 'Instalações' },
  { id: 'estoque', label: 'Estoque' },
  { id: 'servicos', label: 'Oficina e Serviços' },
  { id: 'produtos', label: 'Produtos Específicos' },
];

export function GalleryPage({ onNavigate }: GalleryPageProps) {
  const [filter, setFilter] = useState<GalleryFilter>('todos');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const visibleItems =
    filter === 'todos' ? GALLERY_ITEMS : GALLERY_ITEMS.filter((i) => i.category === filter);

  const activeItem = selectedIndex !== null ? visibleItems[selectedIndex] ?? null : null;

  useEffect(() => {
    if (selectedIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedIndex(null);
      } else if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % visibleItems.length
        );
      } else if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + visibleItems.length) % visibleItems.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, visibleItems.length]);

  return (
    <div className="bg-zinc-50">
      {/* Cabeçalho */}
      <section className="bg-[#0B0C0E] text-white py-14 sm:py-20 border-b-4 border-[#C8161D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs font-bold text-yellow-400 uppercase tracking-wider">
            Acervo fotográfico VIDROVEL
          </p>
          <h1
            className="font-display font-extrabold tracking-tight text-white text-balance max-w-3xl"
            style={{ fontSize: 'clamp(2rem, 3.8vw, 3.25rem)' }}
          >
            Fachada, instalações, estoque e serviços na oficina
          </h1>
          <p className="text-base sm:text-lg text-zinc-300 max-w-2xl leading-relaxed">
            Confira registros reais do estabelecimento em Mauá/SP e imagens de vidros específicos.
            Clique em qualquer fotografia para ampliar em alta definição.
          </p>
        </div>
      </section>

      {/* Filtros */}
      <section className="bg-white border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div
            className="flex flex-wrap items-center gap-1.5 p-1 bg-zinc-100 rounded-lg"
            role="tablist"
            aria-label="Filtrar galeria de fotografias"
          >
            {GALLERY_FILTERS.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setFilter(tab.id);
                    setSelectedIndex(null);
                  }}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'bg-[#C8161D] text-white shadow-sm' : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('/orcamento')}
            className="px-4 py-2 rounded-md bg-yellow-400 hover:bg-yellow-300 text-zinc-950 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Solicitar orçamento agora
          </button>
        </div>
      </section>

      {/* Grade de Imagens */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleItems.map((item, idx) => (
              <article
                key={item.id}
                className="group rounded-xl border border-zinc-200 bg-white overflow-hidden flex flex-col hover:border-[#C8161D]/50 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className="relative aspect-[4/3] w-full overflow-hidden text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8161D]"
                  aria-label={`Ampliar imagem: ${item.title}`}
                >
                  <ResilientImage
                    src={item.image}
                    alt={item.alt}
                    isIllustrative={item.isIllustrative}
                    showIllustrativeLabel={item.isIllustrative}
                  />
                  <span className="absolute top-3 right-3 inline-flex items-center justify-center w-8 h-8 rounded-md bg-[#0B0C0E]/80 text-yellow-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-4 h-4" aria-hidden="true" />
                  </span>
                </button>

                <div className="p-5 space-y-1.5 flex-1">
                  <p className="text-xs font-bold text-[#C8161D]">{item.categoryLabel}</p>
                  <h2 className="font-display text-base font-bold text-zinc-950">{item.title}</h2>
                  <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">{item.caption}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {activeItem && selectedIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedIndex(null)}
        >
          <div
            className="relative w-full max-w-4xl bg-[#0B0C0E] border-2 border-[#C8161D] rounded-xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-800">
              <div className="min-w-0 pr-4">
                <p className="text-xs text-yellow-400 font-semibold">{activeItem.categoryLabel}</p>
                <h3 className="font-display text-sm sm:text-base font-bold text-white truncate">
                  {activeItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                aria-label="Fechar visualização ampliada"
                className="inline-flex items-center justify-center w-9 h-9 rounded-md text-zinc-300 hover:text-white hover:bg-zinc-800 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative bg-black aspect-[16/10] max-h-[70vh] flex items-center justify-center">
              <img
                src={activeItem.image}
                alt={activeItem.alt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />

              {visibleItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIndex(
                        (selectedIndex - 1 + visibleItems.length) % visibleItems.length
                      )
                    }
                    aria-label="Imagem anterior"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#0B0C0E]/85 hover:bg-[#C8161D] text-white border border-yellow-400/50 inline-flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedIndex((selectedIndex + 1) % visibleItems.length)}
                    aria-label="Próxima imagem"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#0B0C0E]/85 hover:bg-[#C8161D] text-white border border-yellow-400/50 inline-flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <div className="px-5 py-3.5 bg-[#0B0C0E] border-t border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-zinc-300">
              <p>{activeItem.caption}</p>
              <span className="font-mono-tech text-yellow-400 shrink-0">
                {selectedIndex + 1} / {visibleItems.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
