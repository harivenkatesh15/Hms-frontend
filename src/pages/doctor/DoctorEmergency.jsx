import React, { useState, useEffect, useContext } from 'react';
import { 
    Box, Typography, Paper, Button, Switch, Avatar, Chip, 
    CircularProgress, Alert, Fade, Tabs, Tab, Badge, Divider,
    Dialog, DialogContent, DialogActions, Slide, Zoom
} from '@mui/material';
import { 
    EmergencyShare, LocationOn, Phone, Person, AccessTime, 
    MedicalServices, DoneAll, History, NearMe, InfoOutlined,
    CheckCircleOutline, ErrorOutline, WarningAmberRounded, Info
} from '@mui/icons-material';

import apiClient from '../../api/axiosClient';
import { AuthContext } from '../../context/AuthContext';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);


const getUrgencyColor = (level) => {
    switch(level) {
        case 'HIGH': return { bg: '#fee2e2', text: '#ef4444', border: '#fca5a5' };
        case 'MEDIUM': return { bg: '#fef3c7', text: '#d97706', border: '#fcd34d' };
        default: return { bg: '#e0f2fe', text: '#0ea5e9', border: '#7dd3fc' };
    }
};


const Transition = React.forwardRef(function Transition(props, ref) {
    return <Slide direction="up" ref={ref} {...props} />;
});

const DoctorEmergency = () => {
    const { user } = useContext(AuthContext);
    
    
    const [isAvailable, setIsAvailable] = useState(false);
    const [pendingRequests, setPendingRequests] = useState([]); 
    const [acceptedRequests, setAcceptedRequests] = useState([]); 
    const [tabValue, setTabValue] = useState(0); 
    const [loading, setLoading] = useState(false);
    
    
    const [popup, setPopup] = useState({ open: false, title: '', msg: '', severity: 'success' });

    
    const [dbLocation, setDbLocation] = useState("");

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
            default: return <Info sx={{ fontSize: 60, color: '#3b82f6' }} />;
        }
    };

    
    useEffect(() => {
        const fetchMyProfile = async () => {
            if (!user?.id) return;
            try {
                const res = await apiClient.get(`/user/${user.id}`);
                if (res.data && res.data.address) {
                    const loc = res.data.location || res.data.address || ""; 
                    setDbLocation(loc);
                }
            } catch (err) {
                console.warn("Could not sync location from DB.");
            }
        };
        fetchMyProfile();
    }, [user]); 

    
    const isLocationMatch = (patientLoc) => {
        const docLoc = dbLocation || user?.location || "";
        if (!docLoc || !patientLoc) return false;
        const p = patientLoc.toLowerCase().trim();
        const d = docLoc.toLowerCase().trim();
        if (p.includes(d) || d.includes(p)) return true;
        const pWords = p.split(/[\s,]+/);
        const dWords = d.split(/[\s,]+/);
        const noiseWords = ['st', 'road', 'city', 'district', 'state', 'india', 'near', 'street', 'dr', 'ln'];
        return pWords.some(word => !noiseWords.includes(word) && d.includes(word)) || 
               dWords.some(word => !noiseWords.includes(word) && p.includes(word));
    };

    const nearbyRequests = pendingRequests.filter(req => isLocationMatch(req.location));

    
    const handleToggle = async (e) => {
        const newValue = e.target.checked;
        setIsAvailable(newValue);
        try {
            await apiClient.put(`/emergency/availability?available=${newValue}`);
            if (newValue) {
                fetchEmergencyData();
                showPopup("Online", "You are now receiving emergency broadcasts.", "success");
            } else {
                showPopup("Offline", "You have stopped receiving alerts.", "info");
            }
        } catch (err) {
            setIsAvailable(!newValue); 
            showPopup("Connection Failed", "Could not update availability status.", "error");
        }
    };

    
    const fetchEmergencyData = async () => {
        if (!isAvailable) return;
        setLoading(true);
        try {
            const resPending = await apiClient.get('/emergency/pending');
            setPendingRequests(resPending.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let interval;
        if (isAvailable) {
            fetchEmergencyData();
            interval = setInterval(fetchEmergencyData, 10000); 
        }
        return () => clearInterval(interval);
    }, [isAvailable]);

    
    const handleAccept = async (req) => {
        try {
            await apiClient.put(`/emergency/${req.id}/accept`);
            
            setPendingRequests(prev => prev.filter(r => r.id !== req.id));
            setAcceptedRequests(prev => [...prev, { ...req, status: 'ACCEPTED', acceptedAt: new Date() }]);
            
            showPopup("Case Accepted!", "You have successfully accepted the emergency request.", "success");
            setTabValue(2); 
        } catch (err) {
            
            showPopup("Acceptance Failed", "Could not accept the request. It may have been taken by another doctor.", "error");
        }
    };

    const handleComplete = (id) => {
        setAcceptedRequests(prev => prev.filter(r => r.id !== id));
        // ✅ SUCCESS POPUP
        showPopup("Case Closed", "Emergency case marked as completed.", "success");
    };

    const handleIgnore = (id) => {
        setPendingRequests(prev => prev.filter(r => r.id !== id));
    };

    // --- RENDER ROW ---
    const RequestRow = ({ data, isAccepted }) => {
        const colors = getUrgencyColor(data.urgency);
        const isNearby = isLocationMatch(data.location); 

        return (
            <Paper sx={{ 
                p: 2, mb: 2, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 3,
                borderLeft: `6px solid ${colors.text}`, borderRadius: 3,
                bgcolor: isAccepted ? '#f0fdf4' : 'white',
                boxShadow: isNearby && !isAccepted ? '0 0 15px rgba(99, 102, 241, 0.2)' : '0 2px 8px rgba(0,0,0,0.05)',
                border: isNearby && !isAccepted ? '2px solid #6366f1' : '1px solid transparent', 
                transition: '0.2s', '&:hover': { transform: 'translateX(5px)', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 200 }}>
                    <Avatar sx={{ bgcolor: isAccepted ? '#16a34a' : '#e0f2fe', color: isAccepted?'white':'#0284c7' }}><Person /></Avatar>
                    <Box>
                        <Typography variant="subtitle1" fontWeight="bold">{data.patientName || `Patient #${data.id}`}</Typography>
                        <Typography variant="caption" color="text.secondary">{data.patientGender || "N/A"} • {data.patientAge || "N/A"} yrs</Typography>
                    </Box>
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', minWidth: 120 }}>
                    <Chip label={data.urgency} size="small" sx={{ bgcolor: colors.bg, color: colors.text, fontWeight: 'bold', mb: 0.5 }} />
                    {isNearby && !isAccepted && (
                        <Chip icon={<NearMe style={{fontSize:14}} />} label="NEARBY" size="small" sx={{ bgcolor: '#e0e7ff', color: '#4338ca', fontWeight: 'bold', fontSize:'0.65rem', height: 20 }} />
                    )}
                </Box>

                <Box sx={{ flex: 1, minWidth: 250 }}>
                    <Typography variant="body2" fontWeight="600" gutterBottom>{data.description}</Typography>
                    <Box display="flex" gap={2} mt={0.5}>
                        <Box display="flex" alignItems="center" gap={0.5} color={isNearby ? "primary.main" : "text.secondary"}>
                            <LocationOn sx={{ fontSize: 16, color: isNearby ? '#4f46e5' : '#ef4444' }} />
                            <Typography variant="caption" fontWeight={isNearby ? "bold" : "normal"}>{data.location}</Typography>
                        </Box>
                        {data.patientPhone && (
                            <Box display="flex" alignItems="center" gap={0.5} color="text.secondary">
                                <Phone sx={{ fontSize: 16, color: '#16a34a' }} />
                                <Typography variant="caption">{data.patientPhone}</Typography>
                            </Box>
                        )}
                    </Box>
                </Box>

                <Box sx={{ display: 'flex', gap: 1 }}>
                    {isAccepted ? (
                        <Button variant="outlined" color="success" size="small" startIcon={<DoneAll />} onClick={() => handleComplete(data.id)}>Complete</Button>
                    ) : (
                        <>
                            <Button variant="text" color="error" size="small" onClick={() => handleIgnore(data.id)}>Ignore</Button>
                            <Button variant="contained" color="primary" size="small" startIcon={<MedicalServices />} onClick={() => handleAccept(data)} sx={{ borderRadius: 5, px: 3 }}>Accept</Button>
                        </>
                    )}
                </Box>
            </Paper>
        );
    };

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f8fafc' }}>
            <Box component="main" sx={{ flexGrow: 1, p: 4, maxWidth: '1600px', mx: 'auto' }}>
                
                {/* Header */}
                <Paper sx={{ p: 3, mb: 4, borderRadius: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', color: 'white' }}>
                    <Box>
                        <Typography variant="h4" fontWeight="900" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <EmergencyShare fontSize="large" sx={{ color: '#ef4444' }} /> Emergency Command
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.7, ml: 6 }}>
                            My Location: <b>{dbLocation || "Unknown"}</b>
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, bgcolor: 'rgba(255,255,255,0.1)', p: 1, px: 3, borderRadius: 10 }}>
                        <Typography fontWeight="bold" color={isAvailable ? '#4ade80' : '#94a3b8'}>{isAvailable ? 'ONLINE' : 'OFFLINE'}</Typography>
                        <Switch checked={isAvailable} onChange={handleToggle} color="success" />
                    </Box>
                </Paper>

                {!isAvailable ? (
                    <Box sx={{ textAlign: 'center', py: 10, opacity: 0.5 }}>
                        <Typography variant="h5" fontWeight="bold">Status: Offline</Typography>
                        <Typography>Go online to view broadcasts.</Typography>
                    </Box>
                ) : (
                    <Box>
                        <Paper sx={{ borderRadius: 3, mb: 3 }}>
                            <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} variant="fullWidth" sx={{ '& .MuiTabs-indicator': { height: 3 } }}>
                                <Tab label={<Badge badgeContent={nearbyRequests.length} color="primary" sx={{ '& .MuiBadge-badge': { right: -20 } }}><Box display="flex" gap={1} fontWeight="bold" color="#4f46e5"><NearMe /> Nearby Alerts</Box></Badge>} />
                                <Tab label={<Badge badgeContent={pendingRequests.length} color="error" sx={{ '& .MuiBadge-badge': { right: -20 } }}><Box display="flex" gap={1}><EmergencyShare /> All Broadcasts</Box></Badge>} />
                                <Tab label={<Badge badgeContent={acceptedRequests.length} color="success" sx={{ '& .MuiBadge-badge': { right: -20 } }}><Box display="flex" gap={1}><History /> Active Cases</Box></Badge>} />
                            </Tabs>
                        </Paper>

                        <Box sx={{ minHeight: 400 }}>
                            {/* TAB 0: NEARBY */}
                            {tabValue === 0 && (
                                <Fade in={true}>
                                    <Box>
                                        {!dbLocation ? (
                                            <Alert severity="warning" sx={{ mb: 2 }}>
                                                Location Missing! Please update your profile.
                                            </Alert>
                                        ) : (
                                            <Alert severity="info" icon={<InfoOutlined />} sx={{ mb: 2, bgcolor: '#eff6ff', color: '#1e40af', border: '1px solid #bfdbfe' }}>
                                                Filtering for: <b>"{dbLocation}"</b>
                                            </Alert>
                                        )}
                                        
                                        {nearbyRequests.length === 0 ? (
                                            <Paper sx={{ p: 6, textAlign: 'center', bgcolor: '#e0e7ff', border: '1px dashed #6366f1' }}>
                                                <NearMe sx={{ fontSize: 40, color: '#6366f1', mb: 1 }} />
                                                <Typography color="primary" fontWeight="bold">No nearby alerts found.</Typography>
                                            </Paper>
                                        ) : (
                                            nearbyRequests.map(req => <RequestRow key={req.id} data={req} isAccepted={false} />)
                                        )}
                                    </Box>
                                </Fade>
                            )}

                            {/* TAB 1: ALL */}
                            {tabValue === 1 && (
                                <Fade in={true}>
                                    <Box>
                                        {pendingRequests.length === 0 ? (
                                            <Paper sx={{ p: 6, textAlign: 'center', bgcolor: '#fef2f2', border: '1px dashed #fca5a5' }}>
                                                <Typography color="error" fontWeight="bold">No incoming signals.</Typography>
                                            </Paper>
                                        ) : (
                                            pendingRequests.map(req => <RequestRow key={req.id} data={req} isAccepted={false} />)
                                        )}
                                    </Box>
                                </Fade>
                            )}

                            {/* TAB 2: ACTIVE */}
                            {tabValue === 2 && (
                                <Fade in={true}>
                                    <Box>
                                        {acceptedRequests.length === 0 ? (
                                            <Paper sx={{ p: 6, textAlign: 'center', bgcolor: '#f0fdf4', border: '1px dashed #16a34a' }}>
                                                <Typography color="success.main" fontWeight="bold">No active cases.</Typography>
                                            </Paper>
                                        ) : (
                                            acceptedRequests.map(req => <RequestRow key={req.id} data={req} isAccepted={true} />)
                                        )}
                                    </Box>
                                </Fade>
                            )}
                        </Box>
                    </Box>
                )}

                {/* 🔴 CENTRAL STATUS MODAL */}
                <Dialog 
                    open={popup.open} 
                    onClose={closePopup}
                    TransitionComponent={Transition}
                    PaperProps={{ sx: { borderRadius: 4, minWidth: 320, textAlign: 'center', p: 1 } }}
                >
                    <DialogContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, pt: 4 }}>
                        {/* Animated Icon */}
                        <Zoom in={popup.open} style={{ transitionDelay: '100ms' }}>
                            <Box sx={{ 
                                width: 80, height: 80, borderRadius: '50%', 
                                bgcolor: `${popup.severity === 'success' ? '#dcfce7' : popup.severity === 'error' ? '#fee2e2' : '#e0f2fe'}`,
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

export default DoctorEmergency;