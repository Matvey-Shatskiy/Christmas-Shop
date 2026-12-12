import React from "react";
import { useState } from "react";
import { Alert, Box, Typography } from "@mui/material";
import Button from '../ui/Button';
import Input from "../ui/Input";

type LoadNewItemsCheckProps = {
    password: string;
    onPasswordChange: (value: string) => void;
    onVerifyPassword: () => void;
    passwordError: string;
};

export default function LoadNewItemsCheck({
    password,
    onPasswordChange,
    onVerifyPassword,
    passwordError
}: LoadNewItemsCheckProps) {
    const [errorMessage, setErrorMessage] = useState('');

    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                marginTop: "20px",
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
                backgroundColor: "#ffffff",
                p: '28px',
                borderRadius: "20px",
                gap: 2,
            }}>
            <Typography variant="body1" sx={{ marginRight: "10px" }}>
                Enter admin password to load new items:
            </Typography>
            <Input
                label="Admin Password"
                type="password"
                value={password}
                onChange={(event) => onPasswordChange(event.target.value)}
            />

            {(errorMessage || passwordError) && (
                <Alert severity="error">{errorMessage || passwordError}</Alert>
            )}

            <Button
                type="button"
                className="ui-btn"
                onClick={
                    () => {
                        if (password.trim() === '') {
                            setErrorMessage('Please enter the admin password.');
                            return;
                        }
                        onVerifyPassword();
                    }
                }
            >
                Confirm
            </Button>
        </Box>
    );
}