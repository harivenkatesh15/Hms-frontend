import React, { useState, useContext } from 'react';
import {
    TextField, Button, Typography, Alert, Box, Paper, Avatar, CssBaseline, Link, Fade, Container
} from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';


import apiClient from '../api/axiosClient';

import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const bgImage = 'https://images.unsplash.com/photo-1551601651-2a8555f1a136?q=80&w=2000&auto=format&fit=crop';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

   const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // 🔴 CHANGE: Use apiClient.post (Cleaner URL)
            const res = await apiClient.post('/auth/login', { email, password });
            console.log("Login Success! Response Data:", res.data);

            // 1. Extract Data
            const { token, role, fullName, status, id, location } = res.data;

            // 2. Save Location to LocalStorage (Critical for Emergency Logic)
            if (location && location !== "Unknown") {
                localStorage.setItem('userLocation', location);
            } else {
                localStorage.removeItem('userLocation'); 
            }

            // 3. Create User Object
            const userData = {
                id: id,
                email: email,
                role: role,
                fullName: fullName,
                status: status,
                location: location || "Unknown"
            };

            // 4. Update Context
            login(userData, token);

            // 5. Navigate based on Role
            if (role === 'ADMIN') navigate('/admin-dashboard');
            else if (role === 'DOCTOR') navigate('/doctor-dashboard');
            else navigate('/patient/dashboard');

        } catch (err) {
            console.error("Login Error:", err);
            setError('Invalid Credentials. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Custom styles for Glassmorphism
    const glassInputStyle = {
        mb: 2,
        '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
        '& .MuiInputLabel-root.Mui-focused': { color: 'primary.light' },
        '& .MuiOutlinedInput-root': {
            '& fieldset': { borderColor: 'rgba(255,255,255,0.3)' },
            '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.5)' },
            '&.Mui-focused fieldset': { borderColor: 'primary.light' },
        },
        '& .MuiInputBase-input': { color: '#fff' },
        '& .MuiInputBase-input:-webkit-autofill': {
             WebkitBoxShadow: '0 0 0 100px rgba(255, 255, 255, 0.1) inset !important', 
             WebkitTextFillColor: '#fff !important',
             caretColor: '#fff',
             transition: 'background-color 5000s ease-in-out 0s',
        }
    };

    return (
        <Box
            component="main"
            sx={{
                height: '100vh',
                width: '100vw',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundImage: `linear-gradient(rgba(10, 25, 41, 0.7), rgba(10, 25, 41, 0.85)), url(${bgImage})`,
                backgroundRepeat: 'no-repeat',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                position: 'relative',
            }}
        >
            <CssBaseline />
            <Fade in={true} timeout={1000}>
                <Container component="main" maxWidth="sm">
                    <Paper
                        elevation={24}
                        sx={{
                            backgroundColor: 'rgba(255, 255, 255, 0.1)', 
                            backdropFilter: 'blur(15px)', 
                            borderRadius: 4,
                            border: '1px solid rgba(255, 255, 255, 0.2)',
                            boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
                            p: 4,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                        }}
                    >
                        <Avatar sx={{ m: 1, bgcolor: 'primary.main', width: 60, height: 60, boxShadow: '0px 4px 10px rgba(0,0,0,0.2)' }}>
                            <LockOutlinedIcon fontSize="large" />
                        </Avatar>
                        
                        <Typography component="h1" variant="h4" sx={{ fontWeight: 700, color: '#fff', mb: 1, textShadow: '0px 2px 4px rgba(0,0,0,0.3)' }}>
                            MedVault
                        </Typography>
                        <Typography variant="body1" sx={{ mb: 3, color: 'rgba(255,255,255,0.8)' }}>
                            Secure Portal Access
                        </Typography>

                        {error && (
                            <Alert severity="error" variant="filled" sx={{ width: '100%', mb: 3, borderRadius: 2 }}>
                                {error}
                            </Alert>
                        )}

                        <Box component="form" onSubmit={handleLogin} sx={{ mt: 1, width: '100%' }}>
                            <TextField
                                margin="normal"
                                required
                                fullWidth
                                id="email"
                                label="Email Address"
                                name="email"
                                autoComplete="email"
                                autoFocus
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                sx={glassInputStyle}
                                variant="outlined"
                            />
                            <TextField
                                margin="normal"
                                required
                                fullWidth
                                name="password"
                                label="Password"
                                type="password"
                                id="password"
                                autoComplete="current-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                sx={glassInputStyle}
                                variant="outlined"
                            />
                            
                            <Button
                                type="submit"
                                fullWidth
                                variant="contained"
                                size="large"
                                disabled={loading}
                                sx={{ 
                                    mt: 3, 
                                    mb: 2, 
                                    py: 1.5, 
                                    fontSize: '1.1rem', 
                                    fontWeight: 700, 
                                    borderRadius: 3,
                                    textTransform: 'none',
                                    boxShadow: '0 4px 14px 0 rgba(25, 118, 210, 0.39)',
                                }}
                            >
                                {loading ? "Signing In..." : "Access Account"}
                            </Button>
                            
                            <Box sx={{ mt: 2, textAlign: 'center', display: 'flex', justifyContent: 'space-between', color: 'rgba(255,255,255,0.7)' }}>
                                 <Link href="#" variant="body2" sx={{ color: 'inherit', textDecoration: 'none', '&:hover': { textDecoration: 'underline', color: 'primary.light' } }}>
                                    Forgot Password?
                                </Link>
                                <Link href="#" onClick={() => navigate('/register')} variant="body2" sx={{ color: 'primary.light', fontWeight: 600, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>
                                    Create New Account
                                </Link>
                            </Box>
                        </Box>
                    </Paper>
                     <Box sx={{ mt: 4, textAlign: 'center' }}>
                        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                            © {new Date().getFullYear()} MedVault HMS. Secure Medical Records.
                        </Typography>
                    </Box>
                </Container>
            </Fade>
        </Box>
    );
};

export default Login;