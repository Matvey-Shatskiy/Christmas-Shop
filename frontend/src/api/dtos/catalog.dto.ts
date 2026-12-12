export interface CatalogItemDto {
  id: string;
  title: string;
  cost: number;
  description: string;
  imageUrl?: string;
  quantity: number;
  category: string;
  createdBy: string;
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
  quantity: number;
  category: string;
  createdBy: string | null;
}

export interface UpdateCatalogItemDto {
  id: string; 
  title: string;
  cost: number;
  description: string;
  imageUrl?: string;
  quantity: number;
  category: string; 
}

export interface CatalogItemsByIdsDto {
  ids: string[];
}