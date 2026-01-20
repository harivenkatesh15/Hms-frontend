import React, { useState, useEffect, useContext } from 'react';
import { 
    Box, Typography, Paper, Grid, Button, Chip, TextField, Dialog, 
    DialogTitle, DialogContent, DialogActions, Select, MenuItem, 
    FormControl, InputLabel, CircularProgress, Tabs, Tab,
    Avatar, Stack, Fade, Autocomplete, Slide, Zoom
} from '@mui/material';
import { 
    EmergencyShare, AddAlert, CheckCircle, Warning, LocationOn, 
    LocalHospital, AccessTime, Phone, History,
    CheckCircleOutline, ErrorOutline, WarningAmberRounded, InfoOutlined
} from '@mui/icons-material';

import apiClient from '../../api/axiosClient';
import { AuthContext } from '../../context/AuthContext';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

const themeColors = {
    emergency: '#ef4444',
    warning: '#f59e0b',
    success: '#10b981',
    dark: '#1e293b',
    light: '#f8fafc'
};

// PREDEFINED LOCATIONS
const defaultLocations = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana",
    "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
    "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana",
    "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Delhi", "Mumbai", "Chennai", "Bangalore", 
    "Hyderabad", "Kolkata", "Pune", "Coimbatore"
];

// Animation for Modal
const Transition = React.forwardRef(function Transition(props, ref) {
    return <Slide direction="up" ref={ref} {...props} />;
});

const PatientEmergency = () => {
    const { user } = useContext(AuthContext);
    
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openModal, setOpenModal] = useState(false);
    const [tabValue, setTabValue] = useState(0);
    
    // 🔴 POPUP STATE
    const [popup, setPopup] = useState({ open: false, title: '', msg: '', severity: 'success' });
    
    const [formData, setFormData] = useState({ description: '', urgency: 'HIGH', location: '', notes: '' });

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

    const fetchRequests = async () => {
        setLoading(true);
        try {
            const res = await apiClient.get('/emergency/patient/my');
            setRequests(res.data);
        } catch (err) {
            console.error("Fetch Error:", err);
            showPopup("Sync Error", "Failed to load history.", "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { 
        fetchRequests(); 
    }, []);

    const handleCreate = async () => {
        if (!formData.location) {
            // ⚠️ POPUP: Warning
            showPopup("Missing Location", "Please select or type your current location so doctors can find you.", "warning");
            return;
        }

        try {
            await apiClient.post('/emergency/create', formData);
            
            // ✅ POPUP: Success
            showPopup("SOS Broadcasted", "Emergency alert sent! Waiting for a doctor to respond.", "success");
            
            setOpenModal(false);
            setFormData({ description: '', urgency: 'HIGH', location: '', notes: '' }); 
            fetchRequests();
        } catch (err) {
            // ❌ POPUP: Error
            showPopup("Broadcast Failed", "Could not send alert. Please try again or call an ambulance.", "error");
        }
    };

    // --- LOGICAL SPLIT ---
    const activeRequests = requests.filter(r => r.status === 'PENDING');
    
    const historyRequests = requests.filter(r => 
        r.status === 'ACCEPTED' || r.status === 'COMPLETED' || r.status === 'CANCELLED'
    );

    const getBorderColor = (urgency, status) => {
        if (status === 'ACCEPTED') return themeColors.success;
        if (urgency === 'HIGH') return themeColors.emergency;
        if (urgency === 'MEDIUM') return themeColors.warning;
        return '#94a3b8';
    };

    // --- ROW COMPONENT ---
    const RequestRow = ({ req }) => (
        <Fade in={true}>
            <Paper 
                sx={{ 
                    p: 0, borderRadius: 3, 
                    display: 'flex', flexDirection: { xs: 'column', md: 'row' },
                    overflow: 'hidden',
                    borderLeft: `8px solid ${getBorderColor(req.urgency, req.status)}`,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                    transition: '0.3s',
                    '&:hover': { transform: 'translateX(5px)', boxShadow: '0 8px 24px rgba(0,0,0,0.1)' }
                }}
            >
                <Box sx={{ p: 3, flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                        <Chip 
                            label={req.status} 
                            size="small"
                            sx={{ 
                                bgcolor: req.status === 'ACCEPTED' ? '#dcfce7' : (req.status === 'PENDING' ? (req.urgency === 'HIGH' ? '#fee2e2' : '#fef3c7') : '#f1f5f9'), 
                                color: req.status === 'ACCEPTED' ? themeColors.success : (req.status === 'PENDING' ? (req.urgency === 'HIGH' ? themeColors.emergency : themeColors.warning) : '#64748b'),
                                fontWeight: 'bold' 
                            }} 
                        />
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <AccessTime fontSize="small" /> {dayjs(req.createdAt).fromNow()}
                        </Typography>
                    </Box>
                    <Typography variant="h6" fontWeight="800" sx={{ color: themeColors.dark }}>{req.description}</Typography>
                    <Box sx={{ display: 'flex', gap: 3, mt: 1, color: 'text.secondary' }}>
                        <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <LocationOn fontSize="small" sx={{ color: '#64748b' }} /> {req.location}
                        </Typography>
                    </Box>
                </Box>

                <Box sx={{ 
                    minWidth: { xs: '100%', md: '350px' }, 
                    bgcolor: req.status === 'ACCEPTED' ? '#ecfdf5' : (req.status === 'PENDING' ? '#fff7ed' : '#f8fafc'), 
                    p: 3, 
                    display: 'flex', 
                    alignItems: 'center',
                    borderLeft: '1px solid #f1f5f9'
                }}>
                    {req.status === 'ACCEPTED' ? (
                        <Box sx={{ width: '100%' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                                <Avatar sx={{ bgcolor: themeColors.success, width: 48, height: 48 }}><LocalHospital /></Avatar>
                                <Box>
                                    <Typography variant="caption" fontWeight="bold" sx={{ color: themeColors.success, letterSpacing: 1 }}>HELP IS ON THE WAY</Typography>
                                    <Typography variant="h6" fontWeight="bold" sx={{ lineHeight: 1 }}>Dr. {req.doctorName || "Unknown"}</Typography>
                                </Box>
                            </Box>
                            {req.doctorPhone && (
                                <Button variant="outlined" color="success" fullWidth size="small" startIcon={<Phone />} sx={{ mt: 1, bgcolor: 'white', fontWeight: 'bold' }}>
                                    {req.doctorPhone}
                                </Button>
                            )}
                        </Box>
                    ) : req.status === 'PENDING' ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <CircularProgress size={24} sx={{ color: themeColors.warning }} />
                            <Box>
                                <Typography variant="subtitle2" fontWeight="bold" sx={{ color: themeColors.warning }}>Broadcasting...</Typography>
                                <Typography variant="caption" color="text.secondary">Notifying doctors.</Typography>
                            </Box>
                        </Box>
                    ) : (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            {req.status === 'COMPLETED' ? <CheckCircle sx={{ color: themeColors.success }} /> : <Warning sx={{ color: '#94a3b8' }} />}
                            <Box>
                                <Typography fontWeight="bold" sx={{ color: req.status === 'COMPLETED' ? themeColors.success : '#64748b' }}>
                                    {req.status}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    Resolved
                                </Typography>
                            </Box>
                        </Box>
                    )}
                </Box>
            </Paper>
        </Fade>
    );

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f1f5f9' }}>
            <Box component="main" sx={{ flexGrow: 1, p: 4, transition: '0.3s' }}>
                
                {/* Header */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4, alignItems: 'center' }}>
                    <Box>
                        <Typography variant="h3" fontWeight="900" sx={{ color: themeColors.dark, letterSpacing: -1 }}>
                            Emergency <span style={{color: themeColors.emergency}}>Response</span>
                        </Typography>
                        <Typography color="text.secondary" fontWeight="500">Live tracking of your medical requests.</Typography>
                    </Box>
                    <Button 
                        variant="contained" size="large" startIcon={<AddAlert />} onClick={() => setOpenModal(true)}
                        sx={{ bgcolor: themeColors.emergency, fontWeight: 'bold', px: 4, py: 1.5, borderRadius: 3, boxShadow: '0 8px 20px -5px rgba(239, 68, 68, 0.4)', '&:hover': { bgcolor: '#dc2626' } }}
                    >
                        SOS Request
                    </Button>
                </Box>

                {/* Tabs */}
                <Paper elevation={0} sx={{ mb: 4, borderRadius: 3, bgcolor: 'transparent' }}>
                    <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ '& .Mui-selected': { color: '#0f172a !important', fontWeight: 'bold' } }}>
                        <Tab label={`Active Broadcasting (${activeRequests.length})`} icon={<Warning sx={{ color: themeColors.warning }} />} iconPosition="start" />
                        <Tab label={`Response History (${historyRequests.length})`} icon={<History sx={{ color: '#64748b' }} />} iconPosition="start" />
                    </Tabs>
                </Paper>

                {/* Content Area */}
                {tabValue === 0 ? (
                    <Stack spacing={2}>
                        {activeRequests.map(req => <RequestRow key={req.id} req={req} />)}
                        
                        {!loading && activeRequests.length === 0 && (
                            <Box sx={{ textAlign: 'center', py: 8, opacity: 0.5 }}>
                                <CheckCircle sx={{ fontSize: 60, mb: 2, color: '#cbd5e1' }} />
                                <Typography variant="h6" fontWeight="bold" color="text.secondary">No Broadcasting Alerts</Typography>
                                <Typography>You have no pending requests.</Typography>
                            </Box>
                        )}
                    </Stack>
                ) : (
                    <Stack spacing={2}>
                        {historyRequests.map(req => <RequestRow key={req.id} req={req} />)}
                        
                        {!loading && historyRequests.length === 0 && (
                            <Typography align="center" color="text.secondary" sx={{ py: 5 }}>No history found.</Typography>
                        )}
                    </Stack>
                )}

                {/* --- CREATE MODAL --- */}
                <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
                    <Box sx={{ p: 3, bgcolor: '#fee2e2', display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar sx={{ bgcolor: themeColors.emergency }}><Warning /></Avatar>
                        <Box>
                            <Typography variant="h6" fontWeight="900" color="error">Emergency Alert</Typography>
                            <Typography variant="caption" color="error">This sends a high-priority notification to doctors.</Typography>
                        </Box>
                    </Box>
                    <DialogContent sx={{ pt: 3 }}>
                        <Grid container spacing={2} sx={{ mt: 1 }}>
                            <Grid item xs={12}>
                                <TextField 
                                    fullWidth label="Describe Condition" multiline rows={2} 
                                    value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} 
                                />
                            </Grid>
                            <Grid item xs={6}>
                                <FormControl fullWidth>
                                    <InputLabel>Urgency</InputLabel>
                                    <Select 
                                        value={formData.urgency} 
                                        label="Urgency" 
                                        onChange={(e) => setFormData({...formData, urgency: e.target.value})}
                                    >
                                        <MenuItem value="LOW">Low</MenuItem>
                                        <MenuItem value="MEDIUM">Medium</MenuItem>
                                        <MenuItem value="HIGH" sx={{ color: 'red', fontWeight: 'bold' }}>High</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                            
                            {/* AUTOCOMPLETE FOR LOCATION */}
                            <Grid item xs={6}>
                                <Autocomplete
                                    freeSolo 
                                    options={defaultLocations} 
                                    value={formData.location}
                                    onInputChange={(event, newInputValue) => {
                                        setFormData({ ...formData, location: newInputValue });
                                    }}
                                    renderInput={(params) => (
                                        <TextField 
                                            {...params} 
                                            label="Location" 
                                            fullWidth 
                                            placeholder="Select or Type City/State"
                                        />
                                    )}
                                />
                            </Grid>
                        </Grid>
                    </DialogContent>
                    <DialogActions sx={{ p: 3 }}>
                        <Button onClick={() => setOpenModal(false)} color="inherit" sx={{ fontWeight: 'bold' }}>Cancel</Button>
                        <Button onClick={handleCreate} variant="contained" color="error" size="large" startIcon={<EmergencyShare />}>Broadcast SOS</Button>
                    </DialogActions>
                </Dialog>

                {/* 🔴 CENTRAL STATUS MODAL (Replaces Snackbar) */}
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
        </Box>
    );
};

export default PatientEmergency;