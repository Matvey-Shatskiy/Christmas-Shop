export interface FullCatalogItem {
  id: string;
  title: string;
  cost: number;
  description: string;
  imageUrl?: string | null;
  leftInStock: number;
  category: string;
}

export interface PreviewCatalogItem {
  id: string;
  title: string;
  cost: number;
  imageUrl?: string | null;
  leftInStock: number;
  category: string;
}

export interface PreviewCatalogItemPaginated {
  items: PreviewCatalogItem[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
}

export interface CreateCatalogItemDto {
  title: string;
  cost: number;
  description: string;
  imageUrl?: string;
  leftInStock: number;
}

export interface CatalogItemsByIdsDto {
  ids: string[];
}