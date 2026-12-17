export type CatalogCategorySlug =
  | 'vidros-automotivos'
  | 'para-brisas'
  | 'vidros-laterais'
  | 'vigias-traseiras'
  | 'lanternas-automotivas'
  | 'retrovisores'
  | 'colas-acessorios-instalacao'
  | 'maquinas-motores-vidro'
  | 'acessorios-automotivos';

export interface CatalogCategoryMeta {
  id: CatalogCategorySlug;
  label: string;
  shortLabel: string;
  description: string;
}

export interface CatalogProduct {
  id: string;
  name: string;
  category: CatalogCategorySlug;
  categoryLabel?: string;
  vehicleBrand: string;
  vehicleModel: string;
  vehicleYear: string;
  partSide: string;
  description: string;
  skuCode: string;
  externalId?: string;
  normalizedMlUrl?: string;
  specifications?: string[];
  galleryImages?: string[];
  hasPrice: boolean;
  priceCents: number;
  priceUpdatedAt: string;
  imageUrl: string;
  imageAlt: string;
  mercadoLivreUrl: string;
  featured: boolean;
  active: boolean;
  createdByUid?: string;
  isDefaultPreview?: boolean;
}

export interface CatalogProductInput {
  name: string;
  category: CatalogCategorySlug;
  categoryLabel?: string;
  vehicleBrand: string;
  vehicleModel: string;
  vehicleYear: string;
  partSide: string;
  description: string;
  skuCode: string;
  externalId?: string;
  normalizedMlUrl?: string;
  specifications?: string[];
  galleryImages?: string[];
  hasPrice: boolean;
  priceCents: number;
  priceUpdatedAt: string;
  imageUrl: string;
  imageAlt: string;
  mercadoLivreUrl: string;
  featured: boolean;
  active: boolean;
}
