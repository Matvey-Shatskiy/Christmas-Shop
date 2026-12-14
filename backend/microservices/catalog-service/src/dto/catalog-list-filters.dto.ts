export interface CatalogListFiltersDto {
    page: number,
    limit: number,
    search?: string,
    isHot?: string,
    minPrice?: number,
    maxPrice?: number,
    sortBy?: string,
    createdBy?: string,
    category?: string[],
}