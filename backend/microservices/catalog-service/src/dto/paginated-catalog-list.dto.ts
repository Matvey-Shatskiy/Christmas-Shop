import { Catalog } from "../catalog/catalog.entity";

export interface PaginatedCatalogListDto {
    items: Partial<Catalog>[];
    totalItems: number;
    totalPages: number;
    currentPage: number;
}