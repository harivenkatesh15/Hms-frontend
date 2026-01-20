import React, { useState, useContext } from 'react';
import { 
    Dialog, DialogContent, DialogTitle, TextField, Button, Typography, 
    Box, Grid, MenuItem, Alert, Divider, IconButton, Fade, Slide 
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import CloseIcon from '@mui/icons-material/Close'; 

import apiClient from '../api/axiosClient';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';


const Transition = React.forwardRef(function Transition(props, ref) {
    return <Slide direction="up" ref={ref} {...props} />;
});

const CompleteProfileModal = ({ open, onClose }) => { 
    const { logout, user } = useContext(AuthContext); 
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        newPassword: '', age: '', gender: '', phoneNumber: '', address: '', emergencyContact: '',
        bloodGroup: '', weight: '', height: '', allergies: '', chronicConditions: '',
        specialization: '', registrationNumber: '', qualification: '', experienceYears: '', consultationFee: ''
    });

    const [file, setFile] = useState(null);
    const [msg, setMsg] = useState(null);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
    const handleFileChange = (e) => setFile(e.target.files[0]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMsg(null);
        
        if (!file) {
            setMsg({ type: 'error', text: 'Please upload a Government ID.' });
            return;
        }

        const cleanData = {};
        Object.keys(formData).forEach(key => {
            cleanData[key] = formData[key] === '' ? null : formData[key];
        });

        const data = new FormData();
        data.append('file', file);
        const jsonBlob = new Blob([JSON.stringify(cleanData)], { type: 'application/json' });
        data.append('data', jsonBlob);

        try {
            await apiClient.post('/user/complete-profile', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            
            setMsg({ type: 'success', text: 'Profile Submitted! Logging out...' });
            setTimeout(() => { logout(); navigate('/login'); }, 2000);

        } catch (err) {
            console.error("Upload Error:", err);
            const serverMsg = err.response?.data?.message || 'Submission failed.';
            setMsg({ type: 'error', text: serverMsg });
        }
    };

    const isDoctor = user?.role === 'DOCTOR';

  
    const glassInputStyle = {
        '& .MuiOutlinedInput-root': {
            backgroundColor: 'rgba(255, 255, 255, 0.6)',
            backdropFilter: 'blur(10px)',
            borderRadius: '12px',
            transition: 'all 0.3s ease',
            '& fieldset': { 
                borderColor: 'rgba(0, 0, 0, 0.1)',
                borderWidth: '1px'
            },
            '&:hover fieldset': { 
                borderColor: '#6366f1'
            },
            '&.Mui-focused fieldset': { 
                borderColor: '#6366f1', 
                borderWidth: '2px' 
            },
            '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.8)'
            }
        },
    
        '& input:-webkit-autofill': {
            '-webkit-box-shadow': '0 0 0 100px rgba(255, 255, 255, 0.8) inset',
            borderRadius: '12px',
        },
        '& .MuiInputBase-input': {
            color: '#1e293b', 
            fontWeight: 500
        },
        '& .MuiInputLabel-root': {
            color: '#64748b' 
        },
        '& .MuiInputLabel-root.Mui-focused': {
            color: '#6366f1',
            fontWeight: 'bold'
        },
        marginBottom: 0
    };

    return (
        <Dialog 
            open={open} 
            onClose={onClose} 
            fullWidth 
            maxWidth="md"
            TransitionComponent={Transition}
            PaperProps={{
                sx: {
                    borderRadius: 5,
                   
                    background: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(241,245,249,0.9) 100%)',
                    backdropFilter: 'blur(20px)', 
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                    border: '1px solid rgba(255,255,255,0.8)'
                }
            }}
        >
            <DialogTitle sx={{ 
                display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
                p: 4, pb: 2, borderBottom: '1px solid rgba(0,0,0,0.05)'
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ 
                        p: 1.2, borderRadius: '12px', 
                        background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                        boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)'
                    }}>
                        <VerifiedUserIcon sx={{ color: 'white' }} />
                    </Box>
                    <Box>
                        <Typography variant="h5" fontWeight="800" sx={{ color: '#1e293b', letterSpacing: -0.5 }}>
                            Complete Verification
                        </Typography>
                        <Typography variant="caption" color="text.secondary" fontWeight="500">
                            Finalize your profile to get started
                        </Typography>
                    </Box>
                </Box>
                <IconButton onClick={onClose} sx={{ color: '#94a3b8', bgcolor: 'rgba(0,0,0,0.03)' }}>
                    <CloseIcon />
                </IconButton>
            </DialogTitle>

            <DialogContent sx={{ p: 4 }}>
                {msg && (
                    <Fade in={true}>
                        <Alert severity={msg.type} sx={{ mb: 3, borderRadius: 3, fontWeight: 'bold' }}>
                            {msg.text}
                        </Alert>
                    </Fade>
                )}

                <form onSubmit={handleSubmit}>
                    
              
                    <Box sx={{ mb: 4 }}>
                        <Typography variant="caption" fontWeight="800" sx={{ color: '#94a3b8', letterSpacing: 1, mb: 1.5, display: 'block' }}>
                            ACCOUNT SECURITY
                        </Typography>
                        <TextField 
                            fullWidth label="Set New Password" name="newPassword" type="password" 
                            required onChange={handleChange} sx={glassInputStyle} 
                        />
                    </Box>

                 
                    <Box sx={{ mb: 4 }}>
                        <Typography variant="caption" fontWeight="800" sx={{ color: '#94a3b8', letterSpacing: 1, mb: 1.5, display: 'block' }}>
                            PERSONAL DETAILS
                        </Typography>
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={4}>
                                <TextField fullWidth label="Age" name="age" type="number" required onChange={handleChange} sx={glassInputStyle} />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <TextField fullWidth select label="Gender" name="gender" required onChange={handleChange} defaultValue="" sx={glassInputStyle}>
                                    <MenuItem value="Male">Male</MenuItem>
                                    <MenuItem value="Female">Female</MenuItem>
                                    <MenuItem value="Other">Other</MenuItem>
                                </TextField>
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <TextField fullWidth label="Phone" name="phoneNumber" required onChange={handleChange} sx={glassInputStyle} />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField fullWidth label="Residential Address" name="address" required onChange={handleChange} multiline rows={2} sx={glassInputStyle} />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField fullWidth label="Emergency Contact (Name & Phone)" name="emergencyContact" required onChange={handleChange} sx={glassInputStyle} />
                            </Grid>
                        </Grid>
                    </Box>

                    <Box sx={{ mb: 4 }}>
                        <Typography variant="caption" fontWeight="800" sx={{ color: '#94a3b8', letterSpacing: 1, mb: 1.5, display: 'block' }}>
                            {isDoctor ? "PROFESSIONAL CREDENTIALS" : "MEDICAL HISTORY"}
                        </Typography>
                        
                        {isDoctor ? (
                            <Grid container spacing={2}>
                                <Grid item xs={6}><TextField fullWidth label="Specialization" name="specialization" required onChange={handleChange} sx={glassInputStyle} /></Grid>
                                <Grid item xs={6}><TextField fullWidth label="Qualification" name="qualification" required onChange={handleChange} sx={glassInputStyle} /></Grid>
                                <Grid item xs={6}><TextField fullWidth label="Experience (Yrs)" name="experienceYears" type="number" required onChange={handleChange} sx={glassInputStyle} /></Grid>
                                <Grid item xs={6}><TextField fullWidth label="Fee (₹)" name="consultationFee" type="number" required onChange={handleChange} sx={glassInputStyle} /></Grid>
                                <Grid item xs={12}><TextField fullWidth label="Medical License No." name="registrationNumber" required onChange={handleChange} sx={glassInputStyle} /></Grid>
                            </Grid>
                        ) : (
                            <Grid container spacing={2}>
                                <Grid item xs={4}>
                                    <TextField fullWidth select label="Blood Group" name="bloodGroup" onChange={handleChange} defaultValue="" sx={glassInputStyle}>
                                        {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+'].map(b => <MenuItem key={b} value={b}>{b}</MenuItem>)}
                                    </TextField>
                                </Grid>
                                <Grid item xs={4}><TextField fullWidth label="Height (cm)" name="height" type="number" onChange={handleChange} sx={glassInputStyle} /></Grid>
                                <Grid item xs={4}><TextField fullWidth label="Weight (kg)" name="weight" type="number" onChange={handleChange} sx={glassInputStyle} /></Grid>
                                <Grid item xs={12}><TextField fullWidth label="Allergies" name="allergies" placeholder="Optional" onChange={handleChange} sx={glassInputStyle} /></Grid>
                                <Grid item xs={12}><TextField fullWidth label="Chronic Conditions" name="chronicConditions" placeholder="Optional" onChange={handleChange} sx={glassInputStyle} /></Grid>
                            </Grid>
                        )}
                    </Box>

                    <Box sx={{ 
                        mt: 4, mb: 4, p: 4, borderRadius: 4, 
                        border: '2px dashed #cbd5e1', 
                        bgcolor: 'rgba(255,255,255,0.5)', 
                        textAlign: 'center', transition: '0.3s',
                        '&:hover': { bgcolor: 'rgba(99, 102, 241, 0.05)', borderColor: '#6366f1' }
                    }}>
                        <Button 
                            component="label" 
                            startIcon={<CloudUploadIcon />} 
                            variant="contained" 
                            sx={{ 
                                borderRadius: 3, px: 4, py: 1, 
                                bgcolor: '#1e293b', fontWeight: 'bold', textTransform: 'none',
                                boxShadow: '0 4px 14px rgba(30, 41, 59, 0.3)',
                                '&:hover': { bgcolor: '#0f172a' }
                            }}
                        >
                            Upload Government ID
                            <input type="file" hidden onChange={handleFileChange} />
                        </Button>
                        {file ? (
                            <Typography sx={{ mt: 2, color: '#10b981', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                                <VerifiedUserIcon fontSize="small" /> {file.name}
                            </Typography>
                        ) : (
                            <Typography variant="body2" sx={{ mt: 2, color: '#64748b' }}>
                                Format: JPG, PNG, PDF (Max 5MB)
                            </Typography>
                        )}
                    </Box>

                    <Button 
                        type="submit" fullWidth variant="contained" size="large" 
                        sx={{ 
                            py: 1.8, borderRadius: 3, fontSize: '1rem', fontWeight: '800', 
                            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                            boxShadow: '0 10px 30px -10px rgba(99, 102, 241, 0.5)',
                            textTransform: 'none',
                            '&:hover': { 
                                background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                                transform: 'translateY(-2px)',
                                boxShadow: '0 15px 35px -10px rgba(99, 102, 241, 0.6)'
                            },
                            transition: 'all 0.3s ease'
                        }}
                    >
                        Complete & Verify Profile
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default CompleteProfileModal;