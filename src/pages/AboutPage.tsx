import { ArrowRight, Building2, CheckCircle2, FileText, MapPin, ShieldCheck } from 'lucide-react';
import { AppRoute, COMPANY_INFO, REAL_PHOTOS } from '../data/vidrovelData';
import { ResilientImage } from '../components/ResilientImage';

interface AboutPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="bg-zinc-50">
      {/* Cabeçalho da página */}
      <section className="bg-[#0B0C0E] text-white py-14 sm:py-20 border-b-4 border-[#C8161D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs font-bold text-yellow-400 uppercase tracking-wider">
            Institucional · Desde 31/07/1996
          </p>
          <h1
            className="font-display font-extrabold tracking-tight text-white text-balance max-w-3xl"
            style={{ fontSize: 'clamp(2rem, 3.8vw, 3.25rem)' }}
          >
            Tradição em vidros automotivos e atendimento presencial em Mauá
          </h1>
          <p className="text-base sm:text-lg text-zinc-300 max-w-2xl leading-relaxed">
            Conheça a fachada, o balcão de atendimento, a sala de espera, a estrutura da oficina e
            os dados cadastrais da {COMPANY_INFO.legalName}.
          </p>
        </div>
      </section>

      {/* História + Ficha Cadastral */}
      <section className="py-14 sm:py-20 border-b border-zinc-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 tracking-tight">
              Atuação contínua no mercado automotivo desde 1996
            </h2>

            <div className="space-y-4 text-zinc-600 leading-relaxed">
              <p>
                A <strong>VIDROVEL</strong> (<strong>{COMPANY_INFO.legalName}</strong>) iniciou
                suas atividades formalmente em{' '}
                <strong className="font-mono-tech text-zinc-900">{COMPANY_INFO.foundingDate}</strong>,
                no município de Mauá, São Paulo. Ao longo de décadas de atuação, consolidou-se no
                comércio e na instalação de vidros automotivos, máquinas de vidro, peças de
                reposição e acessórios para veículos nacionais e importados.
              </p>
              <p>
                Localizada na Avenida Capitão João, 1982 (Vila Vitória / Matriz), a loja dispõe de
                fácil acesso direto da avenida para a área coberta da oficina, permitindo que
                motoristas, frotas e parceiros realizem a substituição de para-brisas, laterais e
                vigias com agilidade.
              </p>
              <p>
                Para quem aguarda o serviço no local, a empresa conta com balcão de atendimento
                dedicado e sala de espera interna equipada com Wi-Fi e bebedouro, conforme
                registrado nas instalações reais do estabelecimento.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-5 rounded-xl border border-zinc-200 bg-zinc-50 space-y-1.5">
                <div className="flex items-center gap-2 text-[#C8161D] text-sm font-bold">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Segurança estrutural</span>
                </div>
                <p className="text-sm text-zinc-600">
                  A instalação correta do para-brisa preserva a vedação da cabine, o isolamento
                  acústico e a rigidez da carroceria.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-zinc-200 bg-zinc-50 space-y-1.5">
                <div className="flex items-center gap-2 text-[#C8161D] text-sm font-bold">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Atendimento direto</span>
                </div>
                <p className="text-sm text-zinc-600">
                  Diagnóstico transparente no balcão e na oficina para indicar reparo ou troca com
                  peça compatível.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-6">
            <figure className="rounded-xl overflow-hidden border border-zinc-200 bg-zinc-900 flex-1 flex flex-col">
              <div className="aspect-square sm:aspect-[4/3] w-full overflow-hidden flex-1">
                <ResilientImage
                  src={REAL_PHOTOS.fachadaPrincipal}
                  alt="Fotografia real da fachada da VIDROVEL na Avenida Capitão João, 1982"
                />
              </div>
              <figcaption className="px-4 py-2.5 bg-zinc-950 text-xs text-zinc-300">
                Fachada da loja · Av. Capitão João, 1982 — Mauá/SP
              </figcaption>
            </figure>

            {/* Ficha cadastral objetiva */}
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-6 space-y-4">
              <div className="flex items-center gap-2 text-zinc-950 font-display font-bold text-base">
                <FileText className="w-4 h-4 text-[#C8161D]" aria-hidden="true" />
                <span>Dados Cadastrais</span>
              </div>

              <dl className="space-y-2.5 text-sm">
                <div className="flex flex-col">
                  <dt className="text-xs text-zinc-500">Razão Social</dt>
                  <dd className="font-medium text-zinc-900">{COMPANY_INFO.legalName}</dd>
                </div>
                <div className="flex flex-col">
                  <dt className="text-xs text-zinc-500">CNPJ</dt>
                  <dd className="font-mono-tech font-medium text-zinc-900">{COMPANY_INFO.cnpj}</dd>
                </div>
                <div className="flex flex-col">
                  <dt className="text-xs text-zinc-500">Data de Fundação</dt>
                  <dd className="font-mono-tech font-medium text-zinc-900">
                    {COMPANY_INFO.foundingDate}
                  </dd>
                </div>
                <div className="flex flex-col">
                  <dt className="text-xs text-zinc-500">Atividade Principal (CNAE)</dt>
                  <dd className="text-zinc-700">{COMPANY_INFO.cnae}</dd>
                </div>
                <div className="flex flex-col">
                  <dt className="text-xs text-zinc-500">Endereço</dt>
                  <dd className="text-zinc-700">{COMPANY_INFO.address.fullFormatted}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Tour Visual pelas Instalações Reais */}
      <section className="py-14 sm:py-20 border-b border-zinc-200 bg-zinc-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-bold text-[#C8161D] uppercase tracking-wider">
              Instalações reais
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 tracking-tight">
              Conheça nossos ambientes internos e fachada
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <figure className="rounded-xl border border-zinc-200 bg-white overflow-hidden">
              <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-900">
                <ResilientImage
                  src={REAL_PHOTOS.balcaoAtendimento}
                  alt="Balcão de atendimento real da VIDROVEL com expositor de peças e acessórios"
                />
              </div>
              <figcaption className="p-5 space-y-1">
                <h3 className="font-display font-bold text-zinc-950">Balcão de Atendimento</h3>
                <p className="text-sm text-zinc-600">
                  Recepção comercial para consulta de peças, abertura de orçamentos e venda de
                  acessórios automotivos.
                </p>
              </figcaption>
            </figure>

            <figure className="rounded-xl border border-zinc-200 bg-white overflow-hidden">
              <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-900">
                <ResilientImage
                  src={REAL_PHOTOS.salaEspera}
                  alt="Sala de espera real da VIDROVEL com sinalização de Wi-Fi e bebedouro"
                />
              </div>
              <figcaption className="p-5 space-y-1">
                <h3 className="font-display font-bold text-zinc-950">Recepção e Sala de Espera</h3>
                <p className="text-sm text-zinc-600">
                  Espaço interno dedicado ao conforto dos clientes com Wi-Fi e bebedouro durante o
                  serviço no veículo.
                </p>
              </figcaption>
            </figure>

            <figure className="rounded-xl border border-zinc-200 bg-white overflow-hidden">
              <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-900">
                <ResilientImage
                  src={REAL_PHOTOS.oficinaBaiaTroller}
                  alt="Estrutura interna da oficina VIDROVEL com veículos estacionados nas baias"
                />
              </div>
              <figcaption className="p-5 space-y-1">
                <h3 className="font-display font-bold text-zinc-950">Estrutura da Oficina</h3>
                <p className="text-sm text-zinc-600">
                  Galpão amplo e coberto com baias demarcadas para instalação de vidros, máquinas e
                  películas.
                </p>
              </figcaption>
            </figure>

            <figure className="rounded-xl border border-zinc-200 bg-white overflow-hidden">
              <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-900">
                <ResilientImage
                  src={REAL_PHOTOS.fachadaRua}
                  alt="Vista da fachada da VIDROVEL pela Avenida Capitão João em Mauá"
                />
              </div>
              <figcaption className="p-5 space-y-1">
                <h3 className="font-display font-bold text-zinc-950">Acesso pela Av. Capitão João</h3>
                <p className="text-sm text-zinc-600">
                  Entrada ampla diretamente da avenida principal na Vila Vitória, facilitando o
                  acesso de carros e utilitários.
                </p>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Chamada Final */}
      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#C8161D]">
              <Building2 className="w-4 h-4" aria-hidden="true" />
              <span>Atendimento presencial e orçamentos digitais</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-zinc-950">
              Precisa falar com nossa equipe em Mauá?
            </h2>
            <p className="text-sm text-zinc-600">
              Solicite uma cotação informando os dados do veículo ou confira nosso mapa e telefones.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/orcamento')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-yellow-400 hover:bg-yellow-300 text-zinc-950 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Solicitar Orçamento
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/contato')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[#C8161D] hover:bg-[#a61016] text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MapPin className="w-4 h-4 text-yellow-300" aria-hidden="true" />
              Localização e Telefones
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
