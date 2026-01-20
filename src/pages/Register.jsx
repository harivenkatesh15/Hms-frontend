import React, { useState } from 'react';
import { 
    TextField, Button, Typography, Box, Paper, Container, 
    ToggleButton, ToggleButtonGroup, Alert, CssBaseline, Avatar, Slide, Link, Grid
} from '@mui/material';
import PersonAddOutlinedIcon from '@mui/icons-material/PersonAddOutlined';


import apiClient from '../api/axiosClient';

import { useNavigate } from 'react-router-dom';


const bgImage = 'https://images.unsplash.com/photo-1551601651-2a8555f1a136?q=80&w=2000&auto=format&fit=crop';

const Register = () => {
  const [role, setRole] = useState('PATIENT');
  const [formData, setFormData] = useState({ fullName: '', email: '' });
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
  
      await apiClient.post('/auth/register', { ...formData, role });
      setMessage({ type: 'success', text: `Registration Successful! Please check your email for credentials.` });
      setTimeout(() => navigate('/login'), 4000);
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Registration Failed. Email might be in use or server error.' });
      setLoading(false);
    }
  };

  
  const glassInputStyle = {
    mb: 3,
    '& .MuiInputBase-input': { 
        color: '#fff',
    },
    '& .MuiInputLabel-root': { 
        color: 'rgba(255, 255, 255, 0.7)',
    },
    '& .MuiInputLabel-root.Mui-focused': { 
        color: '#90caf9', 
    },
    '& .MuiOutlinedInput-root': {
        '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' },
        '&:hover fieldset': { borderColor: 'rgba(255, 255, 255, 0.5)' },
        '&.Mui-focused fieldset': { borderColor: '#90caf9' },
    },
    '& .MuiInputBase-input:-webkit-autofill': {
        WebkitBoxShadow: '0 0 0 100px rgba(255, 255, 255, 0.1) inset',
        WebkitTextFillColor: '#fff',
        transition: 'background-color 5000s ease-in-out 0s',
    }
  };

  const toggleStyle = {
      color: 'rgba(255,255,255,0.6)',
      borderColor: 'rgba(255,255,255,0.2)',
      '&.Mui-selected': {
          color: '#fff',
          backgroundColor: 'rgba(25, 118, 210, 0.5)',
          '&:hover': { backgroundColor: 'rgba(25, 118, 210, 0.7)' },
      },
      '&:hover': { backgroundColor: 'rgba(255,255,255,0.1)' }
  };

  return (
    <Box
        sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundImage: `linear-gradient(rgba(10, 25, 41, 0.7), rgba(10, 25, 41, 0.85)), url(${bgImage})`,
            backgroundRepeat: 'no-repeat',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
        }}
    >
      <CssBaseline />
      
      <Slide direction="left" in={true} mountOnEnter unmountOnExit timeout={600}>
        <Container maxWidth="xs">
          <Paper
            elevation={24}
            sx={{
                p: 4,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                backgroundColor: 'rgba(255, 255, 255, 0.1)', 
                backdropFilter: 'blur(15px)',
                borderRadius: 4,
                border: '1px solid rgba(255, 255, 255, 0.2)',
                boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
            }}
          >
            <Avatar sx={{ m: 1, bgcolor: 'secondary.main', width: 56, height: 56, boxShadow: '0 4px 10px rgba(0,0,0,0.3)' }}>
              <PersonAddOutlinedIcon fontSize="large" />
            </Avatar>
            
            <Typography component="h1" variant="h4" sx={{ fontWeight: 700, color: '#fff', mb: 1 }}>
              Join MedVault
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', mb: 3, textAlign: 'center' }}>
                We will email you a secure system password.
            </Typography>

            {message && <Alert severity={message.type} variant="filled" sx={{ width: '100%', mb: 2, borderRadius: 2 }}>{message.text}</Alert>}

           
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', mb: 1, display: 'block', width: '100%', textAlign: 'left' }}>
                SELECT ACCOUNT TYPE
            </Typography>
            <ToggleButtonGroup
                value={role}
                exclusive
                onChange={(e, newRole) => { if(newRole) setRole(newRole); }}
                fullWidth
                sx={{ mb: 3, boxShadow: '0 4px 10px rgba(0,0,0,0.2)' }}
            >
                <ToggleButton value="PATIENT" sx={toggleStyle}>Patient</ToggleButton>
                <ToggleButton value="DOCTOR" sx={toggleStyle}>Doctor</ToggleButton>
                <ToggleButton value="ADMIN" sx={{ ...toggleStyle, color: '#ffb74d', '&.Mui-selected': { color: '#000', backgroundColor: '#ffb74d' } }}>Admin</ToggleButton>
            </ToggleButtonGroup>

            <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
              <TextField
                fullWidth
                label="Full Name"
                name="fullName"
                onChange={handleChange}
                required
                variant="outlined"
                sx={glassInputStyle}
              />
              <TextField
                fullWidth
                label="Email Address"
                name="email"
                type="email"
                onChange={handleChange}
                required
                variant="outlined"
                sx={glassInputStyle}
                helperText={<span style={{color: 'rgba(255,255,255,0.5)'}}>Your login credentials will be sent here.</span>}
              />
              
              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={loading}
                sx={{
                    mt: 2, mb: 2, py: 1.5,
                    fontSize: '1rem', fontWeight: 700, borderRadius: 3,
                    background: role === 'ADMIN' ? 'linear-gradient(45deg, #FF8E53 30%, #FE6B8B 90%)' : 'primary',
                    boxShadow: '0 4px 14px 0 rgba(0,0,0,0.4)',
                }}
              >
                {loading ? "Registering..." : `Register as ${role.charAt(0) + role.slice(1).toLowerCase()}`}
              </Button>

              <Grid container justifyContent="center">
                <Grid item>
                  <Link 
                    component="button" 
                    variant="body2" 
                    onClick={() => navigate('/login')}
                    sx={{ color: '#90caf9', textDecoration: 'none', fontWeight: 600, '&:hover': { textDecoration: 'underline' } }}
                  >
                    Already have an account? Sign In
                  </Link>
                </Grid>
              </Grid>
            </Box>
          </Paper>
        </Container>
      </Slide>
    </Box>
  );
};

export default Register;