import React from 'react';
import MuiButton, { ButtonProps } from '@mui/material/Button';

export type AppButtonProps = ButtonProps;

export default function Button(props: AppButtonProps) {
  return (
    <MuiButton
      variant="contained"
      fullWidth
      {...props}
    />
  );
}