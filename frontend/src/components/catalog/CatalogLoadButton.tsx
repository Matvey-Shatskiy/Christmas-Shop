import { Box, Button } from '@mui/material';

export interface CatalogLoadButtonProps {
    style?: string;
    isLoading: boolean;
    isError: boolean;
    pageData?: any;
    currentPage: number;
    onClick: (page: number) => void;
}

export default function CatalogLoadButton({
    style,
    isLoading,
    isError,
    pageData,
    currentPage,
    onClick,
}: CatalogLoadButtonProps) {
    const isDisplay = !pageData || pageData.currentPage === pageData.totalPages ? 'none' : 'flex';
    return (
        <Box
            sx={{
                width: '100%',
                display: isDisplay,
                justifyContent: 'center',
                mt: 2
            }}>
            <Button
                variant="contained"
                onClick={() => {
                    onClick(currentPage + 1);
                }}
                sx={{
                    color: style === 'profilePage' ? '#ffffff' : '#ff4646',
                    backgroundColor: style === 'profilePage' ? '#ff4646' : '#ffffff',
                    '&:hover': { backgroundColor: style === 'profilePage' ? '#e03c3c' : '#f0f0f0' },
                    borderRadius: 2,
                    padding: '10px 20px',
                    marginBottom: style === 'profilePage' ? '0px' : 4,
                }}
            >
                {isLoading ? 'Loading...' : isError ? 'Retry loading' : 'Load More'}
            </Button>
        </Box>
    )
}