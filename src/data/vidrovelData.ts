export type AppRoute =
  | '/'
  | '/sobre'
  | '/servicos'
  | '/produtos'
  | '/galeria'
  | '/orcamento'
  | '/contato'
  | '/admin';

export interface RouteMeta {
  title: string;
  description: string;
}

export const ROUTE_META: Record<AppRoute, RouteMeta> = {
  '/': {
    title: 'VIDROVEL | Vidros Automotivos, Para-brisas e Acessórios em Mauá',
    description:
      'Vidrovel em Mauá/SP desde 1996. Instalação e venda de para-brisas, vidros laterais e vigias, reparo de trincas, máquinas de vidro, películas e acessórios.',
  },
  '/sobre': {
    title: 'Sobre a VIDROVEL | Tradição em Vidros Automotivos desde 1996 em Mauá',
    description:
      'Conheça a fachada, o balcão de atendimento, a sala de espera e a oficina da Vidrovel Peças e Serviços Ltda em Mauá/SP desde 31/07/1996.',
  },
  '/servicos': {
    title: 'Serviços | Troca de Para-brisas, Reparo e Máquinas de Vidro — VIDROVEL',
    description:
      'Serviços automotivos na oficina da VIDROVEL em Mauá: instalação e conserto de vidros, máquinas e travas elétricas, películas e recuperação de trincas.',
  },
  '/produtos': {
    title: 'Produtos e Vidros Automotivos em Mauá | VIDROVEL',
    description:
      'Venda de vidros automotivos em Mauá: para-brisas, vidros laterais, vigias traseiros, tetos solares específicos, máquinas de vidro, borrachas e acessórios.',
  },
  '/galeria': {
    title: 'Galeria Real | Fachada, Oficina, Estoque e Produtos — VIDROVEL Mauá',
    description:
      'Confira fotografias reais da fachada, recepção, balcão de atendimento, estoque de vidros e baia de serviços da VIDROVEL em Mauá/SP.',
  },
  '/orcamento': {
    title: 'Solicitar Orçamento | VIDROVEL Mauá — WhatsApp e E-mail',
    description:
      'Solicite orçamento para vidros automotivos, para-brisas, máquinas de vidro ou acessórios em Mauá informando marca, modelo e ano do veículo.',
  },
  '/contato': {
    title: 'Contato e Localização em Mauá | VIDROVEL Auto Vidros',
    description:
      'Telefones (11) 4555-6085 / 4546-1259, WhatsApp, e-mail, mapa incorporado e rota para a VIDROVEL na Av. Capitão João, 1982, Vila Vitória, Mauá/SP.',
  },
  '/admin': {
    title: 'Painel de Produtos Mercado Livre | VIDROVEL',
    description:
      'Área administrativa da VIDROVEL para cadastrar, editar e gerenciar produtos integrados aos anúncios oficiais no Mercado Livre.',
  },
};

export const COMPANY_INFO = {
  brandName: 'VIDROVEL',
  tradeSubtitle: 'Vidros Automotivos · Peças e Serviços',
  legalName: 'Vidrovel Peças e Serviços Ltda',
  cnpj: '01.356.656/0001-04',
  cnae: '45.30-7/03 — Comércio a varejo de peças e acessórios novos para veículos automotores',
  foundingDate: '31/07/1996',
  foundingYear: 1996,
  address: {
    street: 'Avenida Capitão João, 1982',
    numberNote:
      'Numeração 1982 visível na fachada do estabelecimento (alguns cadastros externos mencionam 1962)',
    neighborhood: 'Vila Vitória (Matriz)',
    city: 'Mauá',
    state: 'SP',
    cep: '09360-120',
    fullFormatted: 'Avenida Capitão João, 1982 — Vila Vitória, Mauá/SP · CEP 09360-120',
  },
  contacts: {
    phonePrimary: '(11) 4555-6085',
    phonePrimaryHref: 'tel:+551145556085',
    phoneSecondary: '(11) 4546-1259',
    phoneSecondaryHref: 'tel:+551145461259',
    whatsappDisplay: '(11) 94797-3703',
    whatsappDigits: '5511947973703',
    whatsappNote: 'Identificado em vidrovel.com.br (sujeito a confirmação)',
    email: 'autovidrosvidrovel@gmail.com',
    previousDomain: 'www.vidrovel.com.br',
  },
  hours: {
    weekdays: 'Segunda a Sexta-feira: 09:00 às 18:00',
    weekend: 'Sábados e Domingos: Fechado',
    note: 'Horário habitual consultado em diretório público — confirme por telefone antes do deslocamento.',
  },
  maps: {
    embedUrl:
      'https://maps.google.com/maps?q=Avenida+Capitao+Joao,+1982,+Maua+-+SP&t=&z=16&ie=UTF8&iwloc=&output=embed',
    directionsUrl:
      'https://www.google.com/maps/dir/?api=1&destination=Avenida+Capitao+Joao+1982+Maua+SP',
  },
};

/**
 * Fotografias reais da VIDROVEL armazenadas localmente em /public/assets/vidrovel/
 * (com recortes limpos das imagens originais enviadas) + imagens ilustrativas auxiliares.
 */
export const REAL_PHOTOS = {
  fachadaPrincipal: '/assets/vidrovel/fachada-principal.jpg',
  fachadaRua: '/assets/vidrovel/fachada-rua.jpg',
  estoqueVidros: '/assets/vidrovel/estoque-vidros.jpg',
  estoqueParabrisas: '/assets/vidrovel/estoque-parabrisas.jpg',
  estoqueVidrosLaterais: '/assets/vidrovel/estoque-vidros-laterais.jpg',
  estoqueMaquinasPecas: '/assets/vidrovel/estoque-maquinas-pecas.jpg',
  estoqueGuarnicoesQuadros: '/assets/vidrovel/estoque-guarnicoes-quadros.jpg',
  balcaoAtendimento: '/assets/vidrovel/balcao-atendimento.jpg',
  salaEspera: '/assets/vidrovel/sala-espera.jpg',
  oficinaBaiaTroller: '/assets/vidrovel/oficina-baia-troller.jpg',
  oficinaPortaMecanismo: '/assets/vidrovel/oficina-porta-mecanismo.jpg',
  oficinaAtendimentoDuster: '/assets/vidrovel/oficina-atendimento-duster.jpg',
  oficinaEquipeAtendimento: '/assets/vidrovel/oficina-equipe-atendimento.jpg',
  servicoInstalacaoParabrisa: '/assets/vidrovel/servico-instalacao-parabrisa.jpg',
  servicoParabrisaVentosas: '/assets/vidrovel/servicos/instalacao-parabrisa-ventosas.jpg',
  servicoRetrovisorPorta1: '/assets/vidrovel/servicos/instalacao-retrovisor-porta-1.jpg',
  servicoRetrovisorPorta2: '/assets/vidrovel/servicos/substituicao-retrovisor-porta-2.jpg',
  servicoPolimentoFarol1: '/assets/vidrovel/servicos/polimento-farol-execucao-1.jpg',
  servicoPolimentoFarol2: '/assets/vidrovel/servicos/polimento-farol-execucao-2.jpg',
  servicoFarolAntesDepois: '/assets/vidrovel/servicos/restauracao-farol-antes-depois.jpg',
  servicoFarolVitrificado: '/assets/vidrovel/servicos/vitrificacao-farol-antes-depois.jpg',
  produtoTetoHyundai: '/assets/vidrovel/produto-teto-hyundai.jpg',
  produtoTetoKia: '/assets/vidrovel/produto-teto-kia.jpg',
};

export const ILLUSTRATIVE_IMAGES = {
  crackRepair: '/src/assets/images/service_crack_repair_1797124653971.jpg',
  windowRegulator: '/src/assets/images/service_window_regulator_1797124653578.jpg',
  solarFilm: '/src/assets/images/service_solar_film_1797124654377.jpg',
};

export interface ServiceGalleryPhoto {
  src: string;
  alt: string;
  caption: string;
}

export interface ServiceItem {
  id: string;
  index: string;
  category:
    | 'para-brisa'
    | 'maquinas-vidro'
    | 'retrovisores'
    | 'acessorios-automotivos'
    | 'servicos-especializados';
  categoryLabel: string;
  title: string;
  summary: string;
  benefit: string;
  technicalScope: string[];
  image: string;
  imageAlt: string;
  imagePosition?: 'center' | 'top';
  isIllustrative: boolean;
  quoteServiceValue: string;
  confirmationNote?: string;
  gallery?: ServiceGalleryPhoto[];
}

export const SERVICES_LIST: ServiceItem[] = [
  {
    id: 'instalacao-vidros',
    index: '01',
    category: 'para-brisa',
    categoryLabel: 'Para-brisa',
    title: 'Instalação e Substituição de Para-brisas e Vidros',
    summary:
      'Manuseio e assentamento técnico de para-brisas laminados com ventosas profissionais, proteção interna do veículo e conferência de vedação, além da troca de vidros laterais e vigias traseiros.',
    benefit:
      'Assentamento preciso sem infiltrações ou ruídos, preservando a integridade estrutural e a visibilidade original do veículo.',
    technicalScope: [
      'Para-brisas laminados (nacionais e importados)',
      'Assentamento com dupla ventosa e proteção de acabamento',
      'Vidros temperados de portas, laterais e vigia traseiro',
      'Guarnições, canaletas e borrachas compatíveis',
    ],
    image: REAL_PHOTOS.servicoParabrisaVentosas,
    imageAlt:
      'Instalação técnica de para-brisa em oficina utilizando dupla ventosa profissional e proteção interna no veículo',
    isIllustrative: false,
    quoteServiceValue: 'Troca de Para-brisa / Vidro Automotivo',
    gallery: [
      {
        src: REAL_PHOTOS.servicoParabrisaVentosas,
        alt: 'Posicionamento de para-brisa laminado com ventosas profissionais em veículo dentro da oficina',
        caption: 'Posicionamento do para-brisa com ventosas e proteção da cabine',
      },
      {
        src: REAL_PHOTOS.servicoInstalacaoParabrisa,
        alt: 'Veículo preparado na oficina VIDROVEL com para-brisa apoiado em cavalete com ventosas',
        caption: 'Preparação completa do veículo para troca do para-brisa na oficina',
      },
    ],
  },
  {
    id: 'maquinas-vidro',
    index: '02',
    category: 'maquinas-vidro',
    categoryLabel: 'Máquinas de Vidro',
    title: 'Conserto de Máquinas de Vidro e Travas Elétricas',
    summary:
      'Diagnóstico, lubrificação, manutenção e troca de máquinas de vidro manuais e elétricas, motores, cabos, canaletas, fechaduras e travas elétricas.',
    benefit:
      'Movimentação suave e alinhada do vidro da porta, evitando travamentos, folgas e falhas de fechamento.',
    technicalScope: [
      'Instalação e conserto de vidros e travas elétricas',
      'Reparo e substituição de motores elétricos de vidro',
      'Troca de fechaduras, maçanetas e componentes de porta',
      'Regulagem e alinhamento de trilhos e canaletas',
    ],
    image: REAL_PHOTOS.oficinaPortaMecanismo,
    imageAlt: 'Técnico da VIDROVEL realizando atendimento em porta e mecanismo de vidro dentro da oficina',
    isIllustrative: false,
    quoteServiceValue: 'Máquina de Vidro / Fechadura',
  },
  {
    id: 'instalacao-retrovisores',
    index: '03',
    category: 'retrovisores',
    categoryLabel: 'Retrovisores',
    title: 'Substituição, Instalação e Ajuste de Retrovisores',
    summary:
      'Desmontagem cuidadosa da base na porta, fixação mecânica de retrovisores externos, conferência dos pontos internos de aperto e regulagem do conjunto espelho.',
    benefit:
      'Fixação firme sem vibrações ou folgas durante a rodagem, mantendo o alinhamento e a visibilidade lateral com segurança.',
    technicalScope: [
      'Substituição completa de retrovisores externos danificados',
      'Fixação e aperto técnico na coluna da porta',
      'Acesso interno à forração para encaixe e travamento',
      'Conferência de espelhos, suportes e acabamentos',
    ],
    image: REAL_PHOTOS.servicoRetrovisorPorta1,
    imageAlt:
      'Técnico instalando e apertando o suporte de retrovisor externo na porta dianteira de veículo',
    isIllustrative: false,
    quoteServiceValue: 'Instalação / Substituição de Retrovisor',
    gallery: [
      {
        src: REAL_PHOTOS.servicoRetrovisorPorta1,
        alt: 'Técnico realizando fixação com chave de fenda no suporte do retrovisor externo da porta',
        caption: 'Fixação e ajuste preciso do suporte do retrovisor na porta',
      },
      {
        src: REAL_PHOTOS.servicoRetrovisorPorta2,
        alt: 'Técnico com óculos e luvas realizando montagem interna e fixação de retrovisor na oficina',
        caption: 'Montagem interna e conferência dos pontos de encaixe com a porta aberta',
      },
    ],
  },
  {
    id: 'polimento-vitrificacao-farois',
    index: '04',
    category: 'servicos-especializados',
    categoryLabel: 'Serviços Especializados',
    title: 'Polimento, Restauração e Vitrificação de Faróis',
    summary:
      'Tratamento óptico completo para lentes de faróis opacas, amareladas ou oxidadas, combinando mascaramento protetor, polimento técnico com politriz e acabamento com vitrificação.',
    benefit:
      'Recupera a transparência cristalina da lente, melhora a eficiência da iluminação noturna e protege contra novo amarelamento.',
    technicalScope: [
      'Avaliação do estado de oxidação e amarelamento da lente',
      'Mascaramento de proteção nas bordas da lataria e para-choque',
      'Polimento técnico mecânico com boina apropriada',
      'Aplicação de vitrificação para proteção óptica duradoura',
    ],
    image: REAL_PHOTOS.servicoFarolAntesDepois,
    imageAlt:
      'Comparativo antes e depois de restauração e polimento de farol dianteiro devolvendo transparência à lente',
    isIllustrative: false,
    quoteServiceValue: 'Polimento e Vitrificação de Faróis',
    gallery: [
      {
        src: REAL_PHOTOS.servicoFarolAntesDepois,
        alt: 'Resultado comparativo antes e depois da restauração em lente de farol duplo',
        caption: 'Comparativo Antes e Depois demonstrando recuperação da transparência óptica',
      },
      {
        src: REAL_PHOTOS.servicoPolimentoFarol1,
        alt: 'Execução de polimento mecânico com politriz e boina de espuma em farol com borda protegida por fita',
        caption: 'Polimento técnico com politriz e mascaramento protetor da borda',
      },
      {
        src: REAL_PHOTOS.servicoFarolVitrificado,
        alt: 'Comparativo antes e depois de farol tratado com vitrificação cristalina',
        caption: 'Resultado Antes e Depois com acabamento vitrificado na lente',
      },
      {
        src: REAL_PHOTOS.servicoPolimentoFarol2,
        alt: 'Etapa de polimento com boina aplicada diretamente na lente do farol automotivo',
        caption: 'Acabamento de polimento aplicado sobre lente automotiva',
      },
    ],
  },
  {
    id: 'peliculas-automotivas',
    index: '05',
    category: 'servicos-especializados',
    categoryLabel: 'Serviços Especializados',
    title: 'Aplicação de Películas Automotivas (Insulfilm)',
    summary:
      'Aplicação de películas de proteção solar automotiva com diferentes graduações de transparência (como G5, G20 e G35) conforme normas vigentes.',
    benefit:
      'Maior conforto térmico dentro do veículo, redução do ofuscamento solar e acabamento uniforme nas bordas.',
    technicalScope: [
      'Opções de tonalidade para vidros laterais e traseiros',
      'Preparação e limpeza minuciosa do vidro antes da aplicação',
      'Orientação conforme legislação de visibilidade vigente',
    ],
    image: REAL_PHOTOS.oficinaAtendimentoDuster,
    imageAlt: 'Atendimento em veículo dentro da oficina VIDROVEL com painel de amostras Insulfilm G5, G20 e G35',
    isIllustrative: false,
    quoteServiceValue: 'Aplicação de Película Automotiva',
  },
  {
    id: 'reparo-trincas',
    index: '06',
    category: 'para-brisa',
    categoryLabel: 'Para-brisa',
    title: 'Reparo e Recuperação de Trincas em Para-brisas',
    summary:
      'Avaliação técnica de pequenas trincas e impactos no para-brisa para aplicação de resina de contenção, quando tecnicamente possível.',
    benefit:
      'Ajuda a conter o alastramento do dano e pode evitar a troca completa do para-brisa quando diagnosticado a tempo.',
    technicalScope: [
      'Avaliação presencial de tamanho e posição da trinca',
      'Injeção de resina específica para vidro laminado',
      'Orientação transparente quando a substituição é mais segura',
    ],
    image: ILLUSTRATIVE_IMAGES.crackRepair,
    imageAlt: 'Equipamento de injeção de resina para reparo de trinca em para-brisa (imagem ilustrativa)',
    imagePosition: 'center',
    isIllustrative: true,
    quoteServiceValue: 'Reparo de Trinca no Para-brisa',
  },
  {
    id: 'venda-pecas-acessorios',
    index: '07',
    category: 'acessorios-automotivos',
    categoryLabel: 'Acessórios Automotivos',
    title: 'Venda e Aplicação de Borrachas, Palhetas e Acessórios',
    summary:
      'Atendimento direto no balcão e na oficina para aquisição e aplicação de borrachas, guarnições, palhetas, maçanetas, calhas de chuva, módulos, alarmes e som automotivo.',
    benefit:
      'Praticidade para resolver vidros, vedação e acessórios do veículo em um só lugar na Av. Capitão João.',
    technicalScope: [
      'Palhetas, borrachas de vedação e guarnições',
      'Travas, módulos automatizadores e alarmes',
      'Acessórios automotivos disponíveis no balcão sob consulta',
    ],
    image: REAL_PHOTOS.balcaoAtendimento,
    imageAlt: 'Balcão de atendimento da VIDROVEL com painel expositor de acessórios automotivos',
    imagePosition: 'center',
    isIllustrative: false,
    quoteServiceValue: 'Acessórios Elétricos / Alarme / Som',
    confirmationNote: 'Disponibilidade de modelos e instalação confirmadas no balcão ou orçamento.',
  },
  {
    id: 'gravacao-chassi',
    index: '08',
    category: 'servicos-especializados',
    categoryLabel: 'Serviços Especializados',
    title: 'Gravação de Número de Chassi nos Vidros',
    summary:
      'Serviço de gravação da numeração de identificação veicular (chassi/VIS) nos vidros após substituição.',
    benefit:
      'Mantém a regularidade dos vidros novos para vistorias veiculares e transferências.',
    technicalScope: [
      'Conferência da numeração oficial do veículo',
      'Gravação padronizada em para-brisas, laterais e vigias',
      'Indicado após troca de qualquer vidro automotivo',
    ],
    image: REAL_PHOTOS.estoqueVidros,
    imageAlt: 'Prateleiras reais com estoque organizado de vidros automotivos na VIDROVEL',
    imagePosition: 'center',
    isIllustrative: false,
    quoteServiceValue: 'Gravação de Chassi nos Vidros',
  },
];

export interface ProductCategory {
  id: string;
  category: 'vidros' | 'especificos' | 'mecanismos' | 'acessorios';
  categoryLabel: string;
  name: string;
  description: string;
  applications: string;
  image: string;
  imageAlt: string;
  imageFit?: 'cover' | 'contain';
  isIllustrative: boolean;
}

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  {
    id: 'para-brisas',
    category: 'vidros',
    categoryLabel: 'Venda de Vidros Automotivos',
    name: 'Para-brisas Nacionais e Importados',
    description:
      'Ampla linha de para-brisas laminados armazenados de forma organizada por marca e modelo, com consulta de versão com ou sem sensor e faixa degradê.',
    applications: 'Veículos de passeio, utilitários e comerciais leves — consulte por modelo e ano.',
    image: REAL_PHOTOS.estoqueParabrisas,
    imageAlt: 'Estoque real de para-brisas laminados organizados por modelo na VIDROVEL',
    imageFit: 'cover',
    isIllustrative: false,
  },
  {
    id: 'vidros-laterais',
    category: 'vidros',
    categoryLabel: 'Venda de Vidros Automotivos',
    name: 'Vidros Laterais, de Portas e Quebra-ventos',
    description:
      'Vidros temperados móveis de porta dianteira/traseira, laterais fixos e quebra-ventos para reposição após quebra, risco ou tentativa de furto.',
    applications: 'Lado direito e esquerdo para linhas nacionais e importadas.',
    image: REAL_PHOTOS.estoqueVidrosLaterais,
    imageAlt: 'Estoque real de vidros laterais e temperados organizados em prateleiras na VIDROVEL',
    imageFit: 'cover',
    isIllustrative: false,
  },
  {
    id: 'vidros-traseiros',
    category: 'vidros',
    categoryLabel: 'Venda de Vidros Automotivos',
    name: 'Vidros Traseiros (Vigias)',
    description:
      'Vidros vigia traseiros compatíveis com hatchbacks, sedans, peruas, SUVs e picapes, disponíveis conforme versão do veículo.',
    applications: 'Consulta de disponibilidade por ano, modelo e presença de desembaçador.',
    image: REAL_PHOTOS.estoqueVidros,
    imageAlt: 'Estoque real de vidros automotivos e vigias traseiras na VIDROVEL em Mauá',
    imageFit: 'cover',
    isIllustrative: false,
  },
  {
    id: 'vidro-teto-hyundai',
    category: 'especificos',
    categoryLabel: 'Vidros Específicos',
    name: 'Vidros de Teto Solar e Peças Específicas (Linha SUV)',
    description:
      'Fornecimento sob consulta de vidros específicos de teto solar e painéis superiores para utilitários esportivos e veículos equipados de fábrica.',
    applications: 'Consulte compatibilidade para modelos Hyundai, Kia e demais montadoras.',
    image: REAL_PHOTOS.produtoTetoHyundai,
    imageAlt: 'Imagem ilustrativa de vidro específico dianteiro de teto solar automotivo',
    imageFit: 'contain',
    isIllustrative: true,
  },
  {
    id: 'vidro-teto-kia',
    category: 'especificos',
    categoryLabel: 'Vidros Específicos',
    name: 'Painéis de Teto Panorâmico e Vidros Especiais',
    description:
      'Vidros superiores panorâmicos e folhas de teto específicas conforme catálogo técnico de cada geração de veículo.',
    applications: 'Verificação de aplicação exata por chassi, ano e modelo.',
    image: REAL_PHOTOS.produtoTetoKia,
    imageAlt: 'Imagem ilustrativa de vidro panorâmico específico para SUV',
    imageFit: 'contain',
    isIllustrative: true,
  },
  {
    id: 'maquinas-vidro-cat',
    category: 'mecanismos',
    categoryLabel: 'Mecanismos de Porta',
    name: 'Máquinas de Vidro, Motores, Fechaduras e Travas',
    description:
      'Máquinas de vidro manuais e elétricas, motores, cabos de aço, fechaduras, maçanetas e travas elétricas para reposição.',
    applications: 'Portas dianteiras e traseiras, esquerda ou direita.',
    image: REAL_PHOTOS.estoqueMaquinasPecas,
    imageAlt: 'Caixas organizadoras do estoque VIDROVEL com máquinas de vidro e componentes por modelo',
    imageFit: 'cover',
    isIllustrative: false,
  },
  {
    id: 'borrachas-acessorios',
    category: 'acessorios',
    categoryLabel: 'Vedação e Balcão',
    name: 'Borrachas, Canaletas, Palhetas e Acessórios',
    description:
      'Guarnições de vedação, palhetas limpadoras, calhas de chuva, alarmes, módulos e itens disponíveis no balcão de atendimento.',
    applications: 'Acabamento, vedação contra chuva e comodidade veicular.',
    image: REAL_PHOTOS.estoqueGuarnicoesQuadros,
    imageAlt: 'Estoque real de vidros com guarnição e borrachas de vedação na VIDROVEL',
    imageFit: 'cover',
    isIllustrative: false,
  },
  {
    id: 'peliculas-cat',
    category: 'acessorios',
    categoryLabel: 'Controle Solar',
    name: 'Películas Automotivas (Insulfilm)',
    description:
      'Películas de proteção solar automotiva com aplicação profissional em oficina fechada.',
    applications: 'Tonalidades G5, G20, G35 e opções adequadas à legislação.',
    image: ILLUSTRATIVE_IMAGES.solarFilm,
    imageAlt: 'Vidro lateral automotivo com película solar escura (imagem ilustrativa)',
    imageFit: 'cover',
    isIllustrative: true,
  },
];

export interface GalleryItem {
  id: string;
  category: 'fachada' | 'instalacoes' | 'estoque' | 'servicos' | 'produtos';
  categoryLabel: string;
  title: string;
  caption: string;
  image: string;
  alt: string;
  imagePosition?: 'center' | 'top';
  imageFit?: 'cover' | 'contain';
  isIllustrative: boolean;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-fachada-1',
    category: 'fachada',
    categoryLabel: 'Fachada',
    title: 'Fachada Principal — Av. Capitão João, 1982',
    caption: 'Frente da VIDROVEL Vidros Automotivos em Mauá/SP, com identificação visual em vermelho e amarelo e telefones (11) 4555-6085 / 4546-1259.',
    image: REAL_PHOTOS.fachadaPrincipal,
    alt: 'Fotografia real da fachada principal da VIDROVEL em Mauá/SP',
    imagePosition: 'center',
    isIllustrative: false,
  },
  {
    id: 'gal-fachada-2',
    category: 'fachada',
    categoryLabel: 'Fachada',
    title: 'Vista Lateral da Entrada pela Avenida Capitão João',
    caption: 'Acesso direto de veículos da via principal para as baias internas de atendimento.',
    image: REAL_PHOTOS.fachadaRua,
    alt: 'Fotografia real da fachada da VIDROVEL vista da Avenida Capitão João',
    imagePosition: 'center',
    isIllustrative: false,
  },
  {
    id: 'gal-estoque',
    category: 'estoque',
    categoryLabel: 'Estoque',
    title: 'Estoque Organizado de Vidros Automotivos',
    caption: 'Prateleiras verticais organizadas por montadora e modelo com para-brisas, vidros laterais e vigias.',
    image: REAL_PHOTOS.estoqueVidros,
    alt: 'Fotografia real do estoque de vidros automotivos na VIDROVEL',
    imagePosition: 'center',
    isIllustrative: false,
  },
  {
    id: 'gal-balcao',
    category: 'instalacoes',
    categoryLabel: 'Instalações',
    title: 'Balcão de Atendimento e Expositor de Peças',
    caption: 'Recepção comercial para orçamento de vidros, peças, palhetas e acessórios automotivos.',
    image: REAL_PHOTOS.balcaoAtendimento,
    alt: 'Fotografia real do balcão de atendimento da VIDROVEL',
    imagePosition: 'center',
    isIllustrative: false,
  },
  {
    id: 'gal-sala-espera',
    category: 'instalacoes',
    categoryLabel: 'Instalações',
    title: 'Sala de Espera com Wi-Fi e Bebedouro',
    caption: 'Área interna reservada para aguardar a execução do serviço com conforto.',
    image: REAL_PHOTOS.salaEspera,
    alt: 'Fotografia real da sala de espera interna da VIDROVEL',
    imagePosition: 'center',
    isIllustrative: false,
  },
  {
    id: 'gal-oficina-1',
    category: 'servicos',
    categoryLabel: 'Oficina e Serviços',
    title: 'Baia de Serviços — Instalação e Atendimento Interno',
    caption: 'Estrutura coberta da oficina atendendo múltiplos veículos simultaneamente em Mauá.',
    image: REAL_PHOTOS.oficinaBaiaTroller,
    alt: 'Fotografia real do interior da oficina VIDROVEL com veículos em serviço',
    imagePosition: 'center',
    isIllustrative: false,
  },
  {
    id: 'gal-oficina-2',
    category: 'servicos',
    categoryLabel: 'Oficina e Serviços',
    title: 'Manutenção em Porta e Mecanismo de Vidro',
    caption: 'Técnico realizando ajuste e atendimento em porta automotiva dentro da oficina.',
    image: REAL_PHOTOS.oficinaPortaMecanismo,
    alt: 'Fotografia real de técnico trabalhando em porta automotiva na VIDROVEL',
    imagePosition: 'top',
    isIllustrative: false,
  },
  {
    id: 'gal-oficina-3',
    category: 'servicos',
    categoryLabel: 'Oficina e Serviços',
    title: 'Atendimento Automotivo e Painel Insulfilm',
    caption: 'Veículo em baia demarcada ao lado do mostruário de películas automotivas G5, G20 e G35.',
    image: REAL_PHOTOS.oficinaAtendimentoDuster,
    alt: 'Fotografia real de atendimento em veículo na oficina VIDROVEL ao lado de painel Insulfilm',
    imagePosition: 'top',
    isIllustrative: false,
  },
  {
    id: 'gal-estoque-parabrisas',
    category: 'estoque',
    categoryLabel: 'Estoque',
    title: 'Prateleiras de Para-brisas Laminados',
    caption: 'Para-brisas laminados armazenados verticalmente por montadora e modelo na matriz em Mauá.',
    image: REAL_PHOTOS.estoqueParabrisas,
    alt: 'Fotografia real de prateleiras de para-brisas laminados na VIDROVEL',
    isIllustrative: false,
  },
  {
    id: 'gal-estoque-laterais',
    category: 'estoque',
    categoryLabel: 'Estoque',
    title: 'Estoque de Vidros Laterais e Temperados',
    caption: 'Vidros temperados de porta, laterais fixos e quebra-ventos identificados por veículo e código.',
    image: REAL_PHOTOS.estoqueVidrosLaterais,
    alt: 'Fotografia real do estoque de vidros laterais e temperados na VIDROVEL',
    isIllustrative: false,
  },
  {
    id: 'gal-estoque-maquinas',
    category: 'estoque',
    categoryLabel: 'Estoque',
    title: 'Setor de Máquinas de Vidro e Peças',
    caption: 'Organização modular com máquinas de vidro, trilhos e componentes etiquetados por aplicação.',
    image: REAL_PHOTOS.estoqueMaquinasPecas,
    alt: 'Fotografia real de caixas organizadoras com máquinas de vidro e peças na VIDROVEL',
    isIllustrative: false,
  },
  {
    id: 'gal-estoque-guarnicoes',
    category: 'estoque',
    categoryLabel: 'Estoque',
    title: 'Vidros com Guarnição e Borrachas',
    caption: 'Peças equipadas com quadros e guarnições de borracha prontas para reposição automotiva.',
    image: REAL_PHOTOS.estoqueGuarnicoesQuadros,
    alt: 'Fotografia real de vidros automotivos com guarnições de borracha na VIDROVEL',
    isIllustrative: false,
  },
  {
    id: 'gal-servico-parabrisa',
    category: 'servicos',
    categoryLabel: 'Oficina e Serviços',
    title: 'Preparação e Substituição de Para-brisa',
    caption: 'Veículo em baia preparado para assentamento do novo para-brisa com ventosas e ferramentas de remoção.',
    image: REAL_PHOTOS.servicoInstalacaoParabrisa,
    alt: 'Fotografia real de serviço de troca de para-brisa em andamento na VIDROVEL',
    isIllustrative: false,
  },
  {
    id: 'gal-oficina-equipe',
    category: 'servicos',
    categoryLabel: 'Oficina e Serviços',
    title: 'Equipe Técnica e Baias em Atendimento',
    caption: 'Profissionais atuando simultaneamente em múltiplos veículos nas baias demarcadas com mostruário Insulfilm.',
    image: REAL_PHOTOS.oficinaEquipeAtendimento,
    alt: 'Fotografia real da equipe técnica da VIDROVEL trabalhando em veículos nas baias internas',
    isIllustrative: false,
  },
  {
    id: 'gal-prod-hyundai',
    category: 'produtos',
    categoryLabel: 'Produtos Específicos',
    title: 'Vidro Específico de Teto Solar (SUV)',
    caption: 'Imagem ilustrativa de peça específica de teto solar automotivo disponível sob consulta.',
    image: REAL_PHOTOS.produtoTetoHyundai,
    alt: 'Imagem ilustrativa de vidro específico dianteiro de teto solar para SUV',
    imageFit: 'contain',
    isIllustrative: true,
  },
  {
    id: 'gal-prod-kia',
    category: 'produtos',
    categoryLabel: 'Produtos Específicos',
    title: 'Vidro Panorâmico de Teto (SUV)',
    caption: 'Imagem ilustrativa de folha de vidro superior panorâmico disponível sob consulta.',
    image: REAL_PHOTOS.produtoTetoKia,
    alt: 'Imagem ilustrativa de vidro panorâmico automotivo para SUV',
    imageFit: 'contain',
    isIllustrative: true,
  },
  {
    id: 'gal-serv-parabrisa-ventosas',
    category: 'servicos',
    categoryLabel: 'Para-brisa',
    title: 'Instalação de Para-brisa com Ventosas Profissionais',
    caption:
      'Assentamento técnico de para-brisa laminado utilizando dupla ventosa de fixação e capa protetora no interior do veículo.',
    image: REAL_PHOTOS.servicoParabrisaVentosas,
    alt: 'Instalação técnica de para-brisa com dupla ventosa profissional dentro da oficina',
    isIllustrative: false,
  },
  {
    id: 'gal-serv-retrovisor-1',
    category: 'servicos',
    categoryLabel: 'Retrovisores',
    title: 'Instalação e Fixação de Retrovisor Externo',
    caption:
      'Etapa de fixação e regulagem da base do retrovisor externo na coluna da porta do veículo durante atendimento técnico.',
    image: REAL_PHOTOS.servicoRetrovisorPorta1,
    alt: 'Técnico realizando fixação com chave de fenda no suporte do retrovisor externo na porta',
    isIllustrative: false,
  },
  {
    id: 'gal-serv-retrovisor-2',
    category: 'servicos',
    categoryLabel: 'Retrovisores',
    title: 'Substituição e Montagem Interna de Retrovisor',
    caption:
      'Montagem e aperto dos pontos internos de fixação de retrovisor externo com proteção individual dentro da oficina.',
    image: REAL_PHOTOS.servicoRetrovisorPorta2,
    alt: 'Técnico com óculos e luvas realizando montagem interna do retrovisor na porta aberta do veículo',
    isIllustrative: false,
  },
  {
    id: 'gal-serv-farol-antes-depois',
    category: 'servicos',
    categoryLabel: 'Serviços Especializados',
    title: 'Restauração de Transparência de Farol — Antes e Depois',
    caption:
      'Comparativo técnico demonstrando recuperação de lente automotiva anteriormente opaca para transparência cristalina.',
    image: REAL_PHOTOS.servicoFarolAntesDepois,
    alt: 'Comparativo antes e depois de restauração em farol automotivo duplo',
    isIllustrative: false,
  },
  {
    id: 'gal-serv-farol-polimento-1',
    category: 'servicos',
    categoryLabel: 'Serviços Especializados',
    title: 'Polimento Mecânico de Lente de Farol',
    caption:
      'Execução de polimento com politriz e boina de espuma com mascaramento protetor nas bordas do farol.',
    image: REAL_PHOTOS.servicoPolimentoFarol1,
    alt: 'Execução de polimento com politriz em lente de farol dianteiro automotivo',
    isIllustrative: false,
  },
  {
    id: 'gal-serv-farol-vitrificacao',
    category: 'servicos',
    categoryLabel: 'Serviços Especializados',
    title: 'Vitrificação de Farol — Antes e Depois',
    caption:
      'Resultado comparativo de tratamento óptico para eliminação de amarelamento e aplicação de vitrificação na lente.',
    image: REAL_PHOTOS.servicoFarolVitrificado,
    alt: 'Comparativo antes e depois de vitrificação em farol automotivo',
    isIllustrative: false,
  },
  {
    id: 'gal-serv-farol-polimento-2',
    category: 'servicos',
    categoryLabel: 'Serviços Especializados',
    title: 'Acabamento de Polimento Técnico em Farol',
    caption:
      'Aplicação de boina polidora sobre lente dianteira durante etapa de recuperação da transparência.',
    image: REAL_PHOTOS.servicoPolimentoFarol2,
    alt: 'Polimento mecânico aplicado com boina diretamente em farol dianteiro automotivo',
    isIllustrative: false,
  },
];

export function buildWhatsAppUrl(customMessage: string): string {
  return `https://wa.me/${COMPANY_INFO.contacts.whatsappDigits}?text=${encodeURIComponent(
    customMessage
  )}`;
}

export function buildEmailHref(subject: string, body: string): string {
  return `mailto:${COMPANY_INFO.contacts.email}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
}
