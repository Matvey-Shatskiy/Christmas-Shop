import { Button } from '@mui/material';

export interface CatalogLoadButtonProps {
    isLoading: boolean;
    isError: boolean;
    pageData: any;
    currentPage: number;
    onClick: (page: number) => void;
}

export default function CatalogLoadButton({
    isLoading,
    isError,
    pageData,
    currentPage,
    onClick,
}: CatalogLoadButtonProps) {
    return (
        <Button
            variant="contained"
            disabled={
                isLoading ||
                (!isError &&
                    (!pageData || pageData.currentPage >= pageData.totalPages))
            }
            onClick={() => {
                onClick(currentPage + 1);
            }}
            sx={{
                color: '#ff4646',
                backgroundColor: '#ffffff',
                '&:hover': { backgroundColor: '#f0f0f0' },
                borderRadius: 2,
                padding: '10px 20px',
                marginBottom: 4,
            }}
        >
            {isLoading ? 'Loading...' : isError ? 'Retry loading' : 'Load More'}
        </Button>
    )
}