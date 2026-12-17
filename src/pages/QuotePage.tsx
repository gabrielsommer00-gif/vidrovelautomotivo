import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  Trash2,
  Upload,
} from 'lucide-react';
import { COMPANY_INFO, buildEmailHref, buildWhatsAppUrl } from '../data/vidrovelData';

interface QuotePageProps {
  prefillService?: string;
}

interface QuoteFormState {
  name: string;
  phone: string;
  brand: string;
  model: string;
  year: string;
  serviceType: string;
  description: string;
}

const SERVICE_OPTIONS = [
  'Troca de Para-brisa / Vidro Automotivo',
  'Reparo de Trinca no Para-brisa',
  'Vidro Lateral / Porta / Vigia Traseiro',
  'Máquina de Vidro / Fechadura',
  'Instalação / Substituição de Retrovisor',
  'Polimento e Vitrificação de Faróis',
  'Aplicação de Película Automotiva',
  'Acessórios Elétricos / Alarme / Som',
  'Gravação de Chassi nos Vidros',
  'Outro serviço / Consulta de peça',
];

function formatBrazilPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function QuotePage({ prefillService }: QuotePageProps) {
  const [form, setForm] = useState<QuoteFormState>({
    name: '',
    phone: '',
    brand: '',
    model: '',
    year: '',
    serviceType: prefillService || SERVICE_OPTIONS[0],
    description: '',
  });

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof QuoteFormState | 'photo', string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedSummary, setSubmittedSummary] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (prefillService) {
      setForm((prev) => ({
        ...prev,
        serviceType: SERVICE_OPTIONS.includes(prefillService)
          ? prefillService
          : 'Outro serviço / Consulta de peça',
        description: SERVICE_OPTIONS.includes(prefillService)
          ? prev.description
          : `Interesse em: ${prefillService}${prev.description ? ` — ${prev.description}` : ''}`,
      }));
    }
  }, [prefillService]);

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
    };
  }, [photoPreviewUrl]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, photo: 'Selecione apenas arquivos de imagem (JPG, PNG, WEBP).' }));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, photo: 'A imagem deve ter no máximo 10 MB.' }));
      return;
    }

    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
    }

    setErrors((prev) => ({ ...prev, photo: undefined }));
    setPhotoFile(file);
    setPhotoPreviewUrl(URL.createObjectURL(file));
  };

  const clearPhoto = () => {
    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
    }
    setPhotoFile(null);
    setPhotoPreviewUrl(null);
  };

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof QuoteFormState | 'photo', string>> = {};

    if (form.name.trim().length < 2) {
      nextErrors.name = 'Informe seu nome completo.';
    }
    const phoneDigits = form.phone.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
      nextErrors.phone = 'Informe um telefone ou WhatsApp válido com DDD.';
    }
    if (form.brand.trim().length < 2) {
      nextErrors.brand = 'Informe a marca do veículo (ex.: Chevrolet, VW, Fiat).';
    }
    if (form.model.trim().length < 1) {
      nextErrors.model = 'Informe o modelo do veículo (ex.: Onix, Gol, Corolla).';
    }
    const yearNum = Number(form.year.trim());
    if (!/^\d{4}$/.test(form.year.trim()) || yearNum < 1950 || yearNum > 2027) {
      nextErrors.year = 'Informe um ano válido com 4 dígitos (ex.: 2020).';
    }
    if (form.description.trim().length < 8) {
      nextErrors.description = 'Descreva brevemente o vidro, peça ou problema encontrado.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const buildSummaryText = () => {
    const lines = [
      '*SOLICITAÇÃO DE ORÇAMENTO — VIDROVEL*',
      `Nome: ${form.name.trim()}`,
      `Telefone/WhatsApp: ${form.phone.trim()}`,
      `Veículo: ${form.brand.trim()} ${form.model.trim()} (${form.year.trim()})`,
      `Serviço desejado: ${form.serviceType}`,
      `Descrição: ${form.description.trim()}`,
    ];
    if (photoFile) {
      lines.push(`Fotografia anexada no formulário: ${photoFile.name} (enviarei a imagem na sequência desta conversa)`);
    }
    return lines.join('\n');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    window.setTimeout(() => {
      const summary = buildSummaryText();
      setSubmittedSummary(summary);
      setIsSubmitting(false);
    }, 350);
  };

  const handleCopy = async () => {
    if (!submittedSummary) return;
    try {
      await navigator.clipboard.writeText(submittedSummary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="bg-zinc-50">
      {/* Cabeçalho */}
      <section className="bg-[#0B0C0E] text-white py-14 sm:py-20 border-b-4 border-[#C8161D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs font-bold text-yellow-400 uppercase tracking-wider">
            Cotação online · Mauá/SP
          </p>
          <h1
            className="font-display font-extrabold tracking-tight text-white text-balance max-w-3xl"
            style={{ fontSize: 'clamp(2rem, 3.8vw, 3.25rem)' }}
          >
            Solicitar orçamento para o seu veículo
          </h1>
          <p className="text-base sm:text-lg text-zinc-300 max-w-2xl leading-relaxed">
            Preencha os dados do veículo para gerar uma solicitação estruturada e encaminhar pelo
            WhatsApp ou e-mail da VIDROVEL.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Formulário */}
          <div className="lg:col-span-8">
            <div className="rounded-xl border border-zinc-200 bg-white p-6 sm:p-8">
              {submittedSummary ? (
                <div className="space-y-6" role="status" aria-live="polite">
                  <div className="flex items-start gap-3 p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="space-y-1">
                      <h2 className="font-display text-base font-bold">
                        Solicitação preparada com sucesso
                      </h2>
                      <p className="text-sm text-emerald-900">
                        Escolha o canal abaixo para encaminhar os dados do veículo para a equipe da
                        VIDROVEL.
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-zinc-50 border border-zinc-200 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-zinc-700">Resumo gerado</span>
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C8161D] hover:text-[#9F1117] cursor-pointer"
                      >
                        {copied ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            Copiado
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            Copiar texto
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="text-xs sm:text-sm text-zinc-700 whitespace-pre-wrap font-sans leading-relaxed">
                      {submittedSummary}
                    </pre>
                  </div>

                  {photoFile && (
                    <p className="text-xs text-zinc-700 bg-amber-50 border border-amber-200 rounded-md p-3">
                      <strong>Sobre a foto selecionada ({photoFile.name}):</strong> Ao abrir o
                      WhatsApp ou seu cliente de e-mail, anexe a imagem salva no dispositivo
                      diretamente na mensagem para agilizar a avaliação.
                    </p>
                  )}

                  <div className="flex flex-wrap gap-3">
                    <a
                      href={buildWhatsAppUrl(submittedSummary)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-[#C8161D] hover:bg-[#a61016] text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0"
                    >
                      <MessageCircle className="w-4 h-4 text-yellow-300" aria-hidden="true" />
                      Enviar pelo WhatsApp
                    </a>

                    <a
                      href={buildEmailHref(
                        `Orçamento VIDROVEL — ${form.brand} ${form.model} (${form.year})`,
                        submittedSummary
                      )}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-yellow-400 hover:bg-yellow-300 text-zinc-950 text-sm font-bold transition-colors whitespace-nowrap shrink-0"
                    >
                      <Mail className="w-4 h-4" aria-hidden="true" />
                      Enviar por E-mail
                    </a>

                    <button
                      type="button"
                      onClick={() => setSubmittedSummary(null)}
                      className="inline-flex items-center justify-center px-4 py-3 rounded-md border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-800 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Editar dados
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label htmlFor="quote-name" className="block text-sm font-semibold text-zinc-900">
                        Nome completo <span className="text-[#C8161D]">*</span>
                      </label>
                      <input
                        id="quote-name"
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => {
                          setForm((p) => ({ ...p, name: e.target.value }));
                          if (errors.name) setErrors((er) => ({ ...er, name: undefined }));
                        }}
                        placeholder="Ex.: Carlos Eduardo Silva"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-md border bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#C8161D] ${
                          errors.name ? 'border-red-600' : 'border-zinc-300'
                        }`}
                      />
                      {errors.name && (
                        <p className="inline-flex items-center gap-1 text-xs text-red-600">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="quote-phone" className="block text-sm font-semibold text-zinc-900">
                        Telefone / WhatsApp <span className="text-[#C8161D]">*</span>
                      </label>
                      <input
                        id="quote-phone"
                        type="tel"
                        required
                        value={form.phone}
                        onChange={(e) => {
                          setForm((p) => ({ ...p, phone: formatBrazilPhone(e.target.value) }));
                          if (errors.phone) setErrors((er) => ({ ...er, phone: undefined }));
                        }}
                        placeholder="(11) 99999-9999"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-md border bg-white text-zinc-900 placeholder:text-zinc-400 font-mono-tech focus:outline-none focus:ring-2 focus:ring-[#C8161D] ${
                          errors.phone ? 'border-red-600' : 'border-zinc-300'
                        }`}
                      />
                      {errors.phone && (
                        <p className="inline-flex items-center gap-1 text-xs text-red-600">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div className="space-y-1.5">
                      <label htmlFor="quote-brand" className="block text-sm font-semibold text-zinc-900">
                        Marca do veículo <span className="text-[#C8161D]">*</span>
                      </label>
                      <input
                        id="quote-brand"
                        type="text"
                        required
                        value={form.brand}
                        onChange={(e) => {
                          setForm((p) => ({ ...p, brand: e.target.value }));
                          if (errors.brand) setErrors((er) => ({ ...er, brand: undefined }));
                        }}
                        placeholder="Ex.: Volkswagen"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-md border bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#C8161D] ${
                          errors.brand ? 'border-red-600' : 'border-zinc-300'
                        }`}
                      />
                      {errors.brand && (
                        <p className="inline-flex items-center gap-1 text-xs text-red-600">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          {errors.brand}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="quote-model" className="block text-sm font-semibold text-zinc-900">
                        Modelo <span className="text-[#C8161D]">*</span>
                      </label>
                      <input
                        id="quote-model"
                        type="text"
                        required
                        value={form.model}
                        onChange={(e) => {
                          setForm((p) => ({ ...p, model: e.target.value }));
                          if (errors.model) setErrors((er) => ({ ...er, model: undefined }));
                        }}
                        placeholder="Ex.: Polo Highline"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-md border bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#C8161D] ${
                          errors.model ? 'border-red-600' : 'border-zinc-300'
                        }`}
                      />
                      {errors.model && (
                        <p className="inline-flex items-center gap-1 text-xs text-red-600">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          {errors.model}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="quote-year" className="block text-sm font-semibold text-zinc-900">
                        Ano <span className="text-[#C8161D]">*</span>
                      </label>
                      <input
                        id="quote-year"
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        required
                        value={form.year}
                        onChange={(e) => {
                          const onlyDigits = e.target.value.replace(/\D/g, '').slice(0, 4);
                          setForm((p) => ({ ...p, year: onlyDigits }));
                          if (errors.year) setErrors((er) => ({ ...er, year: undefined }));
                        }}
                        placeholder="Ex.: 2021"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-md border bg-white text-zinc-900 placeholder:text-zinc-400 font-mono-tech focus:outline-none focus:ring-2 focus:ring-[#C8161D] ${
                          errors.year ? 'border-red-600' : 'border-zinc-300'
                        }`}
                      />
                      {errors.year && (
                        <p className="inline-flex items-center gap-1 text-xs text-red-600">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          {errors.year}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="quote-service" className="block text-sm font-semibold text-zinc-900">
                      Tipo de serviço desejado <span className="text-[#C8161D]">*</span>
                    </label>
                    <select
                      id="quote-service"
                      value={form.serviceType}
                      onChange={(e) => setForm((p) => ({ ...p, serviceType: e.target.value }))}
                      className="w-full px-3.5 py-2.5 text-sm rounded-md border border-zinc-300 bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#C8161D]"
                    >
                      {SERVICE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="quote-description" className="block text-sm font-semibold text-zinc-900">
                      Descrição do problema ou detalhe da peça <span className="text-[#C8161D]">*</span>
                    </label>
                    <textarea
                      id="quote-description"
                      rows={4}
                      required
                      value={form.description}
                      onChange={(e) => {
                        setForm((p) => ({ ...p, description: e.target.value }));
                        if (errors.description) setErrors((er) => ({ ...er, description: undefined }));
                      }}
                      placeholder="Ex.: Trinca no para-brisa com sensor de chuva; ou vidro da porta dianteira esquerda não sobe."
                      className={`w-full px-3.5 py-2.5 text-sm rounded-md border bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#C8161D] ${
                        errors.description ? 'border-red-600' : 'border-zinc-300'
                      }`}
                    />
                    {errors.description && (
                      <p className="inline-flex items-center gap-1 text-xs text-red-600">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        {errors.description}
                      </p>
                    )}
                  </div>

                  {/* Upload opcional de foto */}
                  <div className="space-y-2">
                    <label htmlFor="quote-photo" className="block text-sm font-semibold text-zinc-900">
                      Anexar fotografia (opcional)
                    </label>
                    {!photoPreviewUrl ? (
                      <label
                        htmlFor="quote-photo"
                        className="flex items-center justify-center gap-3 px-4 py-5 border border-dashed border-zinc-300 rounded-lg bg-zinc-50 hover:bg-zinc-100 transition-colors cursor-pointer text-sm text-zinc-600"
                      >
                        <Upload className="w-4 h-4 text-[#C8161D] shrink-0" aria-hidden="true" />
                        <span>Selecionar foto do vidro, trinca ou peça (JPG, PNG ou WEBP)</span>
                        <input
                          id="quote-photo"
                          type="file"
                          accept="image/*"
                          onChange={handlePhotoChange}
                          className="sr-only"
                        />
                      </label>
                    ) : (
                      <div className="flex items-center justify-between gap-4 p-3 rounded-lg border border-zinc-200 bg-zinc-50">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={photoPreviewUrl}
                            alt="Pré-visualização da foto anexada"
                            className="w-16 h-12 object-cover rounded border border-zinc-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-zinc-900 truncate">
                              {photoFile?.name}
                            </p>
                            <p className="text-[11px] text-zinc-500 font-mono-tech">
                              {photoFile ? `${(photoFile.size / 1024).toFixed(0)} KB` : ''}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={clearPhoto}
                          aria-label="Remover foto anexada"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Remover
                        </button>
                      </div>
                    )}
                    {errors.photo && (
                      <p className="inline-flex items-center gap-1 text-xs text-red-600">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        {errors.photo}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-[#C8161D] hover:bg-[#a61016] disabled:opacity-70 text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          Preparando solicitação...
                        </>
                      ) : (
                        'Gerar Solicitação de Orçamento'
                      )}
                    </button>
                    <p className="text-xs text-zinc-500">
                      Resumo preparado localmente para envio pelo seu canal preferido.
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Barra lateral */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="rounded-xl border border-zinc-200 bg-white p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-zinc-950">
                Dicas para agilizar sua cotação
              </h2>
              <ul className="space-y-3 text-sm text-zinc-600">
                <li>
                  <strong className="text-zinc-900">Para-brisas:</strong> informe se o carro possui
                  sensor de chuva, câmera no vidro ou faixa degradê.
                </li>
                <li>
                  <strong className="text-zinc-900">Portas e vigias:</strong> especifique o lado
                  (motorista ou passageiro) e se é dianteiro ou traseiro.
                </li>
                <li>
                  <strong className="text-zinc-900">Trincas:</strong> uma foto nítida ajuda a
                  equipe a avaliar previamente a viabilidade de reparo.
                </li>
              </ul>
            </div>

            <div className="rounded-xl border-2 border-[#C8161D] bg-[#0B0C0E] text-white p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-yellow-400">
                Atendimento telefônico direto
              </h2>
              <p className="text-xs text-zinc-400">
                Fale diretamente com a unidade em Mauá:
              </p>
              <div className="space-y-2.5 font-mono-tech text-sm">
                <a
                  href={COMPANY_INFO.contacts.phonePrimaryHref}
                  className="flex items-center gap-2.5 text-zinc-200 hover:text-yellow-400 transition-colors"
                >
                  <Phone className="w-4 h-4 text-yellow-400 shrink-0" aria-hidden="true" />
                  <span>{COMPANY_INFO.contacts.phonePrimary}</span>
                </a>
                <a
                  href={COMPANY_INFO.contacts.phoneSecondaryHref}
                  className="flex items-center gap-2.5 text-zinc-200 hover:text-yellow-400 transition-colors"
                >
                  <Phone className="w-4 h-4 text-yellow-400 shrink-0" aria-hidden="true" />
                  <span>{COMPANY_INFO.contacts.phoneSecondary}</span>
                </a>
                <a
                  href={buildWhatsAppUrl('Olá, VIDROVEL! Gostaria de verificar um orçamento.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-yellow-400 hover:text-yellow-300 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{COMPANY_INFO.contacts.whatsappDisplay}</span>
                </a>
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                {COMPANY_INFO.contacts.whatsappNote}.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
