import React from "react";
import { Box} from "@mui/material";
import Button from '../ui/Button';

type LoadNewItemsButtonProps = {
    onClick: () => void;
};

export default function LoadNewItemsButton({
    onClick
}: LoadNewItemsButtonProps) {
    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
                backgroundColor: "#ffffff",
                p: '28px',
                mt: '28px',
                borderRadius: "20px",
                gap: 2,
            }}>
            <Button
                type="button"
                className="ui-btn"
                onClick={onClick}
            >
                Add New Item
            </Button>
        </Box>
    );
}