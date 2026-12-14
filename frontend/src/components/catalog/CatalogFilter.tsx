import { Box, Checkbox, MenuItem, TextField, Typography } from '@mui/material';
import CategoryChips from '../ui/CategoryChips';

export type CatalogSortOption =
    | 'default'
    | 'price-asc'
    | 'price-desc'
    | 'title-asc'
    | 'title-desc'
    | 'createdAt-asc'
    | 'createdAt-desc';

export interface CatalogFilterValues {
    isHot: boolean;
    search: string;
    minPrice: number;
    maxPrice: number;
    sortBy: CatalogSortOption;
    category: string[];
    createdBy?: string;
}

interface CatalogFiltersProps {
    value: CatalogFilterValues;
    margin?: string;
    width?: string;
    onChange: (filters: CatalogFilterValues) => void;
}

const defaultFilters: CatalogFilterValues = {
    isHot: false,
    search: '',
    minPrice: 0,
    maxPrice: 2000,
    sortBy: 'default',
    category: [],
};

export default function CatalogFilter({
    value,
    margin,
    width,
    onChange,
}: CatalogFiltersProps) {

    const update = (changes: Partial<CatalogFilterValues>) => {
        onChange({ ...value, ...changes });
    };

    const categoryOptions = [
        'Electronics',
        'Office Supplies',
        'Home & Kitchen',
        'Sports & Outdoors',
        'Books & Study Materials'
    ];

    const handlePriceChange = (
        field: 'minPrice' | 'maxPrice',
        inputValue: string,
    ) => {
        if (inputValue === '') {
            update({ [field]: null });
            return;
        }

        const price = Number(inputValue);

        if (Number.isFinite(price) && price >= 0) {
            update({ [field]: price });
        }
    };

    return (
        <Box
            sx={{
                backgroundColor: 'white',
                borderRadius: 2,
                width: width || '350px',
                height: '100%',
                maxHeight: 585,
                p: 2,
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                margin: margin || "32px 0px 0px 24px",
            }}
        >
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {categoryOptions.map((category) => (
                    <CategoryChips
                        key={category}
                        label={category}
                        isSelected={value.category.includes(category)}
                        onClick={() => {
                            const isSelected = value.category.includes(category);
                            if (!isSelected) {
                                update({ category: [...value.category, category] });
                            } else {
                                update({
                                    category: value.category.filter((c) => c !== category),
                                });
                            }
                        }}
                    />
                ))}
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row' }}>
                <Checkbox
                    checked={value.isHot ? true : false}
                    onChange={() => {
                        update({ isHot: value.isHot ? false : true })
                        console.log(value.isHot)
                    }}
                    color="primary"
                />
                <Box
                    sx={{
                        marginLeft: '-5px',
                        width: '20px',
                        height: '20px',
                    }}
                >
                    <img src="/images/fire.svg" style={{ width: '100%', height: '100%' }} />
                </Box>
                <Typography variant="body2" color="primary" sx={{ fontWeight: 700 }}>
                    Hot!
                </Typography>
            </Box>

            <TextField
                label="Search products"
                value={value.search}
                onChange={(event) => update({ search: event.target.value })}
                fullWidth
                sx={{

                }}
            />

            <TextField
                label="Min price"
                type="number"
                value={value.minPrice ?? ''}
                onChange={(event) =>
                    handlePriceChange('minPrice', event.target.value)
                }
                slotProps={{
                    htmlInput: {
                        min: 0,
                        step: 1
                    }
                }}
            />

            <TextField
                label="Max price"
                type="number"
                value={value.maxPrice ?? ''}
                onChange={(event) =>
                    handlePriceChange('maxPrice', event.target.value)
                }
                slotProps={{
                    htmlInput: {
                        min: 0,
                        step: 1
                    }
                }}
            />

            <TextField
                select
                label="Sort by"
                value={value.sortBy}
                onChange={(event) => {
                    const sortBy = event.target.value;

                    if (
                        sortBy === 'default' ||
                        sortBy === 'price-asc' ||
                        sortBy === 'price-desc' ||
                        sortBy === 'title-asc' ||
                        sortBy === 'title-desc' ||
                        sortBy === 'createdAt-asc' ||
                        sortBy === 'createdAt-desc'
                    ) {
                        update({ sortBy });
                    }
                }}
            >
                <MenuItem value="default">Default</MenuItem>
                <MenuItem value="price-asc">Price: Low to High</MenuItem>
                <MenuItem value="price-desc">Price: High to Low</MenuItem>
                <MenuItem value="title-asc">Title: A to Z</MenuItem>
                <MenuItem value="title-desc">Title: Z to A</MenuItem>
                <MenuItem value="createdAt-asc">Oldest First</MenuItem>
                <MenuItem value="createdAt-desc">Newest First</MenuItem>
            </TextField>

            <Box
                component="button"
                type="button"
                onClick={() => onChange(defaultFilters)}
                sx={{
                    gridColumn: { xs: '1 / -1', sm: 'auto' },
                    border: 0,
                    borderRadius: 2,
                    px: 2,
                    py: 1,
                    bgcolor: 'grey.200',
                    color: 'text.primary',
                    cursor: 'pointer',
                    font: 'inherit',
                }}
            >
                Clear filters
            </Box>
        </Box>
    );
}
