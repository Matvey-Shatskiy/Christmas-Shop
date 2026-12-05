import { Box } from '@mui/material';
import Button from './Button';

interface QuantitySelectorProps {
  value: number;
  width?: string | number;
  onChange: (quantity: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
}

export default function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 100,
  disabled = false,
  width,
}: QuantitySelectorProps) {


  return (
    <Box
      sx={{
        height: '40.5px',
        width: `${width}` || '114.6px',
        bgcolor: 'primary.main',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderRadius: '14px',
      }}
    >
      <Button
        type="button"
        variant="text"
        disabled={disabled || value <= min }
        onClick={() => onChange(value - 1)}
        sx={{ color: '#fff', minWidth: 30, p: 0 }}
      >
        −
      </Button>

      <Box sx={{ color: '#fff' }}>{value}</Box>

      <Button
        type="button"
        variant="text"
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
        sx={{ color: '#fff', minWidth: 30, p: 0 }}
      >
        +
      </Button>
    </Box>
  );
}