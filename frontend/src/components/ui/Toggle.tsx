import { useState } from 'react';
import { Box, ToggleButton, ToggleButtonGroup } from '@mui/material';

interface ToggleOption<T extends string> {
    key: T;
    title: string;
}

interface ToggleProps<T extends string> {
    options: ToggleOption<T>[];
    onChange: (option: T) => void;
}

export default function Toggle<T extends string>({
    options,
    onChange,
}: ToggleProps<T>) {
    const [value, setValue] = useState<T>(options[0].key);

    const handleChange = (
        _: React.MouseEvent<HTMLElement>,
        newValue: T | null,
    ) => {
        if (newValue !== null) {
            setValue(newValue);
            onChange(newValue);
        }
    };

    if (options.length !== 2) {
        console.error('Toggle component expects exactly 2 options.');
        return null;
    }

    return (
        <>
            <Box
                sx={{
                    position: 'absolute',
                    inset: '0 auto 0 0',
                    width: '50%',
                    borderRadius: '20px',
                    backgroundColor: '#ff4646',
                    transform: value === options[1].key ? 'translateX(100%)' : 'translateX(0)',
                    transition: 'transform 250ms ease',
                    border: 0,
                    height: 38,
                    margin: 0,
                }}
            />

            <ToggleButtonGroup
                exclusive
                fullWidth
                value={value}
                onChange={handleChange}
                sx={{
                    position: 'relative',
                    height: '100%',
                    borderRadius: '20px !important',
                }}
            >
                <ToggleButton
                    value={options[0].key}
                    sx={{
                        color: value == options[0].key ? 'white' : 'red',
                        border: 'none !important',
                        '&.Mui-selected, &.Mui-selected:hover, &:hover': {
                            backgroundColor: 'transparent',
                            color: value == options[0].key ? 'white' : 'red',
                        },
                    }}
                >
                    {options[0].title}
                </ToggleButton>

                <ToggleButton
                    value={options[1].key}
                    sx={{
                        color: value === options[1].key ? 'white' : 'red',
                        border: 'none !important',
                        '&.Mui-selected, &.Mui-selected:hover, &:hover': {
                            backgroundColor: 'transparent',
                            color: value === options[1].key ? 'white' : 'red',
                        },
                    }}
                >
                    {options[1].title}
                </ToggleButton>
            </ToggleButtonGroup>
        </>
    );
}