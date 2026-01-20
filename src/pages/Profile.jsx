import React, { useState, useEffect, useContext, useCallback } from 'react';
import { 
    Box, TextField, Button, Typography, Paper, Grid, MenuItem, 
    Avatar, Divider, CircularProgress, Stack, Chip,
    Dialog, DialogContent, DialogActions, Slide, Zoom
} from '@mui/material';

// --- ICONS ---
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import SaveIcon from '@mui/icons-material/Save';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import CancelIcon from '@mui/icons-material/Cancel';
import BadgeIcon from '@mui/icons-material/Badge';
import PhoneIcon from '@mui/icons-material/Phone';
import HomeIcon from '@mui/icons-material/Home';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital'; 
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import { 
    CheckCircleOutline, ErrorOutline, WarningAmberRounded, InfoOutlined 
} from '@mui/icons-material';

import apiClient from '../api/axiosClient';
import { AuthContext } from '../context/AuthContext';

// Animation for Modal
const Transition = React.forwardRef(function Transition(props, ref) {
    return <Slide direction="up" ref={ref} {...props} />;
});

const Profile = () => {
    const { user } = useContext(AuthContext); 
    const [loading, setLoading] = useState(true);
    const [file, setFile] = useState(null);
    const [savedDocPath, setSavedDocPath] = useState(null);
    const [isEditing, setIsEditing] = useState(false);


    const [popup, setPopup] = useState({ open: false, title: '', msg: '', severity: 'success' });

    const [formData, setFormData] = useState({
        newPassword: '', 
        age: '', gender: '', phoneNumber: '', address: '', emergencyContact: '',
        bloodGroup: '', weight: '', height: '', allergies: '', chronicConditions: '',
        specialization: '', registrationNumber: '', qualification: '', experienceYears: '', consultationFee: ''
    });

    // --- HELPER TO SHOW MODAL POPUP ---
    const showPopup = (title, msg, severity = 'success') => {
        setPopup({ open: true, title, msg, severity });
    };

    const closePopup = () => {
        setPopup({ ...popup, open: false });
    };

    const getPopupIcon = () => {
        switch(popup.severity) {
            case 'success': return <CheckCircleOutline sx={{ fontSize: 60, color: '#10b981' }} />;
            case 'error': return <ErrorOutline sx={{ fontSize: 60, color: '#ef4444' }} />;
            case 'warning': return <WarningAmberRounded sx={{ fontSize: 60, color: '#f59e0b' }} />;
            default: return <InfoOutlined sx={{ fontSize: 60, color: '#3b82f6' }} />;
        }
    };

    // 1️⃣ REUSABLE FETCH FUNCTION
    const fetchProfileData = useCallback(async () => {
        try {
            const res = await apiClient.get('/user/profile');
            const u = res.data;
            
            setSavedDocPath(u.govtIdImagePath || null); 
            
            setFormData({
                newPassword: '', 
                age: u.age || '', gender: u.gender || '', phoneNumber: u.phoneNumber || '',
                address: u.address || '', emergencyContact: u.emergencyContact || '',
                bloodGroup: u.bloodGroup || '', weight: u.weight || '', height: u.height || '',
                allergies: u.allergies || '', chronicConditions: u.chronicConditions || '',
                specialization: u.specialization || '', registrationNumber: u.registrationNumber || '',
                qualification: u.qualification || '', experienceYears: u.experienceYears || '',
                consultationFee: u.consultationFee || ''
            });
        } catch (err) {
            console.error(err);
            showPopup("Load Error", "Failed to load profile data. Please refresh.", "error");
        } finally {
            setLoading(false);
        }
    }, []);

    // 2️⃣ INITIAL LOAD
    useEffect(() => {
        fetchProfileData();
    }, [fetchProfileData]);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
    
    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleViewDoc = () => {
        if (savedDocPath) {
            const fileName = savedDocPath.split(/[/\\]/).pop();
            const baseUrl = import.meta.env.VITE_API_BASE_URL.replace('/api', ''); 
            const fileUrl = `${baseUrl}/uploads/${fileName}?t=${new Date().getTime()}`;
            window.open(fileUrl, '_blank');
        } else {
            showPopup("No Document", "You haven't uploaded an ID proof yet.", "warning");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const cleanData = {};
        Object.keys(formData).forEach(key => {
            cleanData[key] = formData[key] === '' ? null : formData[key];
        });

        const data = new FormData();
        if (file) data.append('file', file);
        const jsonBlob = new Blob([JSON.stringify(cleanData)], { type: 'application/json' });
        data.append('data', jsonBlob);

        try {
            await apiClient.post('/user/complete-profile', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            
            // ✅ POPUP: Success
            showPopup("Profile Updated", "Your information has been saved successfully.", "success");
            
            setIsEditing(false); 
            setFile(null); 
            setLoading(true); 
            await fetchProfileData(); 

        } catch (err) {
            // ❌ POPUP: Error
            showPopup("Update Failed", "Could not save changes. Please try again.", "error");
            setLoading(false);
        }
    };

    const isDoctor = user?.role === 'DOCTOR';

    return (
        <Box sx={{ 
            bgcolor: 'background.default', 
            minHeight: '100%', 
            p: 4, 
            width: '100%'
        }}>
            {/* Header */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Typography variant="h4" fontWeight="900" sx={{ color: 'primary.main', letterSpacing: -1 }}>
                        My Profile
                    </Typography>
                </Box>

                <Button 
                    disabled={loading}
                    variant={isEditing ? "outlined" : "contained"} 
                    color={isEditing ? "error" : "primary"}
                    startIcon={isEditing ? <CancelIcon /> : <EditIcon />}
                    onClick={() => setIsEditing(!isEditing)}
                    sx={{ borderRadius: 3, px: 3, fontWeight: 'bold' }}
                >
                    {isEditing ? "Cancel Editing" : "Edit Profile"}
                </Button>
            </Box>

            {/* Loading Spinner */}
            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
                    <CircularProgress />
                </Box>
            ) : (
                // --- NORMAL CONTENT ---
                !isEditing ? (
                    <Grid container spacing={3}>
                        {/* 1. Identity Card */}
                        <Grid item xs={12} md={4}>
                            <Paper sx={{ p: 4, borderRadius: 4, textAlign: 'center', height: '100%', position: 'relative', overflow: 'hidden' }}>
                                <Box sx={{ 
                                    position: 'absolute', top: 0, left: 0, right: 0, height: 100, 
                                    background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)' 
                                }} />
                                <Avatar sx={{ 
                                    width: 100, height: 100, bgcolor: 'white', color: 'primary.main', 
                                    border: '4px solid white', margin: '40px auto 16px', boxShadow: 3
                                }}>
                                    <AccountCircleIcon sx={{ fontSize: 60 }} />
                                </Avatar>
                                <Typography variant="h5" fontWeight="900">{user?.fullName}</Typography>
                                <Typography variant="caption" sx={{ letterSpacing: 1, textTransform: 'uppercase', color: 'text.secondary', display: 'block', mb: 2 }}>
                                    {user?.role} ACCOUNT
                                </Typography>
                                <Divider sx={{ my: 2 }} />
                                <Stack spacing={2} sx={{ textAlign: 'left', px: 2 }}>
                                    <Box display="flex" alignItems="center" gap={2}><BadgeIcon color="action" /> <Typography><strong>Age:</strong> {formData.age || "N/A"}</Typography></Box>
                                    <Box display="flex" alignItems="center" gap={2}><AccountCircleIcon color="action" /> <Typography><strong>Gender:</strong> {formData.gender || "N/A"}</Typography></Box>
                                    <Box display="flex" alignItems="center" gap={2}><PhoneIcon color="action" /> <Typography><strong>Phone:</strong> {formData.phoneNumber || "N/A"}</Typography></Box>
                                </Stack>
                            </Paper>
                        </Grid>

                        {/* 2. Detailed Info Cards */}
                        <Grid item xs={12} md={8}>
                            <Stack spacing={3}>
                                <Paper sx={{ p: 3, borderRadius: 4 }}>
                                    <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><HomeIcon color="primary"/> Contact Information</Typography>
                                    <Divider sx={{ mb: 2 }} />
                                    <Grid container spacing={2}>
                                        <Grid item xs={12} sm={6}><Typography variant="caption" color="text.secondary">Address</Typography><Typography fontWeight="500">{formData.address || "Not Provided"}</Typography></Grid>
                                        <Grid item xs={12} sm={6}>
                                            <Typography variant="caption" color="text.secondary">Emergency Contact</Typography>
                                            <Typography fontWeight="500" sx={{ color: 'error.main', display: 'flex', alignItems: 'center', gap: 0.5 }}><LocalHospitalIcon fontSize="small"/> {formData.emergencyContact || "Not Provided"}</Typography>
                                        </Grid>
                                    </Grid>
                                </Paper>

                                {isDoctor && (
                                    <Paper sx={{ p: 3, borderRadius: 4, bgcolor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                                        <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><MedicalServicesIcon color="primary"/> Professional Profile</Typography>
                                        <Divider sx={{ mb: 2 }} />
                                        <Grid container spacing={2}>
                                            <Grid item xs={6} md={4}><Typography variant="caption" color="text.secondary">Specialization</Typography><Chip label={formData.specialization || "N/A"} size="small" color="primary" variant="outlined" sx={{ fontWeight: 'bold' }} /></Grid>
                                            <Grid item xs={6} md={4}><Typography variant="caption" color="text.secondary">Qualification</Typography><Typography fontWeight="bold">{formData.qualification || "N/A"}</Typography></Grid>
                                            <Grid item xs={6} md={4}><Typography variant="caption" color="text.secondary">Experience</Typography><Typography fontWeight="bold">{formData.experienceYears ? `${formData.experienceYears} Years` : "N/A"}</Typography></Grid>
                                            <Grid item xs={6} md={4}><Typography variant="caption" color="text.secondary">Consultation Fee</Typography><Typography fontWeight="bold" color="success.main">₹ {formData.consultationFee || "0"}</Typography></Grid>
                                            <Grid item xs={12} md={8}><Typography variant="caption" color="text.secondary">Registration / License No.</Typography><Typography fontWeight="bold">{formData.registrationNumber || "N/A"}</Typography></Grid>
                                        </Grid>
                                    </Paper>
                                )}

                                <Paper sx={{ p: 3, borderRadius: 4, bgcolor: '#f0fdf4', border: '1px dashed #22c55e' }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Box>
                                            <Typography variant="subtitle1" fontWeight="bold" color="success.dark">Identity Verification</Typography>
                                            <Typography variant="caption" color="success.dark">Government ID Proof</Typography>
                                        </Box>
                                        {savedDocPath ? (
                                            <Button variant="contained" color="success" size="small" startIcon={<VisibilityIcon />} onClick={handleViewDoc}>View Document</Button>
                                        ) : (
                                            <Chip label="Not Uploaded" color="error" size="small" />
                                        )}
                                    </Box>
                                </Paper>
                            </Stack>
                        </Grid>
                    </Grid>
                ) : (
                    // ✏️ EDIT MODE
                    <Paper sx={{ p: 4, borderRadius: 4, maxWidth: 900, mx: 'auto' }}>
                        <form onSubmit={handleSubmit}>
                            <Typography variant="h6" sx={{ color: 'primary.main', fontWeight: 'bold' }}>Edit Personal Details</Typography>
                            <Divider sx={{ mb: 3, mt: 1 }} />
                            <Grid container spacing={3}>
                                <Grid item xs={12} sm={4}><TextField fullWidth label="Age" name="age" type="number" value={formData.age} onChange={handleChange} /></Grid>
                                <Grid item xs={12} sm={4}><TextField fullWidth select label="Gender" name="gender" value={formData.gender} onChange={handleChange} defaultValue=""><MenuItem value="Male">Male</MenuItem><MenuItem value="Female">Female</MenuItem></TextField></Grid>
                                <Grid item xs={12} sm={4}><TextField fullWidth label="Phone" name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} /></Grid>
                                <Grid item xs={12}><TextField fullWidth label="Address" name="address" value={formData.address} onChange={handleChange} multiline rows={2} /></Grid>
                                <Grid item xs={12}><TextField fullWidth label="Emergency Contact (Name & Phone)" name="emergencyContact" value={formData.emergencyContact} onChange={handleChange} /></Grid>
                            </Grid>
                            {isDoctor && (
                                <>
                                    <Typography variant="h6" sx={{ mt: 5, color: 'primary.main', fontWeight: 'bold' }}>Edit Professional Info</Typography>
                                    <Divider sx={{ mb: 3, mt: 1 }} />
                                    <Grid container spacing={3}>
                                        <Grid item xs={6}><TextField fullWidth label="Specialization" name="specialization" value={formData.specialization} onChange={handleChange} /></Grid>
                                        <Grid item xs={6}><TextField fullWidth label="Qualification" name="qualification" value={formData.qualification} onChange={handleChange} /></Grid>
                                        <Grid item xs={6}><TextField fullWidth label="Experience (Years)" name="experienceYears" type="number" value={formData.experienceYears} onChange={handleChange} /></Grid>
                                        <Grid item xs={6}><TextField fullWidth label="Consultation Fee (₹)" name="consultationFee" type="number" value={formData.consultationFee} onChange={handleChange} /></Grid>
                                        <Grid item xs={12}><TextField fullWidth label="Medical License Number" name="registrationNumber" value={formData.registrationNumber} onChange={handleChange} /></Grid>
                                    </Grid>
                                </>
                            )}
                            <Box sx={{ mt: 5, p: 3, bgcolor: '#f9f9f9', borderRadius: 3, border: '2px dashed #e2e8f0', textAlign: 'center' }}>
                                <CloudUploadIcon sx={{ fontSize: 40, color: 'text.secondary', mb: 1 }} />
                                <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 'bold' }}>Update ID Document</Typography>
                                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2 }}>
                                    <Button component="label" variant="outlined" size="small">{file ? "Change File" : "Choose File"}<input type="file" hidden onChange={handleFileChange} /></Button>
                                    {file && <Typography component="span" sx={{ color: 'success.main', fontWeight: 'bold' }}>{file.name}</Typography>}
                                </Box>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 4 }}>
                                <Button variant="text" color="inherit" onClick={() => setIsEditing(false)}>Cancel</Button>
                                <Button type="submit" variant="contained" size="large" startIcon={<SaveIcon />} sx={{ px: 4, borderRadius: 3 }}>Save Changes</Button>
                            </Box>
                        </form>
                    </Paper>
                )
            )}

            {/* 🔴 CENTRAL STATUS MODAL */}
            <Dialog 
                open={popup.open} 
                onClose={closePopup}
                TransitionComponent={Transition}
                PaperProps={{ sx: { borderRadius: 4, minWidth: 320, textAlign: 'center', p: 1 } }}
            >
                <DialogContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, pt: 4 }}>
                    <Zoom in={popup.open} style={{ transitionDelay: '100ms' }}>
                        <Box sx={{ 
                            width: 80, height: 80, borderRadius: '50%', 
                            bgcolor: `${popup.severity === 'success' ? '#dcfce7' : popup.severity === 'error' ? '#fee2e2' : '#fef3c7'}`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                            {getPopupIcon()}
                        </Box>
                    </Zoom>

                    <Box>
                        <Typography variant="h5" fontWeight="800" gutterBottom>{popup.title}</Typography>
                        <Typography color="text.secondary">{popup.msg}</Typography>
                    </Box>
                </DialogContent>

                <DialogActions sx={{ justifyContent: 'center', pb: 3 }}>
                    <Button 
                        variant="contained" 
                        onClick={closePopup}
                        sx={{ 
                            borderRadius: 3, px: 4, py: 1, fontWeight: 'bold',
                            bgcolor: popup.severity === 'error' ? '#ef4444' : '#1e293b',
                            '&:hover': { bgcolor: popup.severity === 'error' ? '#dc2626' : '#334155' }
                        }}
                    >
                        OK, Got it
                    </Button>
                </DialogActions>
            </Dialog>

        </Box>
    );
};

export default Profile;