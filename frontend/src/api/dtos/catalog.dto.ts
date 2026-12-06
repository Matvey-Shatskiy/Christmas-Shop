export interface CatalogItemDto {
  id: string;
  title: string;
  cost: number;
  description: string;
  imageUrl?: string | null;
  leftInStock: number;
  category: string;
}

export interface CatalogItemPaginated {
  items: CatalogItemDto[];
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