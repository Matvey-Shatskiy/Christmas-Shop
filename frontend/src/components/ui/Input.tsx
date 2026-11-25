import React from 'react';
import TextField, { TextFieldProps } from '@mui/material/TextField';

export interface InputProps extends Omit<TextFieldProps, 'label'> {
  label: string;
}

export default function Input({ label, fullWidth = true, ...props }: InputProps) {
  return (
    <TextField
      label={label}
      fullWidth={fullWidth}
      {...props}
    />
  );
}