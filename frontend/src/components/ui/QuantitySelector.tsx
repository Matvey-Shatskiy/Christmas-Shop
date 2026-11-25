import { TextField } from '@mui/material';

interface QuantitySelectorProps {
  value: number;
  onChange: (quantity: number) => void;
  label?: string;
  disabled?: boolean;
}

export default function QuantitySelector({
  value,
  onChange,
  label = 'Quantity',
  disabled = false,
}: QuantitySelectorProps) {
  return (
    <TextField
      type="number"
      label={label}
      size="small"
      value={value}
      disabled={disabled}
      onChange={(event) => {
        const quantity = Number(event.target.value);
        if (Number.isInteger(quantity) && quantity > 0) {
          onChange(quantity);
        }
      }}
      slotProps={{ htmlInput: { min: 1, step: 1 } }}
      sx={{ width: 110 }}
    />
  );
}
