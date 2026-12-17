import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import {
  ADMIN_ALLOWED_EMAILS,
  CATALOG_CATEGORIES,
  CURATED_MERCADO_LIVRE_PRODUCTS,
  INITIAL_VIDROVEL_SHOWCASE,
  extractMlIdFromUrl,
  isValidHttpsUrl,
  sanitizeInstitutionalProductImage,
} from '../data/catalogConstants';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { CatalogCategorySlug, CatalogProduct, CatalogProductInput } from '../types/catalog';

const PRODUCTS_COLLECTION = 'products';
const ADMINS_COLLECTION = 'admins';
const CATALOG_META_COLLECTION = 'catalogMeta';
const SEED_DOC_ID = 'seed';

const ALLOWED_CATEGORY_IDS = new Set<string>(CATALOG_CATEGORIES.map((c) => c.id));

function sanitizeProductId(rawId: string): string {
  return rawId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 100);
}

function sanitizeGalleryList(list: unknown, mainImageUrl: string): string[] {
  if (!Array.isArray(list)) return mainImageUrl ? [mainImageUrl] : [];
  const seen = new Set<string>();
  const cleaned: string[] = [];

  if (mainImageUrl && mainImageUrl.trim()) {
    seen.add(mainImageUrl.trim());
    cleaned.push(mainImageUrl.trim());
  }

  for (const item of list) {
    if (typeof item !== 'string') continue;
    const val = item.trim().slice(0, 300000);
    if (!val || seen.has(val)) continue;
    if (
      val.startsWith('/assets/') ||
      val.startsWith('/src/assets/') ||
      val.startsWith('https://') ||
      /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(val)
    ) {
      seen.add(val);
      cleaned.push(val);
      if (cleaned.length >= 6) break;
    }
  }
  return cleaned;
}

function sanitizeSpecifications(list: unknown): string[] {
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  const cleaned: string[] = [];

  for (const item of list) {
    if (typeof item !== 'string') continue;
    const val = item.trim().slice(0, 140);
    if (!val || seen.has(val.toLowerCase())) continue;
    seen.add(val.toLowerCase());
    cleaned.push(val);
    if (cleaned.length >= 12) break;
  }
  return cleaned;
}

function mapDocToProduct(id: string, data: Record<string, unknown>): CatalogProduct {
  const category = ALLOWED_CATEGORY_IDS.has(String(data.category))
    ? (String(data.category) as CatalogCategorySlug)
    : 'vidros-automotivos';
  const rawImageUrl = String(data.imageUrl || '');
  const imageUrl = sanitizeInstitutionalProductImage(rawImageUrl, category);

  return {
    id,
    name: String(data.name || ''),
    category,
    categoryLabel: typeof data.categoryLabel === 'string' ? data.categoryLabel : '',
    vehicleBrand: String(data.vehicleBrand || ''),
    vehicleModel: String(data.vehicleModel || ''),
    vehicleYear: String(data.vehicleYear || ''),
    partSide: String(data.partSide || 'Não aplicável'),
    description: String(data.description || ''),
    skuCode: String(data.skuCode || ''),
    externalId: typeof data.externalId === 'string' ? data.externalId : '',
    normalizedMlUrl: typeof data.normalizedMlUrl === 'string' ? data.normalizedMlUrl : '',
    specifications: sanitizeSpecifications(data.specifications),
    galleryImages: sanitizeGalleryList(data.galleryImages, imageUrl),
    hasPrice: Boolean(data.hasPrice),
    priceCents: Number.isInteger(data.priceCents) ? Number(data.priceCents) : 0,
    priceUpdatedAt: String(data.priceUpdatedAt || ''),
    imageUrl,
    imageAlt: String(data.imageAlt || String(data.name || 'Produto VIDROVEL')),
    mercadoLivreUrl: String(data.mercadoLivreUrl || ''),
    featured: Boolean(data.featured),
    active: Boolean(data.active),
    createdByUid: typeof data.createdByUid === 'string' ? data.createdByUid : undefined,
    isDefaultPreview: false,
  };
}

function normalizeProductPayload(input: CatalogProductInput) {
  const name = input.name.trim().slice(0, 140);
  const category: CatalogCategorySlug = ALLOWED_CATEGORY_IDS.has(input.category)
    ? input.category
    : 'vidros-automotivos';
  const categoryLabel = (input.categoryLabel || '').trim().slice(0, 60);
  const vehicleBrand = (input.vehicleBrand.trim() || 'Consultar montadora').slice(0, 60);
  const vehicleModel = (input.vehicleModel.trim() || 'Consultar modelo').slice(0, 80);
  const vehicleYear = (input.vehicleYear.trim() || 'Consultar ano').slice(0, 40);
  const partSide = (input.partSide.trim() || 'Não aplicável').slice(0, 60);
  const description = (input.description.trim() || name).slice(0, 800);
  const skuCode = input.skuCode.trim().slice(0, 60);

  const mlTrimmed = input.mercadoLivreUrl.trim().slice(0, 500);
  const mercadoLivreUrl = isValidHttpsUrl(mlTrimmed) ? mlTrimmed : '';

  const derivedId =
    (input.externalId || '').trim().toUpperCase() ||
    extractMlIdFromUrl(mercadoLivreUrl) ||
    extractMlIdFromUrl(input.normalizedMlUrl || '');
  const externalId = derivedId.slice(0, 40);

  const rawNormUrl = (input.normalizedMlUrl || '').trim().slice(0, 500);
  const normalizedMlUrl = isValidHttpsUrl(rawNormUrl)
    ? rawNormUrl
    : externalId
    ? `https://produto.mercadolivre.com.br/${externalId.replace(/^(ML[A-Z])(\d+)$/, '$1-$2')}`
    : mercadoLivreUrl;

  const cleanPriceCents =
    input.hasPrice && Number.isFinite(input.priceCents) && input.priceCents > 0
      ? Math.min(100000000, Math.round(input.priceCents))
      : 0;
  const hasPrice = cleanPriceCents > 0;
  const priceUpdatedAt = hasPrice
    ? (input.priceUpdatedAt.trim() || new Date().toLocaleDateString('pt-BR')).slice(0, 30)
    : '';

  const imageUrl = input.imageUrl.trim().slice(0, 300000);
  const imageAlt = (input.imageAlt.trim() || name).slice(0, 200);
  const galleryImages = sanitizeGalleryList(input.galleryImages, imageUrl);
  const specifications = sanitizeSpecifications(input.specifications);

  if (name.length < 3) {
    throw new Error('Informe o nome completo do produto (mínimo de 3 caracteres).');
  }
  if (description.length < 5) {
    throw new Error('Informe uma descrição com pelo menos 5 caracteres.');
  }
  if (!imageUrl) {
    throw new Error('Adicione uma fotografia original do produto.');
  }
  if (mlTrimmed && !mercadoLivreUrl) {
    throw new Error('O link individual do Mercado Livre deve começar com https://');
  }

  return {
    name,
    category,
    categoryLabel,
    vehicleBrand,
    vehicleModel,
    vehicleYear,
    partSide,
    description,
    skuCode,
    externalId,
    normalizedMlUrl,
    specifications,
    galleryImages,
    hasPrice,
    priceCents: cleanPriceCents,
    priceUpdatedAt,
    imageUrl,
    imageAlt,
    mercadoLivreUrl,
    featured: Boolean(input.featured),
    active: Boolean(input.active),
  };
}

export function findDuplicateCatalogProduct(
  existingProducts: CatalogProduct[],
  candidate: { externalId?: string; mercadoLivreUrl?: string; normalizedMlUrl?: string },
  excludeProductId?: string | null
): CatalogProduct | null {
  const targetExt = (candidate.externalId || '').trim().toUpperCase();
  const targetMl = (candidate.mercadoLivreUrl || '').trim().replace(/\/+$/, '').toLowerCase();
  const targetNorm = (candidate.normalizedMlUrl || '').trim().replace(/\/+$/, '').toLowerCase();

  for (const item of existingProducts) {
    if (excludeProductId && item.id === excludeProductId) continue;

    const itemExt = (item.externalId || extractMlIdFromUrl(item.mercadoLivreUrl) || '')
      .trim()
      .toUpperCase();
    if (targetExt && itemExt && targetExt === itemExt) {
      return item;
    }

    const itemMl = (item.mercadoLivreUrl || '').trim().replace(/\/+$/, '').toLowerCase();
    const itemNorm = (item.normalizedMlUrl || '').trim().replace(/\/+$/, '').toLowerCase();
    if (targetMl && (itemMl === targetMl || itemNorm === targetMl)) {
      return item;
    }
    if (targetNorm && (itemMl === targetNorm || itemNorm === targetNorm)) {
      return item;
    }
  }
  return null;
}

export interface PublicCatalogResult {
  products: CatalogProduct[];
  source: 'firestore' | 'initial-showcase';
}

export async function fetchPublicCatalog(): Promise<PublicCatalogResult> {
  try {
    const activeQuery = query(
      collection(db, PRODUCTS_COLLECTION),
      where('active', '==', true),
      limit(100)
    );
    const [snapshot, seedSnap] = await Promise.all([
      getDocs(activeQuery),
      getDoc(doc(db, CATALOG_META_COLLECTION, SEED_DOC_ID)),
    ]);

    const firestoreItems = snapshot.docs.map((docSnap) =>
      mapDocToProduct(docSnap.id, docSnap.data() as Record<string, unknown>)
    );

    const isSeeded = seedSnap.exists() && Boolean(seedSnap.data()?.seeded);

    if (firestoreItems.length > 0 || isSeeded) {
      const merged = [...firestoreItems];
      for (const curated of CURATED_MERCADO_LIVRE_PRODUCTS) {
        const alreadyExists =
          merged.some((item) => item.id === curated.id) ||
          Boolean(
            findDuplicateCatalogProduct(merged, {
              externalId: curated.externalId,
              mercadoLivreUrl: curated.mercadoLivreUrl,
              normalizedMlUrl: curated.normalizedMlUrl,
            })
          );
        if (!alreadyExists && curated.active) {
          merged.unshift(curated);
        }
      }
      return { products: merged, source: 'firestore' };
    }

    return { products: INITIAL_VIDROVEL_SHOWCASE, source: 'initial-showcase' };
  } catch (error) {
    console.warn('Falha ao consultar catálogo no Firestore, mantendo vitrine base:', error);
    return { products: INITIAL_VIDROVEL_SHOWCASE, source: 'initial-showcase' };
  }
}

export async function checkAdminAccess(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  const email = (user.email || '').toLowerCase().trim();
  if (ADMIN_ALLOWED_EMAILS.includes(email)) {
    return true;
  }

  try {
    const adminDoc = await getDoc(doc(db, ADMINS_COLLECTION, user.uid));
    return adminDoc.exists() && adminDoc.data()?.role === 'admin';
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `${ADMINS_COLLECTION}/${user.uid}`);
  }
}

export async function fetchAdminCatalog(): Promise<{
  products: CatalogProduct[];
  isSeeded: boolean;
}> {
  let snapshot;
  try {
    snapshot = await getDocs(query(collection(db, PRODUCTS_COLLECTION), limit(100)));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, PRODUCTS_COLLECTION);
  }

  let seedSnap;
  try {
    seedSnap = await getDoc(doc(db, CATALOG_META_COLLECTION, SEED_DOC_ID));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.GET,
      `${CATALOG_META_COLLECTION}/${SEED_DOC_ID}`
    );
  }

  const products = snapshot.docs.map((docSnap) =>
    mapDocToProduct(docSnap.id, docSnap.data() as Record<string, unknown>)
  );
  const isSeeded = seedSnap.exists() && Boolean(seedSnap.data()?.seeded);

  return { products, isSeeded };
}

export async function createCatalogProduct(
  input: CatalogProductInput,
  userUid: string
): Promise<string> {
  const payload = normalizeProductPayload(input);

  // Prevenção de duplicados por ID do Mercado Livre ou URL canônica
  const existingSnapshot = await getDocs(query(collection(db, PRODUCTS_COLLECTION), limit(100)));
  const existingList = existingSnapshot.docs.map((d) =>
    mapDocToProduct(d.id, d.data() as Record<string, unknown>)
  );
  const duplicate = findDuplicateCatalogProduct(existingList, {
    externalId: payload.externalId,
    mercadoLivreUrl: payload.mercadoLivreUrl,
    normalizedMlUrl: payload.normalizedMlUrl,
  });

  if (duplicate) {
    throw new Error(
      `Este anúncio já está cadastrado na loja ("${duplicate.name}"). Edite o cadastro existente em vez de duplicar.`
    );
  }

  const slugBase = sanitizeProductId(
    payload.name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/\s+/g, '-')
  ).replace(/^-+|-+$/g, '');

  const docId = payload.externalId
    ? sanitizeProductId(`ml-${payload.externalId.toLowerCase()}`)
    : sanitizeProductId(`${slugBase || 'produto'}-${Date.now().toString(36)}`);
  const path = `${PRODUCTS_COLLECTION}/${docId}`;

  const existingDoc = await getDoc(doc(db, PRODUCTS_COLLECTION, docId));
  if (existingDoc.exists()) {
    throw new Error(
      `Já existe um produto cadastrado com o identificador ${payload.externalId || docId}.`
    );
  }

  try {
    await setDoc(doc(db, PRODUCTS_COLLECTION, docId), {
      ...payload,
      createdByUid: userUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCatalogProduct(
  productId: string,
  input: CatalogProductInput
): Promise<void> {
  const cleanId = sanitizeProductId(productId);
  const payload = normalizeProductPayload(input);
  const path = `${PRODUCTS_COLLECTION}/${cleanId}`;

  try {
    await updateDoc(doc(db, PRODUCTS_COLLECTION, cleanId), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCatalogProduct(productId: string): Promise<void> {
  const cleanId = sanitizeProductId(productId);
  const path = `${PRODUCTS_COLLECTION}/${cleanId}`;

  try {
    await deleteDoc(doc(db, PRODUCTS_COLLECTION, cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function importInitialShowcaseToFirestore(userUid: string): Promise<void> {
  const path = `${CATALOG_META_COLLECTION}/${SEED_DOC_ID}`;
  try {
    const existingSnap = await getDocs(query(collection(db, PRODUCTS_COLLECTION), limit(100)));
    const existingIds = new Set(existingSnap.docs.map((d) => d.id));
    const batch = writeBatch(db);
    for (const item of INITIAL_VIDROVEL_SHOWCASE) {
      const cleanId = sanitizeProductId(item.id);
      if (existingIds.has(cleanId)) continue;
      batch.set(doc(db, PRODUCTS_COLLECTION, cleanId), {
        name: item.name,
        category: item.category,
        categoryLabel: item.categoryLabel || '',
        vehicleBrand: item.vehicleBrand,
        vehicleModel: item.vehicleModel,
        vehicleYear: item.vehicleYear,
        partSide: item.partSide,
        description: item.description,
        skuCode: item.skuCode,
        externalId: item.externalId || '',
        normalizedMlUrl: item.normalizedMlUrl || '',
        specifications: item.specifications || [],
        galleryImages:
          Array.isArray(item.galleryImages) && item.galleryImages.length > 0
            ? item.galleryImages
            : item.imageUrl
            ? [item.imageUrl]
            : [],
        hasPrice: item.hasPrice,
        priceCents: item.priceCents,
        priceUpdatedAt: item.priceUpdatedAt,
        imageUrl: item.imageUrl,
        imageAlt: item.imageAlt,
        mercadoLivreUrl: item.mercadoLivreUrl,
        featured: item.featured,
        active: item.active,
        createdByUid: userUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    batch.set(doc(db, CATALOG_META_COLLECTION, SEED_DOC_ID), {
      seeded: true,
      updatedByUid: userUid,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
