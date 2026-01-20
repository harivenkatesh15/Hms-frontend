import React from 'react';
import { Box, useTheme } from '@mui/material';

const PageContainer = ({ children }) => {
    const theme = useTheme();


    const lightGradient = 'linear-gradient(135deg, #f0f4f8 0%, #d9e2ec 100%)'; 
    const darkGradient = 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)'; 

    return (
        <Box 
            sx={{ 
                display: 'flex', 
                minHeight: '100vh', 
                background: theme.palette.mode === 'dark' ? darkGradient : lightGradient,
                color: 'text.primary',
                transition: 'background 0.3s ease'
            }}
        >
            {children}
        </Box>
    );
};

export default PageContainer;