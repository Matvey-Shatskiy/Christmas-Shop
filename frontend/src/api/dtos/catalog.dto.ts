export interface FullCatalogItem {
  id: string;
  title: string;
  cost: number;
  description: string;
  imageUrl?: string | null;
  leftInStock: number;
}

export interface PreviewCatalogItem {
  id: string;
  title: string;
  cost: number;
  imageUrl?: string | null;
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