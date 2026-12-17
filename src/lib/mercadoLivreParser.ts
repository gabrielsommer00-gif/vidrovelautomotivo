import net from 'node:net';
import type { CatalogCategorySlug } from '../types/catalog';

const ALLOWED_ML_HOSTS = new Set([
  'meli.la',
  'mercadolivre.com.br',
  'www.mercadolivre.com.br',
  'produto.mercadolivre.com.br',
  'lista.mercadolivre.com.br',
  'mercadolibre.com',
  'www.mercadolibre.com',
  'articulo.mercadolibre.com.ar',
  'articulo.mercadolibre.com.mx',
]);

export interface MercadoLivreInspectResult {
  status: 'extracted' | 'partial' | 'restricted' | 'error';
  originalUrl: string;
  resolvedUrl: string;
  normalizedMlUrl: string;
  externalId: string;
  userProductId: string;
  apiAccessible: boolean;
  requiresManualPhotos: boolean;
  limitationReason: string;
  extracted: {
    name: string;
    category: CatalogCategorySlug;
    vehicleBrand: string;
    vehicleModel: string;
    vehicleYear: string;
    partSide: string;
    description: string;
    skuCode: string;
    specifications: string[];
    imageUrls: string[];
    hasPrice: boolean;
    priceCents: number;
  };
}

function isAllowedMercadoLivreUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return null;
    if (parsed.username || parsed.password) return null;
    const host = parsed.hostname.toLowerCase();
    if (net.isIP(host)) return null;
    if (!ALLOWED_ML_HOSTS.has(host)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function decodeBase64Safe(raw: string): string {
  try {
    const normalized = raw.replace(/-/g, '+').replace(/_/g, '/');
    const decoded = Buffer.from(normalized, 'base64').toString('utf8').trim();
    if (!decoded || /[\x00-\x1F\x7F]/.test(decoded)) return '';
    return decoded;
  } catch {
    return '';
  }
}

function mapPositionTextToPartSide(rawPosition: string): string {
  const lower = rawPosition.toLowerCase();
  if (lower.includes('direit') || lower.includes('passageiro')) {
    return 'Lado Direito (Passageiro)';
  }
  if (lower.includes('esquerd') || lower.includes('motorista')) {
    return 'Lado Esquerdo (Motorista)';
  }
  if (lower.includes('dianteir')) return 'Dianteiro';
  if (lower.includes('traseir')) return 'Traseiro';
  if (lower.includes('ambos') || lower.includes('par')) {
    return 'Par (Direito e Esquerdo)';
  }
  if (lower.includes('teto') || lower.includes('superior')) {
    return 'Superior / Teto';
  }
  return '';
}

function inferCategoryFromText(text: string): CatalogCategorySlug {
  const lower = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  if (
    lower.includes('silicone liquido') ||
    lower.includes('tapete') ||
    lower.includes('fluido') ||
    lower.includes('radiador') ||
    lower.includes('palheta') ||
    lower.includes('calha') ||
    lower.includes('pelicula') ||
    lower.includes('insulfilm') ||
    lower.includes('modulo')
  ) {
    return 'acessorios-automotivos';
  }
  if (
    lower.includes('cola') ||
    lower.includes('poliuretano') ||
    lower.includes('selante') ||
    lower.includes('silicone') ||
    lower.includes('adesivo') ||
    lower.includes('primer') ||
    lower.includes('borracha') ||
    lower.includes('guarnicao') ||
    lower.includes('canaleta') ||
    lower.includes('grafite')
  ) {
    return 'colas-acessorios-instalacao';
  }
  if (
    lower.includes('maquina de vidro') ||
    lower.includes('motor vidro') ||
    lower.includes('elevador vidro') ||
    lower.includes('fechadura')
  ) {
    return 'maquinas-motores-vidro';
  }
  if (lower.includes('lanterna') || lower.includes('farol') || lower.includes('pisca')) {
    return 'lanternas-automotivas';
  }
  if (lower.includes('retrovisor')) return 'retrovisores';
  if (lower.includes('vigia') || lower.includes('vidro traseiro')) return 'vigias-traseiras';
  if (
    lower.includes('vidro lateral') ||
    lower.includes('vidro porta') ||
    lower.includes('janela') ||
    lower.includes('quebra-vento') ||
    lower.includes('ventarola')
  ) {
    return 'vidros-laterais';
  }
  if (lower.includes('para-brisa') || lower.includes('parabrisa')) return 'para-brisas';
  return 'vidros-automotivos';
}

function extractIdentifiers(urlStr: string): {
  externalId: string;
  userProductId: string;
  decodedAttributes: Record<string, string>;
} {
  let externalId = '';
  let userProductId = '';
  const decodedAttributes: Record<string, string> = {};

  try {
    const u = new URL(urlStr);
    const pdpFilters = u.searchParams.get('pdp_filters') || '';
    const filterItemMatch = pdpFilters.match(/item_id:(ML[A-Z]\d+)/i);
    if (filterItemMatch) {
      externalId = filterItemMatch[1].toUpperCase();
    }

    const hashWidMatch = u.hash.match(/wid=(ML[A-Z]\d+)/i);
    if (!externalId && hashWidMatch) {
      externalId = hashWidMatch[1].toUpperCase();
    }

    const pathItemMatch = u.pathname.match(/(ML[A-Z])-?(\d+)/i);
    if (pathItemMatch) {
      const code = `${pathItemMatch[1].toUpperCase()}${pathItemMatch[2]}`;
      if (code.startsWith('MLBU')) {
        userProductId = code;
      } else if (!externalId) {
        externalId = code;
      }
    }

    const upMatch = u.pathname.match(/\/up\/(MLBU\d+)/i);
    if (upMatch) {
      userProductId = upMatch[1].toUpperCase();
    }

    const rawAttrs = u.searchParams.get('attributes') || '';
    for (const pair of rawAttrs.split(',')) {
      const idx = pair.indexOf(':');
      if (idx > 0) {
        const key = pair.slice(0, idx).trim();
        const val = decodeBase64Safe(pair.slice(idx + 1).trim());
        if (key && val) {
          decodedAttributes[key] = val;
        }
      }
    }
  } catch {
    // Fallback regex if URL parsing fails
  }

  return { externalId, userProductId, decodedAttributes };
}

function buildCanonicalMlUrl(externalId: string, resolvedUrl: string): string {
  if (externalId) {
    const dashed = externalId.replace(/^(ML[A-Z])(\d+)$/, '$1-$2');
    return `https://produto.mercadolivre.com.br/${dashed}`;
  }
  try {
    const u = new URL(resolvedUrl);
    return `${u.origin}${u.pathname}`;
  } catch {
    return resolvedUrl;
  }
}

export async function inspectMercadoLivreUrl(
  rawUrl: string,
  accessToken?: string
): Promise<MercadoLivreInspectResult> {
  const initialParsed = isAllowedMercadoLivreUrl(rawUrl);
  if (!initialParsed) {
    throw new Error(
      'Informe uma URL HTTPS válida do Mercado Livre (ex.: https://meli.la/... ou https://produto.mercadolivre.com.br/...).'
    );
  }

  let currentUrl = initialParsed.toString();
  let resolvedUrl = currentUrl;
  let accountVerificationBlocked = false;
  let htmlBody = '';
  let httpStatus = 0;

  for (let hop = 0; hop < 5; hop++) {
    const safeUrl = isAllowedMercadoLivreUrl(currentUrl);
    if (!safeUrl) break;

    const res = await fetch(safeUrl.toString(), {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(8000),
      headers: {
        'user-agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'accept-language': 'pt-BR,pt;q=0.9',
      },
    });

    httpStatus = res.status;

    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location') || '';
      if (!loc) break;
      const nextAbsolute = new URL(loc, safeUrl).toString();
      if (nextAbsolute.includes('/gz/account-verification')) {
        accountVerificationBlocked = true;
        break;
      }
      if (!isAllowedMercadoLivreUrl(nextAbsolute)) {
        break;
      }
      resolvedUrl = nextAbsolute;
      currentUrl = nextAbsolute;
      continue;
    }

    if (res.status === 200) {
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('text/html')) {
        const text = await res.text();
        if (text.includes('account-verification') || text.includes('captcha')) {
          accountVerificationBlocked = true;
        } else {
          htmlBody = text;
        }
      }
    }
    break;
  }

  const { externalId, userProductId, decodedAttributes } = extractIdentifiers(resolvedUrl);
  const normalizedMlUrl = buildCanonicalMlUrl(externalId, resolvedUrl);
  const detectedPartSide = decodedAttributes.VEHICLE_PARTS_POSITION
    ? mapPositionTextToPartSide(decodedAttributes.VEHICLE_PARTS_POSITION)
    : '';

  // Consulta via API oficial do Mercado Livre (com token OAuth opcional no servidor)
  let apiAccessible = false;
  let apiErrorReason = '';
  let apiItemData: Record<string, unknown> | null = null;
  let apiDescriptionText = '';

  if (externalId) {
    try {
      const apiHeaders: Record<string, string> = {
        accept: 'application/json',
      };
      if (accessToken && accessToken.trim()) {
        apiHeaders.authorization = `Bearer ${accessToken.trim()}`;
      }

      const itemRes = await fetch(`https://api.mercadolibre.com/items/${externalId}`, {
        method: 'GET',
        signal: AbortSignal.timeout(8000),
        headers: apiHeaders,
      });

      if (itemRes.ok) {
        apiAccessible = true;
        apiItemData = (await itemRes.json()) as Record<string, unknown>;

        const descRes = await fetch(
          `https://api.mercadolibre.com/items/${externalId}/description`,
          {
            method: 'GET',
            signal: AbortSignal.timeout(6000),
            headers: apiHeaders,
          }
        );
        if (descRes.ok) {
          const descJson = (await descRes.json()) as Record<string, unknown>;
          apiDescriptionText = String(descJson.plain_text || '').trim();
        }
      } else {
        const errText = await itemRes.text();
        apiErrorReason = `API Mercado Livre retornou HTTP ${itemRes.status}${
          errText.includes('PA_UNAUTHORIZED_RESULT_FROM_POLICIES')
            ? ' (PA_UNAUTHORIZED_RESULT_FROM_POLICIES — requer token OAuth oficial)'
            : ''
        }`;
      }
    } catch (err) {
      apiErrorReason =
        err instanceof Error
          ? `Falha ao consultar API oficial do Mercado Livre: ${err.message}`
          : 'Falha ao consultar API oficial do Mercado Livre.';
    }
  }

  // Se obteve os dados completos pela API oficial
  if (apiAccessible && apiItemData) {
    const title = String(apiItemData.title || '').trim();
    const rawPics = Array.isArray(apiItemData.pictures) ? apiItemData.pictures : [];
    const imageUrls = rawPics
      .map((pic) => {
        if (!pic || typeof pic !== 'object') return '';
        const p = pic as Record<string, unknown>;
        const secure = String(p.secure_url || p.url || '').trim();
        return secure.startsWith('https://') ? secure : '';
      })
      .filter(Boolean)
      .slice(0, 6);

    const rawAttrs = Array.isArray(apiItemData.attributes) ? apiItemData.attributes : [];
    const attrMap = new Map<string, string>();
    const specs: string[] = [];

    for (const attr of rawAttrs) {
      if (!attr || typeof attr !== 'object') continue;
      const a = attr as Record<string, unknown>;
      const id = String(a.id || '');
      const label = String(a.name || '').trim();
      const val = String(a.value_name || '').trim();
      if (id && val) attrMap.set(id, val);
      if (label && val && !['GTIN', 'SELLER_SKU'].includes(id) && specs.length < 8) {
        specs.push(`${label}: ${val}`);
      }
    }

    const brand = attrMap.get('BRAND') || '';
    const model = attrMap.get('COMPATIBLE_VEHICLES') || attrMap.get('MODEL') || '';
    const year = attrMap.get('YEAR') || '';
    const skuCode = attrMap.get('PART_NUMBER') || attrMap.get('SELLER_SKU') || externalId;
    const rawSide = attrMap.get('POSITION') || attrMap.get('SIDE') || '';
    const partSide = mapPositionTextToPartSide(rawSide) || detectedPartSide || 'Não aplicável';
    const rawPrice = Number(apiItemData.price);
    const hasPrice = Number.isFinite(rawPrice) && rawPrice > 0;
    const priceCents = hasPrice ? Math.round(rawPrice * 100) : 0;

    return {
      status: imageUrls.length > 0 ? 'extracted' : 'partial',
      originalUrl: initialParsed.toString(),
      resolvedUrl,
      normalizedMlUrl,
      externalId,
      userProductId,
      apiAccessible: true,
      requiresManualPhotos: imageUrls.length === 0,
      limitationReason:
        imageUrls.length === 0
          ? 'Anúncio lido via API oficial, porém sem fotografias retornadas no payload.'
          : '',
      extracted: {
        name: title,
        category: inferCategoryFromText(`${title} ${specs.join(' ')}`),
        vehicleBrand: brand,
        vehicleModel: model,
        vehicleYear: year,
        partSide,
        description: apiDescriptionText.slice(0, 800),
        skuCode: String(skuCode || externalId),
        specifications: specs,
        imageUrls,
        hasPrice,
        priceCents,
      },
    };
  }

  // Fallback estrito de metadados públicos HTML (somente se página 200 sem verificação anti-robô)
  if (htmlBody && !accountVerificationBlocked) {
    const titleMatch = htmlBody.match(/<meta property="og:title" content="([^"]+)"/i);
    const imgMatch = htmlBody.match(/<meta property="og:image" content="(https:\/\/[^"]+)"/i);
    const ogTitle = (titleMatch?.[1] || '').replace(/\s*\|\s*MercadoLivre.*$/i, '').trim();
    const ogImage = (imgMatch?.[1] || '').trim();
    const specs: string[] = [];
    if (decodedAttributes.VEHICLE_PARTS_POSITION) {
      specs.push(`Posição / Lado: ${decodedAttributes.VEHICLE_PARTS_POSITION}`);
    }
    if (externalId) {
      specs.push(`Anúncio Mercado Livre: ${externalId}`);
    }

    if (ogTitle || ogImage) {
      return {
        status: ogImage ? 'partial' : 'restricted',
        originalUrl: initialParsed.toString(),
        resolvedUrl,
        normalizedMlUrl,
        externalId,
        userProductId,
        apiAccessible: false,
        requiresManualPhotos: !ogImage,
        limitationReason:
          apiErrorReason ||
          'Metadados parciais obtidos pela página pública; confirme descrição, aplicação e fotos antes de publicar.',
        extracted: {
          name: ogTitle,
          category: inferCategoryFromText(ogTitle),
          vehicleBrand: '',
          vehicleModel: '',
          vehicleYear: '',
          partSide: detectedPartSide || 'Não aplicável',
          description: '',
          skuCode: externalId,
          specifications: specs,
          imageUrls: ogImage ? [ogImage] : [],
          hasPrice: false,
          priceCents: 0,
        },
      };
    }
  }

  const specs: string[] = [];
  if (decodedAttributes.VEHICLE_PARTS_POSITION) {
    specs.push(`Posição informada no link: ${decodedAttributes.VEHICLE_PARTS_POSITION}`);
  }
  if (externalId) {
    specs.push(`Código do anúncio: ${externalId}`);
  }

  const limitationParts: string[] = [];
  if (externalId) {
    limitationParts.push(`Link curto resolvido com sucesso para o anúncio ${externalId}.`);
  }
  if (apiErrorReason) {
    limitationParts.push(apiErrorReason + '.');
  }
  if (accountVerificationBlocked || httpStatus === 302 || httpStatus === 403) {
    limitationParts.push(
      'A página pública do Mercado Livre redirecionou para verificação de conta/anti-bot (/gz/account-verification) e não libera texto ou fotos sem autenticação.'
    );
  }
  limitationParts.push(
    'Envie manualmente as fotografias originais do produto e preencha os dados oficiais do anúncio, ou configure a variável MERCADO_LIVRE_ACCESS_TOKEN no servidor.'
  );

  return {
    status: 'restricted',
    originalUrl: initialParsed.toString(),
    resolvedUrl,
    normalizedMlUrl,
    externalId,
    userProductId,
    apiAccessible: false,
    requiresManualPhotos: true,
    limitationReason: limitationParts.join(' '),
    extracted: {
      name: '',
      category: 'vidros-automotivos',
      vehicleBrand: '',
      vehicleModel: '',
      vehicleYear: '',
      partSide: detectedPartSide || 'Não aplicável',
      description: '',
      skuCode: externalId,
      specifications: specs,
      imageUrls: [],
      hasPrice: false,
      priceCents: 0,
    },
  };
}
