import { useState } from 'react';
import { ArrowRight, Check, Info } from 'lucide-react';
import { AppRoute, SERVICES_LIST, ServiceItem } from '../data/vidrovelData';
import { ResilientImage } from '../components/ResilientImage';

interface ServicesPageProps {
  onNavigate: (route: AppRoute, prefillService?: string) => void;
}

type CategoryFilter = 'todos' | ServiceItem['category'];

const FILTER_OPTIONS: Array<{ id: CategoryFilter; label: string }> = [
  { id: 'todos', label: 'Todos os Serviços' },
  { id: 'para-brisa', label: 'Para-brisa' },
  { id: 'maquinas-vidro', label: 'Máquinas de Vidro' },
  { id: 'retrovisores', label: 'Retrovisores' },
  { id: 'servicos-especializados', label: 'Serviços Especializados' },
  { id: 'acessorios-automotivos', label: 'Acessórios Automotivos' },
];

export function ServicesPage({ onNavigate }: ServicesPageProps) {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('todos');
  const [selectedGalleryPhoto, setSelectedGalleryPhoto] = useState<Record<string, number>>({});

  const filteredServices =
    activeCategory === 'todos'
      ? SERVICES_LIST
      : SERVICES_LIST.filter((s) => s.category === activeCategory);

  return (
    <div className="bg-zinc-50">
      {/* Cabeçalho */}
      <section className="bg-[#0B0C0E] text-white py-14 sm:py-20 border-b-4 border-[#C8161D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs font-bold text-yellow-400 uppercase tracking-wider">
            Oficina VIDROVEL · Mauá/SP
          </p>
          <h1
            className="font-display font-extrabold tracking-tight text-white text-balance max-w-3xl"
            style={{ fontSize: 'clamp(2rem, 3.8vw, 3.25rem)' }}
          >
            Serviços em vidros automotivos, retrovisores, máquinas de vidro e faróis
          </h1>
          <p className="text-base sm:text-lg text-zinc-300 max-w-2xl leading-relaxed">
            Confira registros reais dos serviços executados na oficina da VIDROVEL. Prazos e
            disponibilidade para o seu modelo são confirmados no orçamento.
          </p>
        </div>
      </section>

      {/* Barra de filtros */}
      <section className="bg-white border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div
            className="flex flex-wrap items-center gap-1.5 p-1 bg-zinc-100 rounded-lg"
            role="tablist"
            aria-label="Filtrar serviços por categoria"
          >
            {FILTER_OPTIONS.map((opt) => {
              const isSelected = activeCategory === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCategory(opt.id)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#C8161D] text-white shadow-sm'
                      : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <p className="text-xs text-zinc-500 font-mono-tech">
            {filteredServices.length} {filteredServices.length === 1 ? 'serviço' : 'serviços'}
          </p>
        </div>
      </section>

      {/* Lista de Serviços */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {filteredServices.map((service) => {
            const gallery = service.gallery && service.gallery.length > 0 ? service.gallery : null;
            const activePhotoIdx = selectedGalleryPhoto[service.id] ?? 0;
            const activePhoto = gallery ? gallery[activePhotoIdx] || gallery[0] : null;
            const displaySrc = activePhoto ? activePhoto.src : service.image;
            const displayAlt = activePhoto ? activePhoto.alt : service.imageAlt;

            return (
              <article
                key={service.id}
                className="rounded-xl border border-zinc-200 bg-white overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
              >
                <div className="lg:col-span-5 bg-zinc-900 flex flex-col">
                  <div className="aspect-[4/3] lg:flex-1 lg:min-h-[320px] lg:max-h-[420px] w-full overflow-hidden">
                    <ResilientImage
                      src={displaySrc}
                      alt={displayAlt}
                      isIllustrative={service.isIllustrative}
                      showIllustrativeLabel={service.isIllustrative}
                      fallbackTitle={service.title}
                    />
                  </div>

                  {gallery && gallery.length > 1 && (
                    <div className="p-2.5 bg-zinc-950 border-t border-zinc-800 space-y-2">
                      {activePhoto && (
                        <p className="text-[11px] text-zinc-300 px-1 truncate">
                          {activePhoto.caption}
                        </p>
                      )}
                      <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
                        {gallery.map((photo, idx) => {
                          const isCurrent = idx === activePhotoIdx;
                          return (
                            <button
                              key={photo.src}
                              type="button"
                              onClick={() =>
                                setSelectedGalleryPhoto((prev) => ({ ...prev, [service.id]: idx }))
                              }
                              aria-label={`Ver registro ${idx + 1} de ${service.title}: ${photo.caption}`}
                              className={`relative w-16 h-12 rounded overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                                isCurrent
                                  ? 'border-yellow-400 opacity-100'
                                  : 'border-zinc-700 opacity-70 hover:opacity-100'
                              }`}
                            >
                              <ResilientImage src={photo.src} alt={photo.alt} />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-xs text-zinc-500">
                      <span className="font-mono-tech font-bold text-[#C8161D]">
                        {service.index}.
                      </span>
                      <span>{service.categoryLabel}</span>
                    </div>

                    <h2 className="font-display text-xl sm:text-2xl font-bold text-zinc-950">
                      {service.title}
                    </h2>

                    <p className="text-zinc-600 leading-relaxed text-sm sm:text-base">
                      {service.summary}
                    </p>

                    <div className="p-4 rounded-lg bg-zinc-50 border border-zinc-200 space-y-1">
                      <p className="text-xs font-bold text-zinc-900">Benefício para você</p>
                      <p className="text-sm text-zinc-600">{service.benefit}</p>
                    </div>

                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {service.technicalScope.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-xs sm:text-sm text-zinc-700">
                          <Check className="w-4 h-4 text-[#C8161D] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    {service.confirmationNote && (
                      <p className="inline-flex items-center gap-1.5 text-xs text-zinc-500">
                        <Info className="w-3.5 h-3.5 text-zinc-400 shrink-0" aria-hidden="true" />
                        <span>{service.confirmationNote}</span>
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-zinc-200 flex flex-wrap items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => onNavigate('/orcamento', service.quoteServiceValue)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#C8161D] hover:bg-[#a61016] text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Solicitar Orçamento
                      <ArrowRight className="w-4 h-4 text-yellow-300" aria-hidden="true" />
                    </button>
                    <span className="text-xs text-zinc-500">
                      Avaliação por marca, modelo e ano do veículo
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
