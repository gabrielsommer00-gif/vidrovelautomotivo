import { CatalogCategoryMeta, CatalogCategorySlug, CatalogProduct } from '../types/catalog';
import { ILLUSTRATIVE_IMAGES, REAL_PHOTOS } from './vidrovelData';

export const MERCADO_LIVRE_STORE_URL = 'https://meli.la/2KCnEDz';

export const ADMIN_ALLOWED_EMAILS = [
  'gabrielsommerfeld0@gmail.com',
  'autovidrosvidrovel@gmail.com',
];

export const CATALOG_CATEGORIES: CatalogCategoryMeta[] = [
  {
    id: 'vidros-automotivos',
    label: 'Vidros automotivos',
    shortLabel: 'Vidros automotivos',
    description: 'Linha completa de vidros automotivos e vidros específicos de teto solar ou panorâmicos.',
  },
  {
    id: 'para-brisas',
    label: 'Para-brisas',
    shortLabel: 'Para-brisas',
    description: 'Para-brisas laminados nacionais e importados com opções para sensor e faixa degradê.',
  },
  {
    id: 'vidros-laterais',
    label: 'Vidros laterais',
    shortLabel: 'Vidros laterais',
    description: 'Vidros móveis de portas dianteiras e traseiras, laterais fixos e quebra-ventos.',
  },
  {
    id: 'vigias-traseiras',
    label: 'Vigias traseiras',
    shortLabel: 'Vigias traseiras',
    description: 'Vidros vigia traseiros temperados com opção de desembaçador conforme o modelo.',
  },
  {
    id: 'lanternas-automotivas',
    label: 'Lanternas e faróis',
    shortLabel: 'Lanternas e faróis',
    description: 'Lanternas traseiras, faróis dianteiros, apliques de mala e lentes automotivas para reposição.',
  },
  {
    id: 'retrovisores',
    label: 'Retrovisores',
    shortLabel: 'Retrovisores',
    description: 'Retrovisores externos, internos, lentes e capas compatíveis por modelo e ano.',
  },
  {
    id: 'colas-acessorios-instalacao',
    label: 'Colas e acessórios para instalação',
    shortLabel: 'Colas e instalação',
    description: 'Adesivos de poliuretano (PU), primers, borrachas, guarnições e canaletas de vedação.',
  },
  {
    id: 'maquinas-motores-vidro',
    label: 'Máquinas e motores de vidro',
    shortLabel: 'Máquinas de vidro',
    description: 'Máquinas de vidro elétricas e manuais, motores, cabos, travas e fechaduras de porta.',
  },
  {
    id: 'acessorios-automotivos',
    label: 'Acessórios automotivos',
    shortLabel: 'Acessórios',
    description: 'Tapetes, palhetas, fluidos de radiador, silicones de proteção, películas e acessórios automotivos.',
  },
];

export const PART_SIDE_OPTIONS = [
  'Não aplicável',
  'Dianteiro',
  'Traseiro',
  'Lado Direito (Passageiro)',
  'Lado Esquerdo (Motorista)',
  'Par (Direito e Esquerdo)',
  'Superior / Teto',
];

export function getCategoryLabel(
  category: CatalogCategorySlug,
  customLabel?: string
): string {
  if (customLabel && customLabel.trim()) return customLabel.trim();
  return CATALOG_CATEGORIES.find((c) => c.id === category)?.label || 'Vidros automotivos';
}

export function buildDynamicCategories(products: CatalogProduct[]): CatalogCategoryMeta[] {
  const seenIds = new Set<string>();
  const merged: CatalogCategoryMeta[] = [];

  for (const base of CATALOG_CATEGORIES) {
    if (!seenIds.has(base.id)) {
      seenIds.add(base.id);
      merged.push(base);
    }
  }

  for (const prod of products) {
    if (prod.category && !seenIds.has(prod.category)) {
      seenIds.add(prod.category);
      const label = prod.categoryLabel?.trim() || prod.category;
      merged.push({
        id: prod.category,
        label,
        shortLabel: label,
        description: `Produtos na categoria ${label}.`,
      });
    }
  }

  return merged;
}

export function extractMlIdFromUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  const match =
    trimmed.match(/item_id:(ML[A-Z]\d+)/i) ||
    trimmed.match(/wid=(ML[A-Z]\d+)/i) ||
    trimmed.match(/(ML[A-Z])-?(\d{6,})/i);
  if (!match) return '';
  if (match[2]) return `${match[1].toUpperCase()}${match[2]}`;
  return match[1].toUpperCase();
}

export function getProductGallery(product: CatalogProduct): string[] {
  const seen = new Set<string>();
  const images: string[] = [];

  if (product.imageUrl && product.imageUrl.trim()) {
    seen.add(product.imageUrl.trim());
    images.push(product.imageUrl.trim());
  }

  if (Array.isArray(product.galleryImages)) {
    for (const img of product.galleryImages) {
      const clean = typeof img === 'string' ? img.trim() : '';
      if (clean && !seen.has(clean)) {
        seen.add(clean);
        images.push(clean);
      }
    }
  }

  return images;
}

export function getProductSpecifications(product: CatalogProduct): string[] {
  const list: string[] = [];
  const seen = new Set<string>();

  if (Array.isArray(product.specifications)) {
    for (const raw of product.specifications) {
      const clean = typeof raw === 'string' ? raw.trim() : '';
      if (clean && !seen.has(clean.toLowerCase())) {
        seen.add(clean.toLowerCase());
        list.push(clean);
      }
    }
  }

  return list;
}

export function formatPriceBRL(priceCents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(priceCents / 100);
}

export function isValidHttpsUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function hasIndividualMercadoLivreLink(url: string): boolean {
  const trimmed = url.trim();
  if (!isValidHttpsUrl(trimmed)) return false;
  return trimmed.replace(/\/+$/, '') !== MERCADO_LIVRE_STORE_URL;
}

const INSTITUTIONAL_NON_PRODUCT_IMAGES = new Set<string>([
  REAL_PHOTOS.fachadaPrincipal,
  REAL_PHOTOS.fachadaRua,
  REAL_PHOTOS.balcaoAtendimento,
  REAL_PHOTOS.salaEspera,
]);

/**
 * Garante na exibição do catálogo que fotografias institucionais da fachada ou recepção
 * não sejam exibidas incorretamente como fotos de produtos individuais.
 */
export function sanitizeInstitutionalProductImage(
  imageUrl: string,
  category: CatalogCategorySlug
): string {
  const clean = (imageUrl || '').trim();
  if (!clean || INSTITUTIONAL_NON_PRODUCT_IMAGES.has(clean)) {
    switch (category) {
      case 'para-brisas':
        return REAL_PHOTOS.estoqueParabrisas;
      case 'vidros-laterais':
        return REAL_PHOTOS.estoqueVidrosLaterais;
      case 'maquinas-motores-vidro':
        return REAL_PHOTOS.estoqueMaquinasPecas;
      case 'colas-acessorios-instalacao':
        return REAL_PHOTOS.estoqueGuarnicoesQuadros;
      case 'acessorios-automotivos':
        return ILLUSTRATIVE_IMAGES.solarFilm;
      default:
        return REAL_PHOTOS.estoqueVidros;
    }
  }
  return clean;
}

/**
 * Regra permanente da página inicial VIDROVEL:
 * Seleciona estritamente UM único produto representativo por categoria na vitrine inicial,
 * exibindo apenas produtos ativos com link individual validado e foto tratada (sem demonstrações/placeholders).
 */
export function selectRepresentativeProductsByCategory(
  products: CatalogProduct[],
  maxCategories = 9
): CatalogProduct[] {
  const validatedPool = products.filter(
    (item) =>
      item.active &&
      !item.isDefaultPreview &&
      hasIndividualMercadoLivreLink(item.mercadoLivreUrl) &&
      Boolean(item.imageUrl && item.imageUrl.trim())
  );

  const scoreProduct = (item: CatalogProduct): number => {
    let score = 0;
    if (item.featured) score += 100;
    if (item.hasPrice && item.priceCents > 0) score += 40;
    if (Array.isArray(item.galleryImages) && item.galleryImages.length > 1) score += 15;
    if (Array.isArray(item.specifications) && item.specifications.length > 0) score += 10;
    return score;
  };

  const bestByCategory = new Map<CatalogCategorySlug, CatalogProduct>();

  for (const item of validatedPool) {
    const current = bestByCategory.get(item.category);
    if (!current || scoreProduct(item) > scoreProduct(current)) {
      bestByCategory.set(item.category, item);
    }
  }

  return Array.from(bestByCategory.values()).slice(0, maxCategories);
}

/**
 * Produtos oficiais cadastrados a partir dos anúncios e materiais verificados do Mercado Livre.
 * Cada item possui identificador próprio, link original exato e galeria tratada.
 */
export const CURATED_MERCADO_LIVRE_PRODUCTS: CatalogProduct[] = [
  {
    id: 'ml-mlb7359789280',
    name: 'Aplique de Mala Direito Chevrolet Onix Plus Original (2020 a 2024)',
    category: 'lanternas-automotivas',
    vehicleBrand: 'Chevrolet',
    vehicleModel: 'Onix Plus',
    vehicleYear: '2020 a 2024',
    partSide: 'Lado Direito (Passageiro)',
    description:
      'Aplique de mala (lanterna interna da tampa do porta-malas) lado direito original para Chevrolet Onix Plus anos 2020 a 2024. Peça nova com lente vermelha e segmento cristal para luz de ré, carcaça traseira original com junta de vedação e pontos de fixação completos.',
    skuCode: 'MLB7359789280',
    externalId: 'MLB7359789280',
    normalizedMlUrl: 'https://produto.mercadolivre.com.br/MLB-7359789280',
    specifications: [
      'Condição do item: Novo (peça original)',
      'Tipo de peça: Aplique de mala / lanterna interna da tampa traseira',
      'Acabamento da lente: Bicolor vermelha com visor cristal (luz de ré)',
      'Fixação e vedação: Carcaça original com junta em espuma e prisioneiros',
      'Parcelamento no anúncio: até 6x R$ 41,67 sem juros (Mercado Livre)',
    ],
    galleryImages: [
      '/assets/vidrovel/produtos/aplique-mala-direito-onix-plus-1.jpg',
      '/assets/vidrovel/produtos/aplique-mala-direito-onix-plus-2.jpg',
      '/assets/vidrovel/produtos/aplique-mala-direito-onix-plus-3.jpg',
      '/assets/vidrovel/produtos/aplique-mala-direito-onix-plus-4.jpg',
    ],
    hasPrice: true,
    priceCents: 25000,
    priceUpdatedAt: '15/12/2026',
    imageUrl: '/assets/vidrovel/produtos/aplique-mala-direito-onix-plus-1.jpg',
    imageAlt:
      'Aplique de mala direito original Chevrolet Onix Plus 2020 a 2024 exibido sobre fundo limpo',
    mercadoLivreUrl: 'https://meli.la/29Yx61G',
    featured: true,
    active: true,
    isDefaultPreview: false,
  },
  {
    id: 'ml-mlb7844771122',
    name: 'Cola Para-brisa e Vidros Automotivos PU Excello Tubo 310 ml',
    category: 'colas-acessorios-instalacao',
    vehicleBrand: 'Linha Automotiva',
    vehicleModel: 'Para-brisas e vidros automotivos',
    vehicleYear: 'Aplicação universal',
    partSide: 'Não aplicável',
    description:
      'Adesivo automotivo de poliuretano (PU) marca Excello em tubo de 310 ml indicado para colagem e vedação de para-brisas e vidros automotivos. Anúncio oficial VIDROVEL no Mercado Livre.',
    skuCode: 'MLB7844771122',
    externalId: 'MLB7844771122',
    normalizedMlUrl: 'https://produto.mercadolivre.com.br/MLB-7844771122',
    specifications: [
      'Marca no rótulo: Excello',
      'Tipo de produto: Adesivo automotivo de poliuretano (PU)',
      'Conteúdo / Volume: Tubo de 310 ml',
      'Finalidade: Colagem e vedação de para-brisas e vidros automotivos',
      'Valor no anúncio: R$ 64,60 (5% OFF de R$ 68,00)',
      'Parcelamento no anúncio: até 3x R$ 21,53 sem juros (Mercado Livre)',
    ],
    galleryImages: [
      '/assets/vidrovel/produtos/cola-parabrisa-pu-excello-310ml-1.jpg',
      '/assets/vidrovel/produtos/cola-parabrisa-pu-excello-310ml-2.jpg',
      '/assets/vidrovel/produtos/cola-parabrisa-pu-excello-310ml-3.jpg',
    ],
    hasPrice: true,
    priceCents: 6460,
    priceUpdatedAt: '15/12/2026',
    imageUrl: '/assets/vidrovel/produtos/cola-parabrisa-pu-excello-310ml-1.jpg',
    imageAlt:
      'Tubo de 310 ml de Cola PU Adesivo Automotivo Excello para para-brisas e vidros automotivos com aplicador',
    mercadoLivreUrl: 'https://meli.la/2tyMtQ4',
    featured: true,
    active: true,
    isDefaultPreview: false,
  },
  {
    id: 'ml-mlb3171216025',
    name: 'Vidro Vigia Traseiro HB20 Hatch (2012 a 2019) Térmico com Furo',
    category: 'vigias-traseiras',
    vehicleBrand: 'Hyundai',
    vehicleModel: 'HB20 Hatch',
    vehicleYear: '2012 a 2019',
    partSide: 'Traseiro',
    description:
      'Vidro vigia traseiro temperado térmico com furo para limpador compatível com Hyundai HB20 Hatch anos 2012 a 2019. Marca Glasstech (DOT 727 AS2 M41, Tempered Made in Brazil, certificação E21 e OCP Nº 0003).',
    skuCode: 'MLB3171216025',
    externalId: 'MLB3171216025',
    normalizedMlUrl: 'https://produto.mercadolivre.com.br/MLB-3171216025',
    specifications: [
      'Marca / Fabricante no vidro: Glasstech',
      'Tipo de vidro: Temperado térmico com furo',
      'Certificações no selo: DOT 727 · AS2 · M41 · E21 · 43 R-010113 · OCP Nº 0003',
      'Valor no anúncio: R$ 560,50 (5% OFF de R$ 590,00)',
      'Parcelamento: até 10x R$ 56,05 sem juros (Mercado Livre)',
    ],
    galleryImages: [
      '/assets/vidrovel/produtos/hb20-vigia-1.jpg',
      '/assets/vidrovel/produtos/hb20-vigia-2.jpg',
      '/assets/vidrovel/produtos/hb20-vigia-3.jpg',
    ],
    hasPrice: true,
    priceCents: 56050,
    priceUpdatedAt: '15/12/2026',
    imageUrl: '/assets/vidrovel/produtos/hb20-vigia-1.jpg',
    imageAlt:
      'Vidro vigia traseiro térmico com furo para Hyundai HB20 Hatch 2012 a 2019 em fundo branco limpo',
    mercadoLivreUrl: 'https://meli.la/1Q7Zj5Q',
    featured: true,
    active: true,
    isDefaultPreview: false,
  },
  {
    id: 'ml-mlb3531591644',
    name: 'Vidro Vigia Fiat Palio Economy (2007 a 2015) com Desembaçador',
    category: 'vigias-traseiras',
    vehicleBrand: 'Fiat',
    vehicleModel: 'Palio Economy',
    vehicleYear: '2007 a 2015',
    partSide: 'Traseiro',
    description:
      'Vidro vigia traseiro com desembaçador térmico para Fiat Palio Economy anos 2007 a 2015, marca Glasstech, anunciado pela loja oficial VIDROVEL no Mercado Livre.',
    skuCode: 'MLB3531591644',
    externalId: 'MLB3531591644',
    normalizedMlUrl: 'https://produto.mercadolivre.com.br/MLB-3531591644',
    specifications: [
      'Marca: Glasstech',
      'Recurso: Com desembaçador térmico',
      'Aplicação: Fiat Palio Economy 2007 a 2015',
      'Valor no anúncio: R$ 569,05 (5% OFF de R$ 599,00)',
      'Parcelamento: até 10x R$ 56,90 sem juros (Mercado Livre)',
    ],
    galleryImages: [
      '/assets/vidrovel/produtos/palio-economy-vigia-1.jpg',
      '/assets/vidrovel/produtos/palio-economy-vigia-2.jpg',
    ],
    hasPrice: true,
    priceCents: 56905,
    priceUpdatedAt: '15/12/2026',
    imageUrl: '/assets/vidrovel/produtos/palio-economy-vigia-1.jpg',
    imageAlt:
      'Vidro vigia traseiro com desembaçador para Fiat Palio Economy 2007 a 2015 sobre fundo branco',
    mercadoLivreUrl: 'https://meli.la/2TbcnH5',
    featured: false,
    active: true,
    isDefaultPreview: false,
  },
  {
    id: 'ml-mlb3041139761',
    name: 'Vidro Vigia Chevrolet Corsa Pick-up (1994 a 2005) Inteiriço',
    category: 'vigias-traseiras',
    vehicleBrand: 'Chevrolet',
    vehicleModel: 'Corsa Pick-up',
    vehicleYear: '1994 a 2005',
    partSide: 'Traseiro',
    description:
      'Vidro vigia traseiro inteiriço para Chevrolet Corsa Pick-up anos 1994 a 2005. Anúncio oficial VIDROVEL no Mercado Livre.',
    skuCode: 'MLB3041139761',
    externalId: 'MLB3041139761',
    normalizedMlUrl: 'https://produto.mercadolivre.com.br/MLB-3041139761',
    specifications: [
      'Tipo de peça: Vidro vigia traseiro inteiriço',
      'Aplicação: Chevrolet Corsa Pick-up 1994 a 2005',
      'Valor no anúncio: R$ 246,05 (5% OFF de R$ 259,00)',
      'Parcelamento: até 6x R$ 41,01 sem juros (Mercado Livre)',
    ],
    galleryImages: ['/assets/vidrovel/produtos/corsa-pickup-vigia-1.jpg'],
    hasPrice: true,
    priceCents: 24605,
    priceUpdatedAt: '15/12/2026',
    imageUrl: '/assets/vidrovel/produtos/corsa-pickup-vigia-1.jpg',
    imageAlt:
      'Vidro vigia traseiro inteiriço para Chevrolet Corsa Pick-up 1994 a 2005 em fundo branco',
    mercadoLivreUrl: 'https://meli.la/2p8DAtp',
    featured: false,
    active: true,
    isDefaultPreview: false,
  },
  {
    id: 'ml-mlb4139067395',
    name: 'Vidro Janela Lateral Fixa Fiat Palio 2 Portas (1996 a 2015) Direito',
    category: 'vidros-laterais',
    vehicleBrand: 'Fiat',
    vehicleModel: 'Palio 2 Portas',
    vehicleYear: '1996 a 2015',
    partSide: 'Lado Direito (Passageiro)',
    description:
      'Vidro de janela lateral fixa traseira lado direito (passageiro) compatível com Fiat Palio 2 portas anos 1996 a 2015, marca Glasstech, anúncio oficial VIDROVEL no Mercado Livre.',
    skuCode: 'MLB4139067395',
    externalId: 'MLB4139067395',
    normalizedMlUrl: 'https://produto.mercadolivre.com.br/MLB-4139067395',
    specifications: [
      'Marca: Glasstech',
      'Posição: Traseiro Direito (Passageiro)',
      'Aplicação: Fiat Palio 2 Portas 1996 a 2015',
      'Valor no anúncio: R$ 148,20 (5% OFF de R$ 156,00)',
      'Parcelamento: até 4x R$ 37,05 sem juros (Mercado Livre)',
    ],
    galleryImages: [
      '/assets/vidrovel/produtos/palio-janela-fixa-dir-1.jpg',
      '/assets/vidrovel/produtos/palio-janela-fixa-dir-2.jpg',
      '/assets/vidrovel/produtos/palio-janela-fixa-dir-3.jpg',
    ],
    hasPrice: true,
    priceCents: 14820,
    priceUpdatedAt: '15/12/2026',
    imageUrl: '/assets/vidrovel/produtos/palio-janela-fixa-dir-1.jpg',
    imageAlt:
      'Vidro janela lateral fixa direita para Fiat Palio 2 portas 1996 a 2015 em fundo branco',
    mercadoLivreUrl: 'https://meli.la/2goMNmr',
    featured: true,
    active: true,
    isDefaultPreview: false,
  },
  {
    id: 'ml-mlb2824816054',
    name: 'Vidro Porta Ford F1000 e F4000 (1993 a 1997) Dianteiro Direito',
    category: 'vidros-laterais',
    vehicleBrand: 'Ford',
    vehicleModel: 'F1000 / F4000',
    vehicleYear: '1993 a 1997',
    partSide: 'Lado Direito (Passageiro)',
    description:
      'Vidro de porta dianteiro direito para Ford F1000 e F4000 anos 1993 a 1997, marca Glasstech. Anúncio oficial VIDROVEL no Mercado Livre.',
    skuCode: 'MLB2824816054',
    externalId: 'MLB2824816054',
    normalizedMlUrl: 'https://produto.mercadolivre.com.br/MLB-2824816054',
    specifications: [
      'Marca: Glasstech',
      'Posição: Dianteiro Direito (Passageiro)',
      'Aplicação: Ford F1000 e F4000 1993 a 1997',
      'Valor no anúncio: R$ 127,30 (5% OFF de R$ 134,00)',
      'Parcelamento no anúncio: 12x R$ 12,58 (Mercado Livre)',
    ],
    galleryImages: ['/assets/vidrovel/produtos/f1000-porta-dd-1.jpg'],
    hasPrice: true,
    priceCents: 12730,
    priceUpdatedAt: '15/12/2026',
    imageUrl: '/assets/vidrovel/produtos/f1000-porta-dd-1.jpg',
    imageAlt:
      'Vidro de porta dianteiro direito para Ford F1000 e F4000 1993 a 1997 em fundo branco',
    mercadoLivreUrl: 'https://meli.la/2ivwUJw',
    featured: false,
    active: true,
    isDefaultPreview: false,
  },
  {
    id: 'ml-mlb2632145774',
    name: 'Vidro Janela Fixa Chevrolet Celta 2 Portas (2000 a 2014) Traseiro',
    category: 'vidros-laterais',
    vehicleBrand: 'Chevrolet',
    vehicleModel: 'Celta 2 Portas',
    vehicleYear: '2000 a 2014',
    partSide: 'Traseiro',
    description:
      'Vidro de janela lateral fixa traseira para Chevrolet Celta 2 portas anos 2000 a 2014. Consulte preço atualizado e lado disponível diretamente no anúncio oficial da VIDROVEL no Mercado Livre.',
    skuCode: 'MLB2632145774',
    externalId: 'MLB2632145774',
    normalizedMlUrl: 'https://produto.mercadolivre.com.br/MLB-2632145774',
    specifications: [
      'Tipo de peça: Vidro janela lateral fixa traseira',
      'Aplicação: Chevrolet Celta 2 Portas 2000 a 2014',
      'Valor e opções de envio: Consultar diretamente no anúncio MLB2632145774',
    ],
    galleryImages: ['/assets/vidrovel/produtos/celta-janela-fixa-1.jpg'],
    hasPrice: false,
    priceCents: 0,
    priceUpdatedAt: '',
    imageUrl: '/assets/vidrovel/produtos/celta-janela-fixa-1.jpg',
    imageAlt:
      'Vidro de janela lateral fixa traseira para Chevrolet Celta 2 portas 2000 a 2014 em fundo branco',
    mercadoLivreUrl: 'https://meli.la/2NwSSxM',
    featured: false,
    active: true,
    isDefaultPreview: false,
  },
  {
    id: 'ml-mlb2665891754',
    name: 'Retrovisor Interno Chevrolet Corsa (1996 a 2012) / Montana (2002 a 2009)',
    category: 'retrovisores',
    vehicleBrand: 'Chevrolet',
    vehicleModel: 'Corsa / Montana',
    vehicleYear: '1996 a 2012',
    partSide: 'Não aplicável',
    description:
      'Retrovisor interno compatível com Chevrolet Corsa anos 1996 a 2012 e Chevrolet Montana anos 2002 a 2009. Peça anunciada pela loja oficial VIDROVEL no Mercado Livre.',
    skuCode: 'MLB2665891754',
    externalId: 'MLB2665891754',
    normalizedMlUrl: 'https://produto.mercadolivre.com.br/MLB-2665891754',
    specifications: [
      'Tipo de peça: Espelho retrovisor interno',
      'Aplicação: Corsa 1996 a 2012 · Montana 2002 a 2009',
      'Valor no anúncio: R$ 142,50 (5% OFF de R$ 150,00)',
      'Parcelamento: até 4x R$ 35,62 sem juros (Mercado Livre)',
    ],
    galleryImages: ['/assets/vidrovel/produtos/corsa-retrovisor-interno-1.jpg'],
    hasPrice: true,
    priceCents: 14250,
    priceUpdatedAt: '15/12/2026',
    imageUrl: '/assets/vidrovel/produtos/corsa-retrovisor-interno-1.jpg',
    imageAlt:
      'Retrovisor interno compatível com Chevrolet Corsa 1996 a 2012 e Montana 2002 a 2009 em fundo branco',
    mercadoLivreUrl: 'https://meli.la/1cgcmeD',
    featured: true,
    active: true,
    isDefaultPreview: false,
  },
  {
    id: 'ml-mlb5445241683',
    name: 'Farol Renault Kangoo (2018 a 2026) Regulagem Manual',
    category: 'lanternas-automotivas',
    vehicleBrand: 'Renault',
    vehicleModel: 'Kangoo',
    vehicleYear: '2018 a 2026',
    partSide: 'Dianteiro',
    description:
      'Farol dianteiro com regulagem manual compatível com Renault Kangoo anos 2018 a 2026. Conjunto completo com lente cristal frontal e carcaça traseira com pontos de fixação.',
    skuCode: 'MLB5445241683',
    externalId: 'MLB5445241683',
    normalizedMlUrl: 'https://produto.mercadolivre.com.br/MLB-5445241683',
    specifications: [
      'Tipo de peça: Farol dianteiro com regulagem manual',
      'Aplicação: Renault Kangoo 2018 a 2026',
      'Valor no anúncio: R$ 511,47',
      'Condições de entrega: Frete grátis conforme regras do Mercado Livre',
    ],
    galleryImages: [
      '/assets/vidrovel/produtos/kangoo-farol-manual-1.jpg',
      '/assets/vidrovel/produtos/kangoo-farol-manual-2.jpg',
      '/assets/vidrovel/produtos/kangoo-farol-manual-3.jpg',
    ],
    hasPrice: true,
    priceCents: 51147,
    priceUpdatedAt: '15/12/2026',
    imageUrl: '/assets/vidrovel/produtos/kangoo-farol-manual-1.jpg',
    imageAlt:
      'Farol dianteiro manual para Renault Kangoo 2018 a 2026 em fundo branco limpo',
    mercadoLivreUrl: 'https://meli.la/2vrxzve',
    featured: false,
    active: true,
    isDefaultPreview: false,
  },
  {
    id: 'ml-mlb2810757889',
    name: 'Jogo de Tapete Automotivo em Borracha Universal 4 Peças Preto',
    category: 'acessorios-automotivos',
    vehicleBrand: 'Linha Automotiva',
    vehicleModel: 'Aplicação universal',
    vehicleYear: 'Todas as linhas',
    partSide: 'Não aplicável',
    description:
      'Jogo de tapete automotivo universal em borracha preta com 4 peças (2 dianteiros e 2 traseiros), pisante reforçado, superfície frisada que retém líquidos e resíduos e base com pinos antiderrapantes.',
    skuCode: 'MLB2810757889',
    externalId: 'MLB2810757889',
    normalizedMlUrl: 'https://produto.mercadolivre.com.br/MLB-2810757889',
    specifications: [
      'Conteúdo: Jogo com 4 peças em borracha preta',
      'Medidas dianteiras: 68 cm x 48 cm',
      'Medidas traseiras: 46 cm x 37,5 cm',
      'Acabamento: Pisante reforçado e base antiderrapante com pinos',
      'Valor no anúncio: R$ 29,90',
    ],
    galleryImages: [
      '/assets/vidrovel/produtos/tapete-borracha-4p-1.jpg',
      '/assets/vidrovel/produtos/tapete-borracha-4p-2.jpg',
      '/assets/vidrovel/produtos/tapete-borracha-4p-3.jpg',
      '/assets/vidrovel/produtos/tapete-borracha-4p-4.jpg',
    ],
    hasPrice: true,
    priceCents: 2990,
    priceUpdatedAt: '15/12/2026',
    imageUrl: '/assets/vidrovel/produtos/tapete-borracha-4p-1.jpg',
    imageAlt:
      'Jogo de tapete carro borracha universal 4 peças preto em fundo branco limpo',
    mercadoLivreUrl: 'https://meli.la/1aNME36',
    featured: true,
    active: true,
    isDefaultPreview: false,
  },
  {
    id: 'ml-mlb5653260419',
    name: 'Fluido para Radiador Automotivo Anticorrosivo Onyx Plus 1 Litro Rosa',
    category: 'acessorios-automotivos',
    vehicleBrand: 'Linha Automotiva',
    vehicleModel: 'Sistema de arrefecimento',
    vehicleYear: 'Aplicação universal',
    partSide: 'Não aplicável',
    description:
      'Fluido para radiadores pronto uso marca Onyx Plus em frasco de 1 litro na cor rosa. Fórmula híbrida anticorrosiva e antiespumante que protege contra ferrugem, auxilia contra superaquecimento e lubrifica a bomba d’água.',
    skuCode: 'MLB5653260419',
    externalId: 'MLB5653260419',
    normalizedMlUrl: 'https://produto.mercadolivre.com.br/MLB-5653260419',
    specifications: [
      'Marca no rótulo: Onyx Plus Coatings',
      'Conteúdo: 1 Litro (Pronto Uso · Indústria Brasileira)',
      'Ação: Anticorrosivo, antiespumante híbrido e lubrificante da bomba d’água',
      'Valor no anúncio: R$ 20,90 (5% OFF de R$ 22,00)',
    ],
    galleryImages: [
      '/assets/vidrovel/produtos/fluido-radiador-onyx-1.jpg',
      '/assets/vidrovel/produtos/fluido-radiador-onyx-2.jpg',
    ],
    hasPrice: true,
    priceCents: 2090,
    priceUpdatedAt: '15/12/2026',
    imageUrl: '/assets/vidrovel/produtos/fluido-radiador-onyx-1.jpg',
    imageAlt:
      'Frasco de 1 litro de Fluido para Radiadores Onyx Plus rosa anticorrosivo em fundo branco',
    mercadoLivreUrl: 'https://meli.la/1nysmcn',
    featured: false,
    active: true,
    isDefaultPreview: false,
  },
  {
    id: 'ml-mlb7985060000',
    name: 'Silicone Líquido Automotivo Onyx Plus ON-179 Máximo Brilho 100 ml',
    category: 'acessorios-automotivos',
    vehicleBrand: 'Linha Automotiva',
    vehicleModel: 'Painel, plásticos, borracha e vinil',
    vehicleYear: 'Aplicação universal',
    partSide: 'Não aplicável',
    description:
      'Silicone líquido automotivo Onyx Plus modelo ON-179 em frasco de 100 ml. Indicado para renovação, máximo brilho, ação hidrorrepelente e proteção contra ressecamento em painel, plásticos, borracha e vinil.',
    skuCode: 'ON-179',
    externalId: 'MLB7985060000',
    normalizedMlUrl: 'https://produto.mercadolivre.com.br/MLB-7985060000',
    specifications: [
      'Marca / Modelo: Onyx Plus · ON-179',
      'Conteúdo: 100 ml',
      'Aplicação: Painel, plásticos, borracha e vinil',
      'Valor no anúncio: R$ 18,99 (34% OFF de R$ 29,00)',
    ],
    galleryImages: [
      '/assets/vidrovel/produtos/silicone-onyx-100ml-1.jpg',
      '/assets/vidrovel/produtos/silicone-onyx-100ml-2.jpg',
    ],
    hasPrice: true,
    priceCents: 1899,
    priceUpdatedAt: '15/12/2026',
    imageUrl: '/assets/vidrovel/produtos/silicone-onyx-100ml-1.jpg',
    imageAlt:
      'Frasco de 100 ml de Silicone Líquido Automotivo Onyx Plus ON-179 em fundo branco',
    mercadoLivreUrl: 'https://meli.la/226nhHd',
    featured: false,
    active: true,
    isDefaultPreview: false,
  },
];

/**
 * Itens de exibição inicial baseados exclusivamente nas fotografias reais e linhas verificadas da VIDROVEL,
 * combinados aos anúncios oficiais já cadastrados no Mercado Livre.
 */
export const INITIAL_VIDROVEL_SHOWCASE: CatalogProduct[] = [
  ...CURATED_MERCADO_LIVRE_PRODUCTS,
  {
    id: 'vidro-teto-solar-hyundai-suv',
    name: 'Vidro Dianteiro de Teto Solar — Linha SUV Hyundai',
    category: 'vidros-automotivos',
    vehicleBrand: 'Hyundai',
    vehicleModel: 'Tucson / SUVs com Teto Solar',
    vehicleYear: 'Consultar ano/versão',
    partSide: 'Superior / Teto',
    description:
      'Vidro específico de teto solar automotivo fornecido pela VIDROVEL com verificação de aplicação exata por geração e versão do veículo.',
    skuCode: '',
    hasPrice: false,
    priceCents: 0,
    priceUpdatedAt: '',
    imageUrl: REAL_PHOTOS.produtoTetoHyundai,
    imageAlt: 'Fotografia do vidro dianteiro de teto solar compatível com linha SUV Hyundai',
    mercadoLivreUrl: '',
    featured: true,
    active: true,
    isDefaultPreview: true,
  },
  {
    id: 'vidro-teto-panoramico-kia-sportage',
    name: 'Vidro Panorâmico de Teto — Kia Sportage',
    category: 'vidros-automotivos',
    vehicleBrand: 'Kia',
    vehicleModel: 'Sportage',
    vehicleYear: '2017 a 2021 (consultar versão)',
    partSide: 'Superior / Teto',
    description:
      'Folha de vidro panorâmico superior para SUVs Kia Sportage, com conferência técnica de encaixe e disponibilidade na loja oficial VIDROVEL.',
    skuCode: '',
    hasPrice: false,
    priceCents: 0,
    priceUpdatedAt: '',
    imageUrl: REAL_PHOTOS.produtoTetoKia,
    imageAlt: 'Fotografia do vidro panorâmico de teto para Kia Sportage',
    mercadoLivreUrl: '',
    featured: false,
    active: true,
    isDefaultPreview: true,
  },
  {
    id: 'para-brisas-linha-nacional-importada',
    name: 'Para-brisas Laminados Nacionais e Importados',
    category: 'para-brisas',
    vehicleBrand: 'Diversas montadoras',
    vehicleModel: 'Passeio, SUV e Utilitários',
    vehicleYear: 'Conforme veículo',
    partSide: 'Dianteiro',
    description:
      'Para-brisas armazenados no estoque próprio da VIDROVEL em Mauá, com opções padrão, faixa degradê e compatibilidade com sensores.',
    skuCode: '',
    hasPrice: false,
    priceCents: 0,
    priceUpdatedAt: '',
    imageUrl: REAL_PHOTOS.estoqueParabrisas,
    imageAlt: 'Prateleiras reais de para-brisas laminados organizados por veículo na VIDROVEL',
    mercadoLivreUrl: '',
    featured: true,
    active: true,
    isDefaultPreview: true,
  },
  {
    id: 'vidros-laterais-portas-quebra-vento',
    name: 'Vidros Laterais, de Portas e Quebra-ventos',
    category: 'vidros-laterais',
    vehicleBrand: 'Diversas montadoras',
    vehicleModel: 'Linha leve e utilitários',
    vehicleYear: 'Conforme veículo',
    partSide: 'Lado Direito (Passageiro)',
    description:
      'Vidros temperados móveis de porta dianteira/traseira e vidros fixos laterais para reposição com instalação ou envio.',
    skuCode: '',
    hasPrice: false,
    priceCents: 0,
    priceUpdatedAt: '',
    imageUrl: REAL_PHOTOS.estoqueVidrosLaterais,
    imageAlt: 'Estoque organizado de vidros laterais e temperados na VIDROVEL em Mauá',
    mercadoLivreUrl: '',
    featured: true,
    active: true,
    isDefaultPreview: true,
  },
  {
    id: 'vigias-traseiras-automotivas',
    name: 'Vigias Traseiras Automotivas',
    category: 'vigias-traseiras',
    vehicleBrand: 'Diversas montadoras',
    vehicleModel: 'Hatch, Sedan, SUV e Picape',
    vehicleYear: 'Conforme veículo',
    partSide: 'Traseiro',
    description:
      'Vidros vigia traseiros para linha nacional e importada, com consulta por versão e presença de desembaçador térmico.',
    skuCode: '',
    hasPrice: false,
    priceCents: 0,
    priceUpdatedAt: '',
    imageUrl: REAL_PHOTOS.estoqueVidros,
    imageAlt: 'Estoque organizado de vidros automotivos e vigias traseiras na VIDROVEL em Mauá/SP',
    mercadoLivreUrl: '',
    featured: false,
    active: true,
    isDefaultPreview: true,
  },
  {
    id: 'maquinas-motores-vidro-eletrico',
    name: 'Máquinas de Vidro e Motores Elétricos',
    category: 'maquinas-motores-vidro',
    vehicleBrand: 'Diversas montadoras',
    vehicleModel: 'Portas dianteiras e traseiras',
    vehicleYear: 'Conforme veículo',
    partSide: 'Lado Esquerdo (Motorista)',
    description:
      'Máquinas de vidro manuais e elétricas, motores, cabos e componentes de porta disponíveis para venda e instalação.',
    skuCode: '',
    hasPrice: false,
    priceCents: 0,
    priceUpdatedAt: '',
    imageUrl: REAL_PHOTOS.estoqueMaquinasPecas,
    imageAlt: 'Estoque modular de máquinas de vidro e peças automotivas identificadas por modelo na VIDROVEL',
    mercadoLivreUrl: '',
    featured: true,
    active: true,
    isDefaultPreview: true,
  },
  {
    id: 'borrachas-colas-vedacao-instalacao',
    name: 'Borrachas, Canaletas, Colas PU e Itens de Instalação',
    category: 'colas-acessorios-instalacao',
    vehicleBrand: 'Linha Automotiva',
    vehicleModel: 'Aplicação universal e específica',
    vehicleYear: 'Todas as linhas',
    partSide: 'Não aplicável',
    description:
      'Guarnições de vedação, canaletas de vidro e insumos profissionais para fixação segura de para-brisas e vidros automotivos.',
    skuCode: '',
    hasPrice: false,
    priceCents: 0,
    priceUpdatedAt: '',
    imageUrl: REAL_PHOTOS.estoqueGuarnicoesQuadros,
    imageAlt: 'Estoque de vidros com guarnição e borrachas de vedação na VIDROVEL',
    mercadoLivreUrl: '',
    featured: false,
    active: true,
    isDefaultPreview: true,
  },
  {
    id: 'acessorios-palhetas-peliculas',
    name: 'Palhetas, Calhas de Chuva e Acessórios Automotivos',
    category: 'acessorios-automotivos',
    vehicleBrand: 'Linha Automotiva',
    vehicleModel: 'Carros de passeio e SUVs',
    vehicleYear: 'Todas as linhas',
    partSide: 'Não aplicável',
    description:
      'Palhetas limpadoras, calhas, travas, módulos e acessórios disponíveis no balcão da VIDROVEL e na loja oficial do Mercado Livre.',
    skuCode: '',
    hasPrice: false,
    priceCents: 0,
    priceUpdatedAt: '',
    imageUrl: ILLUSTRATIVE_IMAGES.solarFilm,
    imageAlt: 'Vidro automotivo com película solar aplicada (imagem ilustrativa)',
    mercadoLivreUrl: '',
    featured: false,
    active: true,
    isDefaultPreview: true,
  },
];

export async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo de imagem.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Formato de imagem inválido ou corrompido.'));
      img.onload = () => {
        const maxWidth = 1000;
        const maxHeight = 750;
        let { width, height } = img;
        const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
        width = Math.max(1, Math.round(width * ratio));
        height = Math.max(1, Math.round(height * ratio));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Não foi possível processar a imagem no navegador.'));
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.82;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > 260000 && quality > 0.4) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        if (dataUrl.length > 290000) {
          reject(new Error('Imagem muito grande mesmo após compressão. Utilize uma foto menor.'));
          return;
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
