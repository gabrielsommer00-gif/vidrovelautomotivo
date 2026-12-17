import { Clock, ExternalLink, Info, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { AppRoute, COMPANY_INFO, buildWhatsAppUrl } from '../data/vidrovelData';

interface ContactPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function ContactPage({ onNavigate }: ContactPageProps) {
  const whatsappUrl = buildWhatsAppUrl(
    'Olá, equipe VIDROVEL! Gostaria de confirmar atendimento e localização em Mauá.'
  );

  return (
    <div className="bg-zinc-50">
      {/* Cabeçalho */}
      <section className="bg-[#0B0C0E] text-white py-14 sm:py-20 border-b-4 border-[#C8161D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs font-bold text-yellow-400 uppercase tracking-wider">
            Canais de atendimento
          </p>
          <h1
            className="font-display font-extrabold tracking-tight text-white text-balance max-w-3xl"
            style={{ fontSize: 'clamp(2rem, 3.8vw, 3.25rem)' }}
          >
            Contato e localização em Mauá
          </h1>
          <p className="text-base sm:text-lg text-zinc-300 max-w-2xl leading-relaxed">
            Fale com a VIDROVEL pelos telefones divulgados na fachada, e-mail ou WhatsApp e trace
            sua rota até a Avenida Capitão João, 1982.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Cartões de Contato */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-xl border border-zinc-200 bg-white p-6 space-y-5">
              <h2 className="font-display text-lg font-bold text-zinc-950">Telefones e Mensagens</h2>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#C8161D] shrink-0 mt-1" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="text-xs text-zinc-500">Telefones confirmados na fachada</p>
                    <div className="flex flex-col gap-1 font-mono-tech font-bold text-zinc-950">
                      <a
                        href={COMPANY_INFO.contacts.phonePrimaryHref}
                        className="hover:text-[#C8161D] transition-colors w-fit"
                      >
                        {COMPANY_INFO.contacts.phonePrimary}
                      </a>
                      <a
                        href={COMPANY_INFO.contacts.phoneSecondaryHref}
                        className="hover:text-[#C8161D] transition-colors w-fit"
                      >
                        {COMPANY_INFO.contacts.phoneSecondary}
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-3 border-t border-zinc-100">
                  <MessageCircle className="w-4 h-4 text-[#C8161D] shrink-0 mt-1" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="text-xs text-zinc-500">WhatsApp</p>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono-tech font-bold text-[#C8161D] hover:text-[#9F1117]"
                    >
                      <span>{COMPANY_INFO.contacts.whatsappDisplay}</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                    <p className="text-xs text-zinc-500">{COMPANY_INFO.contacts.whatsappNote}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-3 border-t border-zinc-100">
                  <Mail className="w-4 h-4 text-[#C8161D] shrink-0 mt-1" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="text-xs text-zinc-500">E-mail</p>
                    <a
                      href={`mailto:${COMPANY_INFO.contacts.email}`}
                      className="font-medium text-zinc-950 hover:text-[#C8161D] break-all"
                    >
                      {COMPANY_INFO.contacts.email}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-zinc-200 bg-white p-6 space-y-5">
              <h2 className="font-display text-lg font-bold text-zinc-950">Endereço e Horários</h2>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#C8161D] shrink-0 mt-1" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="font-bold text-zinc-950">{COMPANY_INFO.address.street}</p>
                    <p className="text-zinc-600">
                      {COMPANY_INFO.address.neighborhood} · {COMPANY_INFO.address.city}/
                      {COMPANY_INFO.address.state}
                    </p>
                    <p className="text-xs font-mono-tech text-zinc-500">
                      CEP {COMPANY_INFO.address.cep}
                    </p>
                    <p className="inline-flex items-start gap-1.5 text-xs text-zinc-700 bg-zinc-100 border border-zinc-200 rounded p-2 mt-1">
                      <Info className="w-3.5 h-3.5 text-[#C8161D] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{COMPANY_INFO.address.numberNote}.</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-3 border-t border-zinc-100">
                  <Clock className="w-4 h-4 text-[#C8161D] shrink-0 mt-1" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="font-medium text-zinc-950">{COMPANY_INFO.hours.weekdays}</p>
                    <p className="text-zinc-600">{COMPANY_INFO.hours.weekend}</p>
                    <p className="text-xs text-zinc-500">{COMPANY_INFO.hours.note}</p>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href={COMPANY_INFO.maps.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#C8161D] hover:bg-[#a61016] text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0"
                >
                  <MapPin className="w-4 h-4 text-yellow-300" aria-hidden="true" />
                  Traçar Rota no Mapa
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('/orcamento')}
                  className="inline-flex items-center justify-center px-4 py-2.5 rounded-md bg-yellow-400 hover:bg-yellow-300 text-zinc-950 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Formulário de Orçamento
                </button>
              </div>
            </div>
          </div>

          {/* Mapa Incorporado */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="rounded-xl border border-zinc-200 bg-white overflow-hidden flex-1 flex flex-col min-h-[420px]">
              <div className="px-5 py-3.5 border-b border-zinc-200 flex items-center justify-between gap-4">
                <span className="text-sm font-display font-bold text-zinc-950">
                  Mapa — Avenida Capitão João, 1982 (Mauá/SP)
                </span>
                <a
                  href={COMPANY_INFO.maps.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#C8161D] hover:text-[#9F1117] whitespace-nowrap shrink-0"
                >
                  Abrir no Google Maps
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
              <iframe
                title="Localização da VIDROVEL em Mauá, SP"
                src={COMPANY_INFO.maps.embedUrl}
                className="w-full flex-1 min-h-[380px] border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
