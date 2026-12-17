import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  ImagePlus,
  Link2,
  ListChecks,
  Loader2,
  LogIn,
  LogOut,
  PackagePlus,
  Pencil,
  Plus,
  Search,
  ShieldAlert,
  Star,
  Store,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import {
  CATALOG_CATEGORIES,
  MERCADO_LIVRE_STORE_URL,
  PART_SIDE_OPTIONS,
  extractMlIdFromUrl,
  formatPriceBRL,
  getCategoryLabel,
  getProductGallery,
  hasIndividualMercadoLivreLink,
} from '../data/catalogConstants';
import { AppRoute, REAL_PHOTOS } from '../data/vidrovelData';
import { auth, googleProvider } from '../lib/firebase';
import type { MercadoLivreInspectResult } from '../lib/mercadoLivreParser';
import {
  checkAdminAccess,
  createCatalogProduct,
  deleteCatalogProduct,
  fetchAdminCatalog,
  findDuplicateCatalogProduct,
  importInitialShowcaseToFirestore,
  updateCatalogProduct,
} from '../services/catalogService';
import { CatalogCategorySlug, CatalogProduct, CatalogProductInput } from '../types/catalog';
import { processProductImageFile } from '../utils/imageProcessor';

interface AdminProductsPageProps {
  onNavigate: (route: AppRoute) => void;
  onCatalogChanged: () => Promise<void>;
}

const EMPTY_FORM: CatalogProductInput = {
  name: '',
  category: 'vidros-automotivos',
  categoryLabel: '',
  vehicleBrand: '',
  vehicleModel: '',
  vehicleYear: '',
  partSide: 'Não aplicável',
  description: '',
  skuCode: '',
  externalId: '',
  normalizedMlUrl: '',
  specifications: [],
  galleryImages: [],
  hasPrice: false,
  priceCents: 0,
  priceUpdatedAt: '',
  imageUrl: REAL_PHOTOS.estoqueVidros,
  imageAlt: '',
  mercadoLivreUrl: '',
  featured: false,
  active: true,
};

const QUICK_PHOTO_PRESETS = [
  { label: 'Estoque Vidros', url: REAL_PHOTOS.estoqueVidros },
  { label: 'Estoque Para-brisas', url: REAL_PHOTOS.estoqueParabrisas },
  { label: 'Estoque Laterais', url: REAL_PHOTOS.estoqueVidrosLaterais },
  { label: 'Estoque Máquinas', url: REAL_PHOTOS.estoqueMaquinasPecas },
  { label: 'Estoque Guarnições', url: REAL_PHOTOS.estoqueGuarnicoesQuadros },
  { label: 'Teto Hyundai', url: REAL_PHOTOS.produtoTetoHyundai },
  { label: 'Teto Kia', url: REAL_PHOTOS.produtoTetoKia },
];

export function AdminProductsPage({
  onNavigate,
  onCatalogChanged,
}: AdminProductsPageProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [isSeeded, setIsSeeded] = useState(false);
  const [loadingList, setLoadingList] = useState(false);
  const [saving, setSaving] = useState(false);
  const [importingSeed, setImportingSeed] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CatalogProductInput>(EMPTY_FORM);
  const [priceReaisInput, setPriceReaisInput] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [searchFilter, setSearchFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'todos' | CatalogCategorySlug>('todos');

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [newSpecInput, setNewSpecInput] = useState('');
  const [mlLinksText, setMlLinksText] = useState('');
  const [inspectingLinks, setInspectingLinks] = useState(false);
  const [inspectedResults, setInspectedResults] = useState<MercadoLivreInspectResult[]>([]);
  const [inspectError, setInspectError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const loadAdminItems = async () => {
    setLoadingList(true);
    try {
      const result = await fetchAdminCatalog();
      setProducts(result.products);
      setIsSeeded(result.isSeeded);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erro ao carregar produtos do Firestore.',
      });
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          const allowed = await checkAdminAccess(nextUser);
          setIsAdmin(allowed);
          if (allowed) {
            await loadAdminItems();
          }
        } catch {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
        setProducts([]);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const handleGoogleLogin = async () => {
    setAuthLoading(true);
    setFeedback(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? `Não foi possível entrar com Google: ${err.message}`
            : 'Falha ao autenticar com Google.',
      });
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setPriceReaisInput('');
    setFeedback(null);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback(null);
    try {
      const processed = await processProductImageFile(file, {
        maxWidth: 1000,
        maxHeight: 850,
        maxBytes: 120000,
        autoTrimBorders: true,
      });
      setForm((prev) => {
        const currentGallery = prev.galleryImages || [];
        const updatedGallery = [
          processed.dataUrl,
          ...currentGallery.filter((url) => url !== processed.dataUrl && url !== prev.imageUrl),
        ].slice(0, 6);
        return {
          ...prev,
          imageUrl: processed.dataUrl,
          galleryImages: updatedGallery,
          imageAlt: prev.imageAlt || prev.name || file.name.replace(/\.[^.]+$/, ''),
        };
      });
      setFeedback({
        type: 'success',
        text: processed.trimmedMargins
          ? 'Fotografia tratada: margens externas removidas e proporção preservada.'
          : 'Fotografia principal carregada e otimizada com proporção preservada.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Não foi possível processar a imagem.',
      });
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setFeedback(null);

    try {
      const existing = (form.galleryImages || []).filter(Boolean);
      const remainingSlots = Math.max(0, 6 - Math.max(existing.length, form.imageUrl ? 1 : 0));
      if (remainingSlots === 0) {
        throw new Error('Limite máximo de 6 fotos por produto atingido.');
      }

      const selectedFiles = files.slice(0, remainingSlots);
      const processedList = await Promise.all(
        selectedFiles.map((file) =>
          processProductImageFile(file, {
            maxWidth: 1000,
            maxHeight: 850,
            maxBytes: 120000,
            autoTrimBorders: true,
          })
        )
      );

      setForm((prev) => {
        const baseList = Array.isArray(prev.galleryImages) ? [...prev.galleryImages] : [];
        if (prev.imageUrl && !baseList.includes(prev.imageUrl)) {
          baseList.unshift(prev.imageUrl);
        }
        for (const item of processedList) {
          if (!baseList.includes(item.dataUrl) && baseList.length < 6) {
            baseList.push(item.dataUrl);
          }
        }
        return {
          ...prev,
          imageUrl: prev.imageUrl || baseList[0] || REAL_PHOTOS.estoqueVidros,
          galleryImages: baseList,
        };
      });

      const anyTrimmed = processedList.some((p) => p.trimmedMargins);
      setFeedback({
        type: 'success',
        text: `${processedList.length} foto(s) adicionada(s) à galeria${
          anyTrimmed ? ' com recorte automático de margens' : ''
        }.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erro ao processar fotos da galeria.',
      });
    } finally {
      if (galleryInputRef.current) {
        galleryInputRef.current.value = '';
      }
    }
  };

  const handleRemoveGalleryPhoto = (targetUrl: string) => {
    setForm((prev) => {
      const nextGallery = (prev.galleryImages || []).filter((img) => img !== targetUrl);
      const nextPrimary =
        prev.imageUrl === targetUrl
          ? nextGallery[0] || REAL_PHOTOS.estoqueVidros
          : prev.imageUrl;
      return {
        ...prev,
        imageUrl: nextPrimary,
        galleryImages: nextGallery,
      };
    });
  };

  const handlePromoteGalleryPhoto = (targetUrl: string) => {
    setForm((prev) => {
      const others = (prev.galleryImages || []).filter((img) => img !== targetUrl);
      return {
        ...prev,
        imageUrl: targetUrl,
        galleryImages: [targetUrl, ...others].slice(0, 6),
      };
    });
  };

  const handleAddSpecification = () => {
    const clean = newSpecInput.trim().slice(0, 140);
    if (!clean) return;
    setForm((prev) => {
      const current = prev.specifications || [];
      if (current.length >= 12 || current.some((s) => s.toLowerCase() === clean.toLowerCase())) {
        return prev;
      }
      return {
        ...prev,
        specifications: [...current, clean],
      };
    });
    setNewSpecInput('');
  };

  const handleRemoveSpecification = (indexToRemove: number) => {
    setForm((prev) => ({
      ...prev,
      specifications: (prev.specifications || []).filter((_, idx) => idx !== indexToRemove),
    }));
  };

  const handleInspectMercadoLivreLinks = async () => {
    setInspectError(null);
    const urls = mlLinksText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 3);

    if (urls.length === 0) {
      setInspectError('Cole pelo menos 1 link do Mercado Livre (máximo 3 por análise).');
      return;
    }

    setInspectingLinks(true);
    try {
      const responses = await Promise.all(
        urls.map(async (url) => {
          const res = await fetch('/api/mercadolivre/inspect', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ url }),
          });
          const data = (await res.json()) as MercadoLivreInspectResult & { error?: string };
          if (!res.ok) {
            throw new Error(data.error || `Falha ao inspecionar link: ${url}`);
          }
          return data;
        })
      );
      setInspectedResults(responses);
    } catch (err) {
      setInspectError(
        err instanceof Error ? err.message : 'Não foi possível analisar os links informados.'
      );
    } finally {
      setInspectingLinks(false);
    }
  };

  const applyInspectedResultToForm = (result: MercadoLivreInspectResult) => {
    setEditingId(null);
    const firstImg = result.extracted.imageUrls[0] || '';
    setForm({
      ...EMPTY_FORM,
      name: result.extracted.name || '',
      category: result.extracted.category || 'vidros-automotivos',
      vehicleBrand: result.extracted.vehicleBrand || '',
      vehicleModel: result.extracted.vehicleModel || '',
      vehicleYear: result.extracted.vehicleYear || '',
      partSide: result.extracted.partSide || 'Não aplicável',
      description: result.extracted.description || '',
      skuCode: result.extracted.skuCode || result.externalId || '',
      externalId: result.externalId || '',
      normalizedMlUrl: result.normalizedMlUrl || '',
      specifications: result.extracted.specifications || [],
      galleryImages: result.extracted.imageUrls.slice(0, 6),
      hasPrice: result.extracted.hasPrice,
      priceCents: result.extracted.priceCents,
      priceUpdatedAt: result.extracted.hasPrice ? new Date().toLocaleDateString('pt-BR') : '',
      imageUrl: firstImg || REAL_PHOTOS.estoqueVidros,
      imageAlt: result.extracted.name || '',
      mercadoLivreUrl: result.originalUrl,
      featured: false,
      active: true,
    });
    setPriceReaisInput(
      result.extracted.hasPrice && result.extracted.priceCents > 0
        ? (result.extracted.priceCents / 100).toFixed(2).replace('.', ',')
        : ''
    );
    setFeedback({
      type: result.requiresManualPhotos ? 'error' : 'success',
      text: result.requiresManualPhotos
        ? `Link ${result.externalId || result.originalUrl} carregado no formulário. Envie as fotografias originais do produto e complete os campos confirmados antes de salvar.`
        : 'Dados do anúncio carregados no formulário. Revise e salve para publicar.',
    });
  };

  const startEdit = (product: CatalogProduct) => {
    setEditingId(product.id);
    const gallery = getProductGallery(product);
    setForm({
      name: product.name,
      category: product.category,
      categoryLabel: product.categoryLabel || '',
      vehicleBrand: product.vehicleBrand,
      vehicleModel: product.vehicleModel,
      vehicleYear: product.vehicleYear,
      partSide: product.partSide || 'Não aplicável',
      description: product.description,
      skuCode: product.skuCode || '',
      externalId: product.externalId || extractMlIdFromUrl(product.mercadoLivreUrl) || '',
      normalizedMlUrl: product.normalizedMlUrl || '',
      specifications: product.specifications || [],
      galleryImages: gallery,
      hasPrice: product.hasPrice,
      priceCents: product.priceCents,
      priceUpdatedAt: product.priceUpdatedAt || '',
      imageUrl: product.imageUrl,
      imageAlt: product.imageAlt,
      mercadoLivreUrl: product.mercadoLivreUrl || '',
      featured: product.featured,
      active: product.active,
    });
    setPriceReaisInput(
      product.hasPrice && product.priceCents > 0
        ? (product.priceCents / 100).toFixed(2).replace('.', ',')
        : ''
    );
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setPriceReaisInput('');
    setNewSpecInput('');
  };

  const parsePriceToCents = (raw: string): number => {
    const normalized = raw.replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.');
    const numeric = Number.parseFloat(normalized);
    if (!Number.isFinite(numeric) || numeric <= 0) return 0;
    return Math.round(numeric * 100);
  };

  const handleSubmitProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    setSaving(true);
    setFeedback(null);

    try {
      const parsedCents = form.hasPrice ? parsePriceToCents(priceReaisInput) : 0;
      if (form.hasPrice && parsedCents <= 0) {
        throw new Error('Informe um valor válido em Reais ou desmarque a exibição de preço.');
      }

      const payload: CatalogProductInput = {
        ...form,
        hasPrice: form.hasPrice && parsedCents > 0,
        priceCents: form.hasPrice ? parsedCents : 0,
        priceUpdatedAt:
          form.hasPrice && parsedCents > 0
            ? form.priceUpdatedAt.trim() || new Date().toLocaleDateString('pt-BR')
            : '',
      };

      if (editingId) {
        await updateCatalogProduct(editingId, payload);
        setFeedback({ type: 'success', text: 'Produto atualizado na vitrine e salvo no banco.' });
      } else {
        await createCatalogProduct(payload, user.uid);
        setFeedback({ type: 'success', text: 'Novo produto cadastrado na vitrine VIDROVEL.' });
      }

      resetForm();
      await Promise.all([loadAdminItems(), onCatalogChanged()]);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erro ao salvar produto.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggle = async (
    product: CatalogProduct,
    field: 'active' | 'featured'
  ) => {
    setFeedback(null);
    try {
      await updateCatalogProduct(product.id, {
        name: product.name,
        category: product.category,
        categoryLabel: product.categoryLabel || '',
        vehicleBrand: product.vehicleBrand,
        vehicleModel: product.vehicleModel,
        vehicleYear: product.vehicleYear,
        partSide: product.partSide,
        description: product.description,
        skuCode: product.skuCode,
        externalId: product.externalId || '',
        normalizedMlUrl: product.normalizedMlUrl || '',
        specifications: product.specifications || [],
        galleryImages: getProductGallery(product),
        hasPrice: product.hasPrice,
        priceCents: product.priceCents,
        priceUpdatedAt: product.priceUpdatedAt,
        imageUrl: product.imageUrl,
        imageAlt: product.imageAlt,
        mercadoLivreUrl: product.mercadoLivreUrl,
        featured: field === 'featured' ? !product.featured : product.featured,
        active: field === 'active' ? !product.active : product.active,
      });
      await Promise.all([loadAdminItems(), onCatalogChanged()]);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erro ao atualizar status do produto.',
      });
    }
  };

  const handleDelete = async (productId: string) => {
    setFeedback(null);
    try {
      await deleteCatalogProduct(productId);
      setConfirmDeleteId(null);
      if (editingId === productId) resetForm();
      setFeedback({ type: 'success', text: 'Produto removido do catálogo.' });
      await Promise.all([loadAdminItems(), onCatalogChanged()]);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erro ao excluir produto.',
      });
    }
  };

  const handleImportSeed = async () => {
    if (!user) return;
    setImportingSeed(true);
    setFeedback(null);
    try {
      await importInitialShowcaseToFirestore(user.uid);
      setFeedback({
        type: 'success',
        text: 'Itens iniciais da VIDROVEL importados! Agora você pode editá-los ou adicionar links individuais do Mercado Livre.',
      });
      await Promise.all([loadAdminItems(), onCatalogChanged()]);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erro ao importar itens iniciais.',
      });
    } finally {
      setImportingSeed(false);
    }
  };

  const filteredList = useMemo(() => {
    const q = searchFilter.trim().toLowerCase();
    return products.filter((item) => {
      const catOk = categoryFilter === 'todos' || item.category === categoryFilter;
      const qOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.vehicleBrand.toLowerCase().includes(q) ||
        item.vehicleModel.toLowerCase().includes(q) ||
        item.skuCode.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [products, searchFilter, categoryFilter]);

  const metrics = useMemo(
    () => ({
      total: products.length,
      active: products.filter((p) => p.active).length,
      featured: products.filter((p) => p.featured).length,
      withMlLink: products.filter((p) => hasIndividualMercadoLivreLink(p.mercadoLivreUrl)).length,
    }),
    [products]
  );

  const duplicateInForm = useMemo(
    () =>
      findDuplicateCatalogProduct(
        products,
        {
          externalId: form.externalId,
          mercadoLivreUrl: form.mercadoLivreUrl,
          normalizedMlUrl: form.normalizedMlUrl,
        },
        editingId
      ),
    [products, form.externalId, form.mercadoLivreUrl, form.normalizedMlUrl, editingId]
  );

  if (!authReady) {
    return (
      <div className="min-h-[60vh] bg-zinc-50 flex items-center justify-center p-6">
        <p className="text-sm text-zinc-600">Verificando sessão administrativa...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-zinc-50 py-16 px-4">
        <div className="max-w-md mx-auto rounded-xl border border-zinc-200 bg-white p-8 space-y-6 text-center">
          <div className="space-y-2">
            <p className="text-xs font-bold text-[#C8161D] uppercase tracking-wider">
              Administração VIDROVEL
            </p>
            <h1 className="font-display text-2xl font-bold text-zinc-950">
              Painel de Gerenciamento de Produtos
            </h1>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Faça login com a conta Google autorizada da VIDROVEL para cadastrar produtos, inserir
              links individuais do Mercado Livre, atualizar preços e destacar peças na página
              inicial.
            </p>
          </div>

          {feedback && (
            <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-[#C8161D] text-left">
              {feedback.text}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              disabled={authLoading}
              onClick={handleGoogleLogin}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-[#C8161D] hover:bg-[#a61016] disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
            >
              <LogIn className="w-4 h-4 text-yellow-300" aria-hidden="true" />
              <span>{authLoading ? 'Autenticando...' : 'Entrar com Google'}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/produtos')}
              className="w-full min-h-[44px] px-5 py-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-800 text-sm font-semibold cursor-pointer"
            >
              Voltar para a Vitrine de Produtos
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="bg-zinc-50 py-16 px-4">
        <div className="max-w-lg mx-auto rounded-xl border border-zinc-200 bg-white p-8 space-y-5 text-center">
          <AlertCircle className="w-10 h-10 text-[#C8161D] mx-auto" aria-hidden="true" />
          <div className="space-y-2">
            <h1 className="font-display text-xl font-bold text-zinc-950">
              Acesso administrativo restrito
            </h1>
            <p className="text-sm text-zinc-600">
              A conta conectada (<strong className="text-zinc-900">{user.email}</strong>) não possui
              permissão de administrador para editar o catálogo da VIDROVEL.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#C8161D] text-white text-sm font-bold cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              Sair desta conta
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/produtos')}
              className="min-h-[44px] px-4 py-2.5 rounded-md border border-zinc-300 bg-white text-zinc-900 text-sm font-semibold cursor-pointer"
            >
              Ir para Produtos
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-zinc-50">
      {/* Topo Administrativo */}
      <section className="bg-[#0B0C0E] text-white py-10 border-b-4 border-[#C8161D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="text-xs font-bold text-yellow-400 uppercase tracking-wider">
              Painel Administrativo · {user.email}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              Gerenciamento de Produtos e Links Mercado Livre
            </h1>
            <p className="text-sm text-zinc-300">
              Cadastre, edite, ative/desative e vincule produtos aos anúncios oficiais sem alterar
              o código do site.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/produtos')}
              className="min-h-[42px] px-4 py-2 rounded-md bg-yellow-400 hover:bg-yellow-300 text-zinc-950 text-xs sm:text-sm font-bold cursor-pointer"
            >
              Ver Vitrine Pública
            </button>
            <a
              href={MERCADO_LIVRE_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-zinc-800 hover:bg-zinc-700 text-white text-xs sm:text-sm font-semibold"
            >
              <Store className="w-4 h-4 text-yellow-400" aria-hidden="true" />
              <span>Loja Mercado Livre</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-zinc-700 hover:bg-zinc-800 text-zinc-200 text-xs font-semibold cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </section>

      {/* Indicadores do Catálogo */}
      <section className="bg-white border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200">
            <p className="text-xs text-zinc-500">Total cadastrados</p>
            <p className="text-xl font-display font-bold font-mono-tech text-zinc-950">
              {metrics.total}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200">
            <p className="text-xs text-zinc-500">Ativos na vitrine</p>
            <p className="text-xl font-display font-bold font-mono-tech text-zinc-950">
              {metrics.active}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200">
            <p className="text-xs text-zinc-500">Destaques na Home</p>
            <p className="text-xl font-display font-bold font-mono-tech text-zinc-950">
              {metrics.featured}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200">
            <p className="text-xs text-zinc-500">Com anúncio individual ML</p>
            <p className="text-xl font-display font-bold font-mono-tech text-[#C8161D]">
              {metrics.withMlLink}
            </p>
          </div>
        </div>
      </section>

      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {feedback && (
            <div
              role="status"
              className={`rounded-lg border p-4 flex items-center gap-3 text-sm ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-[#C8161D]'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          {!isSeeded && products.length === 0 && (
            <div className="rounded-xl border border-yellow-400 bg-yellow-50 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-display text-base font-bold text-zinc-950">
                  Importar linhas iniciais da vitrine VIDROVEL para o banco?
                </h2>
                <p className="text-sm text-zinc-700">
                  Seu banco Firestore ainda não possui produtos gravados. Você pode importar os 8
                  itens iniciais com fotos reais da VIDROVEL para editá-los ou já cadastrar novos
                  produtos do zero abaixo.
                </p>
              </div>
              <button
                type="button"
                disabled={importingSeed}
                onClick={handleImportSeed}
                className="min-h-[44px] px-5 py-2.5 rounded-md bg-[#C8161D] hover:bg-[#a61016] text-white text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
              >
                {importingSeed ? 'Importando...' : 'Importar 8 itens iniciais'}
              </button>
            </div>
          )}

          {/* Importador Inteligente por Links do Mercado Livre */}
          <div className="rounded-xl border border-zinc-200 bg-white p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Link2 className="w-5 h-5 text-[#C8161D]" aria-hidden="true" />
                  <h2 className="font-display text-lg font-bold text-zinc-950">
                    Importador por Link do Mercado Livre (até 3 anúncios por vez)
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-zinc-600">
                  Resolve links curtos (meli.la), extrai o código MLB, identifica duplicados e
                  consulta os dados públicos disponíveis no anúncio.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-8 space-y-2">
                <label
                  htmlFor="ml-links-batch"
                  className="block text-xs font-semibold text-zinc-700"
                >
                  Cole até 3 links do Mercado Livre (um por linha)
                </label>
                <textarea
                  id="ml-links-batch"
                  rows={3}
                  value={mlLinksText}
                  onChange={(e) => setMlLinksText(e.target.value)}
                  placeholder={'https://meli.la/...\nhttps://produto.mercadolivre.com.br/MLB-...'}
                  className="w-full px-3 py-2 text-xs sm:text-sm font-mono-tech border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#C8161D]"
                />
              </div>
              <div className="lg:col-span-4 lg:pt-6 flex flex-col gap-2">
                <button
                  type="button"
                  disabled={inspectingLinks}
                  onClick={handleInspectMercadoLivreLinks}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#0B0C0E] hover:bg-zinc-800 disabled:opacity-60 text-white text-xs sm:text-sm font-bold cursor-pointer"
                >
                  {inspectingLinks ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-yellow-400" aria-hidden="true" />
                      <span>Analisando anúncios...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4 text-yellow-400" aria-hidden="true" />
                      <span>Analisar Links do Mercado Livre</span>
                    </>
                  )}
                </button>
                <p className="text-[11px] text-zinc-500">
                  Caso o Mercado Livre exija autenticação para texto/fotos, o sistema informa e
                  libera o envio manual de fotos sem inventar dados.
                </p>
              </div>
            </div>

            {inspectError && (
              <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-[#C8161D]">
                {inspectError}
              </div>
            )}

            {inspectedResults.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                {inspectedResults.map((res, idx) => {
                  const existingDup = findDuplicateCatalogProduct(products, {
                    externalId: res.externalId,
                    mercadoLivreUrl: res.originalUrl,
                    normalizedMlUrl: res.normalizedMlUrl,
                  });
                  return (
                    <div
                      key={`${res.originalUrl}-${idx}`}
                      className="rounded-lg border border-zinc-200 bg-zinc-50 p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-mono-tech font-bold text-zinc-900">
                            {res.externalId || 'Código não identificado'}
                          </span>
                          <span
                            className={`font-semibold ${
                              res.status === 'extracted'
                                ? 'text-emerald-700'
                                : res.status === 'partial'
                                ? 'text-amber-700'
                                : 'text-[#C8161D]'
                            }`}
                          >
                            {res.status === 'extracted'
                              ? 'Extraído'
                              : res.status === 'partial'
                              ? 'Parcial'
                              : 'Acesso restrito ML'}
                          </span>
                        </div>

                        <p className="text-[11px] text-zinc-500 break-all">{res.originalUrl}</p>

                        {res.extracted.name && (
                          <p className="text-xs font-bold text-zinc-900">{res.extracted.name}</p>
                        )}

                        {res.limitationReason && (
                          <p className="text-xs text-zinc-600 leading-relaxed">
                            {res.limitationReason}
                          </p>
                        )}

                        {existingDup && (
                          <div className="p-2 rounded bg-amber-50 border border-amber-300 text-xs text-amber-900 space-y-1">
                            <p className="font-bold">Já cadastrado no catálogo:</p>
                            <p className="truncate">{existingDup.name}</p>
                          </div>
                        )}
                      </div>

                      <div className="pt-2 border-t border-zinc-200 flex flex-wrap gap-2">
                        {existingDup ? (
                          <button
                            type="button"
                            onClick={() => startEdit(existingDup)}
                            className="w-full min-h-[38px] px-3 py-1.5 rounded-md bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
                          >
                            Editar cadastro existente
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => applyInspectedResultToForm(res)}
                            className="w-full min-h-[38px] px-3 py-1.5 rounded-md bg-[#C8161D] hover:bg-[#a61016] text-white text-xs font-bold cursor-pointer"
                          >
                            Carregar no formulário
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Formulário de Cadastro e Edição */}
            <form
              onSubmit={handleSubmitProduct}
              className="lg:col-span-5 rounded-xl border border-zinc-200 bg-white p-6 space-y-5"
            >
              <div className="flex items-center justify-between gap-3 border-b border-zinc-100 pb-4">
                <div className="flex items-center gap-2">
                  <PackagePlus className="w-5 h-5 text-[#C8161D]" aria-hidden="true" />
                  <h2 className="font-display text-lg font-bold text-zinc-950">
                    {editingId ? 'Editar Produto' : 'Cadastrar Novo Produto'}
                  </h2>
                </div>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 underline cursor-pointer"
                  >
                    Cancelar edição
                  </button>
                )}
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-zinc-700">
                    Nome completo do produto *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    maxLength={140}
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Ex.: Para-brisa Hyundai Tucson 2017 a 2021 com sensor"
                    className="w-full min-h-[42px] px-3 py-2 text-sm border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#C8161D]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-zinc-700">Categoria *</label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, category: e.target.value as CatalogCategorySlug }))
                    }
                    className="w-full min-h-[42px] px-3 py-2 text-sm border border-zinc-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#C8161D]"
                  >
                    {CATALOG_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-zinc-700">
                      Marca do veículo *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={60}
                      value={form.vehicleBrand}
                      onChange={(e) => setForm((p) => ({ ...p, vehicleBrand: e.target.value }))}
                      placeholder="Ex.: Hyundai"
                      className="w-full min-h-[42px] px-3 py-2 text-sm border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#C8161D]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-zinc-700">
                      Modelo compatível *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={form.vehicleModel}
                      onChange={(e) => setForm((p) => ({ ...p, vehicleModel: e.target.value }))}
                      placeholder="Ex.: Tucson / HB20"
                      className="w-full min-h-[42px] px-3 py-2 text-sm border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#C8161D]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-zinc-700">
                      Ano de aplicação *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={40}
                      value={form.vehicleYear}
                      onChange={(e) => setForm((p) => ({ ...p, vehicleYear: e.target.value }))}
                      placeholder="Ex.: 2018 a 2022"
                      className="w-full min-h-[42px] px-3 py-2 text-sm border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#C8161D]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-zinc-700">
                      Lado / Posição da peça
                    </label>
                    <select
                      value={form.partSide}
                      onChange={(e) => setForm((p) => ({ ...p, partSide: e.target.value }))}
                      className="w-full min-h-[42px] px-3 py-2 text-sm border border-zinc-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#C8161D]"
                    >
                      {PART_SIDE_OPTIONS.map((side) => (
                        <option key={side} value={side}>
                          {side}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-zinc-700">
                      Código / SKU (opcional)
                    </label>
                    <input
                      type="text"
                      maxLength={60}
                      value={form.skuCode}
                      onChange={(e) => setForm((p) => ({ ...p, skuCode: e.target.value }))}
                      placeholder="Ex.: MLB-12345 ou OEM"
                      className="w-full min-h-[42px] px-3 py-2 text-sm border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#C8161D]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-zinc-700">
                      ID Mercado Livre (anti-duplicidade)
                    </label>
                    <input
                      type="text"
                      maxLength={40}
                      value={form.externalId || ''}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, externalId: e.target.value.toUpperCase() }))
                      }
                      placeholder="Ex.: MLB5014349311"
                      className="w-full min-h-[42px] px-3 py-2 text-sm font-mono-tech border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#C8161D]"
                    />
                  </div>
                </div>

                {duplicateInForm && (
                  <div className="p-3 rounded-lg bg-amber-50 border border-amber-300 flex items-start gap-2.5 text-xs text-amber-950">
                    <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="space-y-1">
                      <p className="font-bold">
                        Este link/código já existe em &ldquo;{duplicateInForm.name}&rdquo;.
                      </p>
                      <button
                        type="button"
                        onClick={() => startEdit(duplicateInForm)}
                        className="font-bold underline cursor-pointer"
                      >
                        Carregar cadastro existente para editar
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-zinc-700">Descrição *</label>
                  <textarea
                    required
                    minLength={5}
                    maxLength={800}
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                    placeholder="Detalhes reais da peça, compatibilidade, vidro laminado/temperado, sensor, etc."
                    className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#C8161D]"
                  />
                </div>

                {/* Características principais (até 12 itens) */}
                <div className="space-y-2 p-3.5 rounded-lg border border-zinc-200 bg-zinc-50">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-800">
                    <ListChecks className="w-4 h-4 text-[#C8161D]" aria-hidden="true" />
                    <span>Características principais ({(form.specifications || []).length}/12)</span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={140}
                      value={newSpecInput}
                      onChange={(e) => setNewSpecInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddSpecification();
                        }
                      }}
                      placeholder="Ex.: Vidro temperado verde · Com furo de trava"
                      className="flex-1 min-h-[38px] px-3 py-1.5 text-xs border border-zinc-300 rounded-md bg-white"
                    />
                    <button
                      type="button"
                      onClick={handleAddSpecification}
                      className="min-h-[38px] px-3 py-1.5 rounded-md bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Adicionar</span>
                    </button>
                  </div>
                  {(form.specifications || []).length > 0 && (
                    <ul className="space-y-1.5 pt-1">
                      {(form.specifications || []).map((spec, idx) => (
                        <li
                          key={`form-spec-${idx}`}
                          className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded bg-white border border-zinc-200 text-xs text-zinc-800"
                        >
                          <span className="truncate">{spec}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSpecification(idx)}
                            aria-label="Remover característica"
                            className="text-zinc-400 hover:text-[#C8161D] cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-zinc-700">
                    Link individual do anúncio no Mercado Livre
                  </label>
                  <input
                    type="url"
                    maxLength={500}
                    value={form.mercadoLivreUrl}
                    onChange={(e) => {
                      const nextUrl = e.target.value;
                      const detected = extractMlIdFromUrl(nextUrl);
                      setForm((p) => ({
                        ...p,
                        mercadoLivreUrl: nextUrl,
                        externalId: p.externalId || detected,
                      }));
                    }}
                    placeholder="https://meli.la/... ou https://produto.mercadolivre.com.br/MLB-..."
                    className="w-full min-h-[42px] px-3 py-2 text-sm border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#C8161D]"
                  />
                  <p className="text-[11px] text-zinc-500">
                    Cole o link específico do produto. Se vazio, será exibido &ldquo;Consultar
                    disponibilidade no Mercado Livre&rdquo; direcionando à loja oficial.
                  </p>
                </div>

                {/* Preço Atualizado */}
                <div className="p-3.5 rounded-lg border border-zinc-200 bg-zinc-50 space-y-3">
                  <label className="flex items-center gap-2 text-xs font-semibold text-zinc-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.hasPrice}
                      onChange={(e) => setForm((p) => ({ ...p, hasPrice: e.target.checked }))}
                      className="w-4 h-4 accent-[#C8161D]"
                    />
                    <span>Exibir preço atualizado (somente se houver valor confirmado)</span>
                  </label>

                  {form.hasPrice && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-[11px] font-semibold text-zinc-600">
                          Valor (R$)
                        </label>
                        <input
                          type="text"
                          value={priceReaisInput}
                          onChange={(e) => setPriceReaisInput(e.target.value)}
                          placeholder="Ex.: 689,90"
                          className="w-full min-h-[40px] px-3 py-1.5 text-sm border border-zinc-300 rounded-md bg-white font-mono-tech"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[11px] font-semibold text-zinc-600">
                          Data de referência
                        </label>
                        <input
                          type="text"
                          maxLength={30}
                          value={form.priceUpdatedAt}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, priceUpdatedAt: e.target.value }))
                          }
                          placeholder={new Date().toLocaleDateString('pt-BR')}
                          className="w-full min-h-[40px] px-3 py-1.5 text-sm border border-zinc-300 rounded-md bg-white"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Fotografia Principal e Galeria com Tratamento Automático */}
                <div className="space-y-3">
                  <label className="block text-xs font-semibold text-zinc-700">
                    Fotografia principal e galeria (até 6 imagens com remoção automática de margens) *
                  </label>

                  <div className="aspect-[4/3] w-full rounded-lg overflow-hidden border border-zinc-200 bg-zinc-50">
                    <ResilientImage
                      src={form.imageUrl}
                      alt={form.imageAlt || form.name || 'Prévia do produto VIDROVEL'}
                      objectFit={
                        form.imageUrl.startsWith('/assets/vidrovel/produtos/') ||
                        form.imageUrl.startsWith('data:') ||
                        form.imageUrl.includes('produto-teto')
                          ? 'contain'
                          : 'cover'
                      }
                      fallbackTitle="Prévia da foto do produto"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <input
                      ref={galleryInputRef}
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleGalleryUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="min-h-[40px] inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-zinc-300 bg-zinc-50 hover:bg-zinc-100 text-xs font-semibold text-zinc-800 cursor-pointer"
                    >
                      <Upload className="w-4 h-4 text-[#C8161D]" aria-hidden="true" />
                      <span>Foto principal (auto-tratamento)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => galleryInputRef.current?.click()}
                      className="min-h-[40px] inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-zinc-300 bg-white hover:bg-zinc-100 text-xs font-semibold text-zinc-800 cursor-pointer"
                    >
                      <ImagePlus className="w-4 h-4 text-[#C8161D]" aria-hidden="true" />
                      <span>Adicionar fotos da galeria</span>
                    </button>
                  </div>

                  {(form.galleryImages || []).length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <p className="text-[11px] font-semibold text-zinc-600">
                        Imagens da galeria ({(form.galleryImages || []).length}/6):
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        {(form.galleryImages || []).map((imgUrl, idx) => {
                          const isMain = imgUrl === form.imageUrl;
                          return (
                            <div
                              key={`admin-gal-${idx}`}
                              className={`rounded-lg border p-1.5 space-y-1.5 bg-zinc-50 ${
                                isMain ? 'border-[#C8161D]' : 'border-zinc-200'
                              }`}
                            >
                              <div className="aspect-square rounded overflow-hidden bg-white">
                                <ResilientImage
                                  src={imgUrl}
                                  alt={`Foto ${idx + 1} da galeria`}
                                  objectFit="contain"
                                />
                              </div>
                              <div className="flex items-center justify-between gap-1 text-[10px]">
                                <button
                                  type="button"
                                  disabled={isMain}
                                  onClick={() => handlePromoteGalleryPhoto(imgUrl)}
                                  className={`px-1.5 py-0.5 rounded font-semibold cursor-pointer ${
                                    isMain
                                      ? 'bg-[#C8161D] text-white cursor-default'
                                      : 'bg-white border border-zinc-300 text-zinc-700 hover:bg-zinc-100'
                                  }`}
                                >
                                  {isMain ? 'Principal' : 'Usar 1ª'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveGalleryPhoto(imgUrl)}
                                  aria-label="Remover foto da galeria"
                                  className="p-0.5 text-zinc-500 hover:text-[#C8161D] cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_PHOTO_PRESETS.map((preset) => (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, imageUrl: preset.url }))}
                        className={`px-2.5 py-1.5 rounded text-[11px] font-medium border cursor-pointer ${
                          form.imageUrl === preset.url
                            ? 'border-[#C8161D] bg-red-50 text-[#C8161D]'
                            : 'border-zinc-200 bg-white text-zinc-600 hover:text-zinc-900'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-1">
                    <label className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-500">
                      <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Ou informe o caminho/URL HTTPS da imagem:</span>
                    </label>
                    <input
                      type="text"
                      value={form.imageUrl.startsWith('data:') ? '' : form.imageUrl}
                      onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
                      placeholder={
                        form.imageUrl.startsWith('data:')
                          ? 'Imagem carregada do dispositivo'
                          : 'https://... ou /assets/vidrovel/...'
                      }
                      className="w-full min-h-[38px] px-3 py-1.5 text-xs border border-zinc-300 rounded-md"
                    />
                  </div>
                </div>

                {/* Controles de visibilidade */}
                <div className="flex flex-col gap-2.5 pt-1">
                  <label className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-zinc-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.active}
                      onChange={(e) => setForm((p) => ({ ...p, active: e.target.checked }))}
                      className="w-4 h-4 accent-[#C8161D]"
                    />
                    <span>Produto ativo (visível na vitrine pública)</span>
                  </label>
                  <label className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-zinc-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                      className="w-4 h-4 accent-[#C8161D]"
                    />
                    <span>Destacar na página inicial</span>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full min-h-[46px] px-5 py-3 rounded-md bg-[#C8161D] hover:bg-[#a61016] disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
              >
                {saving
                  ? 'Salvando no banco...'
                  : editingId
                  ? 'Salvar Alterações do Produto'
                  : 'Cadastrar Produto na Vitrine'}
              </button>
            </form>

            {/* Lista de Produtos Cadastrados */}
            <div className="lg:col-span-7 space-y-4">
              <div className="rounded-xl border border-zinc-200 bg-white p-4 flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    placeholder="Filtrar cadastrados por nome, modelo ou código..."
                    className="w-full min-h-[40px] pl-9 pr-3 py-2 text-sm border border-zinc-300 rounded-md"
                  />
                </div>
                <select
                  value={categoryFilter}
                  onChange={(e) =>
                    setCategoryFilter(e.target.value as 'todos' | CatalogCategorySlug)
                  }
                  className="min-h-[40px] px-3 py-2 text-sm border border-zinc-300 rounded-md bg-white"
                >
                  <option value="todos">Todas as categorias</option>
                  {CATALOG_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              {loadingList ? (
                <div className="rounded-xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-500">
                  Carregando catálogo cadastrado...
                </div>
              ) : filteredList.length === 0 ? (
                <div className="rounded-xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-600">
                  Nenhum produto cadastrado corresponde ao filtro atual.
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredList.map((product) => {
                    const hasMl = hasIndividualMercadoLivreLink(product.mercadoLivreUrl);
                    return (
                      <article
                        key={product.id}
                        className={`rounded-xl border bg-white p-4 flex flex-col sm:flex-row gap-4 ${
                          product.active ? 'border-zinc-200' : 'border-zinc-200 opacity-75'
                        }`}
                      >
                        <div className="w-full sm:w-32 aspect-[4/3] rounded-lg overflow-hidden border border-zinc-200 shrink-0 bg-white">
                          <ResilientImage
                            src={product.imageUrl}
                            alt={product.imageAlt || product.name}
                            objectFit={
                              product.imageUrl.startsWith('/assets/vidrovel/produtos/') ||
                              product.imageUrl.startsWith('data:') ||
                              product.imageUrl.includes('produto-teto')
                                ? 'contain'
                                : 'cover'
                            }
                          />
                        </div>

                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                            <span className="font-bold text-[#C8161D]">
                              {getCategoryLabel(product.category, product.categoryLabel)}
                            </span>
                            <span aria-hidden="true" className="text-zinc-300">
                              ·
                            </span>
                            <span className={product.active ? 'text-emerald-700 font-semibold' : 'text-zinc-500'}>
                              {product.active ? 'Ativo' : 'Desativado'}
                            </span>
                            {product.featured && (
                              <>
                                <span aria-hidden="true" className="text-zinc-300">
                                  ·
                                </span>
                                <span className="text-amber-700 font-semibold">Destaque Home</span>
                              </>
                            )}
                          </div>

                          <h3 className="font-display text-base font-bold text-zinc-950 truncate">
                            {product.name}
                          </h3>

                          <p className="text-xs text-zinc-600">
                            {product.vehicleBrand} {product.vehicleModel} · {product.vehicleYear}
                            {product.skuCode ? ` · Ref. ${product.skuCode}` : ''}
                          </p>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                            <span className="font-mono-tech font-bold text-zinc-900">
                              {product.hasPrice && product.priceCents > 0
                                ? formatPriceBRL(product.priceCents)
                                : 'Sem preço fixo exibido'}
                            </span>
                            <span className={hasMl ? 'text-emerald-700 font-medium' : 'text-zinc-500'}>
                              {hasMl
                                ? 'Link individual ML configurado'
                                : 'Sem anúncio individual (usa loja oficial)'}
                            </span>
                          </div>

                          <div className="pt-2 flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => startEdit(product)}
                              className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-300 hover:bg-zinc-100 text-xs font-semibold text-zinc-800 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                              Editar
                            </button>

                            <button
                              type="button"
                              onClick={() => handleQuickToggle(product, 'active')}
                              className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-300 hover:bg-zinc-100 text-xs font-semibold text-zinc-800 cursor-pointer"
                            >
                              {product.active ? (
                                <>
                                  <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                                  Desativar
                                </>
                              ) : (
                                <>
                                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                                  Ativar
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleQuickToggle(product, 'featured')}
                              className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-semibold cursor-pointer ${
                                product.featured
                                  ? 'border-amber-400 bg-amber-50 text-amber-900'
                                  : 'border-zinc-300 hover:bg-zinc-100 text-zinc-800'
                              }`}
                            >
                              <Star className="w-3.5 h-3.5" aria-hidden="true" />
                              {product.featured ? 'Na Home' : 'Destacar'}
                            </button>

                            {hasMl && (
                              <a
                                href={product.mercadoLivreUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-yellow-400 hover:bg-yellow-300 text-zinc-950 text-xs font-bold"
                              >
                                <span>Testar anúncio</span>
                                <ExternalLink className="w-3 h-3" aria-hidden="true" />
                              </a>
                            )}

                            {confirmDeleteId === product.id ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleDelete(product.id)}
                                  className="min-h-[36px] px-3 py-1.5 rounded-md bg-[#C8161D] text-white text-xs font-bold cursor-pointer"
                                >
                                  Confirmar exclusão
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="min-h-[36px] px-2.5 py-1.5 rounded-md border border-zinc-300 text-xs text-zinc-600 cursor-pointer"
                                >
                                  Cancelar
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(product.id)}
                                className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-red-200 text-[#C8161D] hover:bg-red-50 text-xs font-semibold cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                Remover
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
