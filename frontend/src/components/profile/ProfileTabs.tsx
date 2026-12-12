import { useState } from 'react';
import { Box } from '@mui/material';
import Toggle from '../ui/Toggle';

type ProfileTabType = 'history' | 'items';

interface ProfileTabsProps {
    onChange: (tab: ProfileTabType) => void;
}

export default function ProfileTabs({ onChange }: ProfileTabsProps) {
    const [tab, setTab] = useState<ProfileTabType>('history');      

    const handleChange = (newTab: ProfileTabType | null) => {
        if (newTab !== null) {
            setTab(newTab);
            onChange(newTab);
        }
    };
    

    return (
        <Box
            sx={{
                width: "100%",
                display: 'flex',
                borderRadius: '20px',
                backgroundColor: '#ffffff',
                pb: 2,
                color: tab === 'items' ? '#ffffff' : '#000000',
                tranition: 'color 0.3s',
            }}
        >
            <Box
                sx={{
                    position: 'relative',
                    width: '100%',
                    height: 40,
                    borderRadius: '20px',
                    backgroundColor: 'white',
                    border: '2px solid #ff4646',
                    boxSizing: 'border-box',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <Toggle 
                    options={[{ key: 'history', title: 'History' }, { key: 'items', title: 'Items' }]} 
                    onChange={handleChange} 
                />
            </Box>
        </Box>
    );
}