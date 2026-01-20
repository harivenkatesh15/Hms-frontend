import React, { useState, useEffect, useContext } from 'react';
import { 
    Box, Typography, Paper, Tabs, Tab, Grid, Avatar, Button, TextField, 
    Chip, Divider, Fade, CircularProgress, Slide, Zoom,
    Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions 
} from '@mui/material';
import { 
    Security, CheckCircle, Cancel, AccessTime, VerifiedUser, 
    Block, Description, ChatBubbleOutline, RemoveCircleOutline,
    CheckCircleOutline, ErrorOutline, WarningAmberRounded, InfoOutlined, Restore
} from '@mui/icons-material';

import apiClient from '../../api/axiosClient';
import { AuthContext } from '../../context/AuthContext';
import dayjs from 'dayjs';

// --- THEME COLORS ---
const colors = {
    pending: '#f59e0b', 
    approved: '#10b981', 
    rejected: '#ef4444', 
    dark: '#1e293b',
    light: '#f8fafc'
};

// Animation for Modal
const Transition = React.forwardRef(function Transition(props, ref) {
    return <Slide direction="up" ref={ref} {...props} />;
});

const DocumentPermissions = () => {
    const { user } = useContext(AuthContext); 
    
    const [tabValue, setTabValue] = useState(0);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(false);
    
   
    const [replies, setReplies] = useState({}); 
    

    const [popup, setPopup] = useState({ open: false, title: '', msg: '', severity: 'success' });

    const [confirmOpen, setConfirmOpen] = useState(false);
    const [selectedIdToRevoke, setSelectedIdToRevoke] = useState(null);

    const statusMap = ['PENDING', 'APPROVED', 'REJECTED'];

    // --- HELPER TO SHOW STATUS POPUP ---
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

    // --- FETCH REQUESTS ---
    const fetchRequests = async () => {
        if (!user || !user.id) return;
        setLoading(true);
        try {
            const status = statusMap[tabValue]; 
            const res = await apiClient.get(`/access/patient/${user.id}/${status}`);
            setRequests(res.data || []);
        } catch (err) {
            if(err.response?.status !== 404) {
                showPopup("Connection Error", "Failed to load requests.", "error");
            }
            setRequests([]); 
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, [tabValue, user]);

    // --- 1. HANDLE APPROVE / REJECT / RE-APPROVE ---
    const handleRespond = async (requestId, status) => {
        try {
            // Get the note entered by the user, or default text
            const replyText = replies[requestId] || (status === 'APPROVED' ? "Access Granted" : "Access Denied"); 
            
            await apiClient.put(`/access/respond/${requestId}`, {
                status: status,
                reply: replyText
            });

            if (status === 'APPROVED') {
                showPopup("Access Granted", "The doctor can now view this document.", "success");
            } else {
                showPopup("Access Denied", "You have rejected the request.", "warning");
            }
            
            // Refresh list
            setRequests(prev => prev.filter(r => r.id !== requestId));
            setReplies(prev => ({ ...prev, [requestId]: '' })); 

        } catch (err) {
            showPopup("Action Failed", "Could not update permissions.", "error");
        }
    };

    // --- 2. TRIGGER REVOKE POPUP ---
    const onRevokeClick = (id) => {
        setSelectedIdToRevoke(id);
        setConfirmOpen(true); // Open the styled confirmation dialog
    };

    // --- 3. CONFIRM REVOKE (Actual API Call) ---
    const handleConfirmRevoke = async () => {
        setConfirmOpen(false); // Close confirmation
        
        if (!selectedIdToRevoke) return;

        try {
            await apiClient.put(`/access/respond/${selectedIdToRevoke}`, {
                status: 'REJECTED',
                reply: "Access Revoked by Patient"
            });

            showPopup("Access Revoked", "The doctor no longer has permission to view this document.", "warning");
            setRequests(prev => prev.filter(r => r.id !== selectedIdToRevoke));

        } catch (err) {
            showPopup("Revoke Failed", "Could not revoke access.", "error");
        }
    };

    const handleReplyChange = (reqId, text) => {
        setReplies(prev => ({ ...prev, [reqId]: text }));
    };

    return (
        <Box sx={{ minHeight: '100%', width: '100%', bgcolor: '#f1f5f9', p: 4 }}>
            
            {/* Header */}
            <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: colors.dark, width: 56, height: 56 }}><Security fontSize="large" /></Avatar>
                <Box>
                    <Typography variant="h4" fontWeight="900" color={colors.dark}>Permission<span style={{ color: '#6366f1' }}>Center</span></Typography>
                    <Typography variant="body1" color="text.secondary">Manage doctor access to your private documents.</Typography>
                </Box>
            </Box>

            {/* Tabs */}
            <Paper sx={{ borderRadius: 4, mb: 4, overflow: 'hidden' }}>
                <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} variant="fullWidth">
                    <Tab icon={<AccessTime />} label={`Pending`} />
                    <Tab icon={<VerifiedUser />} label="Approved Access" />
                    <Tab icon={<Block />} label="Rejected / Expired" />
                </Tabs>
            </Paper>

            {/* Content */}
            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}><CircularProgress /></Box>
            ) : requests.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 10, opacity: 0.6 }}><Description sx={{ fontSize: 80 }} /><Typography>No requests found.</Typography></Box>
            ) : (
                <Grid container spacing={3}>
                    {requests.map((req) => (
                        <Grid item xs={12} md={tabValue === 0 ? 6 : 12} key={req.id}> 
                            <Fade in={true}>
                                <Paper sx={{ 
                                    p: 3, borderRadius: 4, 
                                    borderLeft: `6px solid ${tabValue === 0 ? colors.pending : tabValue === 1 ? colors.approved : colors.rejected}`,
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.05)'
                                }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                        <Box sx={{ display: 'flex', gap: 2 }}>
                                            <Avatar src={req.doctor?.profileImage} />
                                            <Box>
                                                <Typography variant="h6" fontWeight="800">Dr. {req.doctor?.fullName}</Typography>
                                                <Typography variant="body2" color="text.secondary">{dayjs(req.requestedAt).format('MMM D, h:mm A')}</Typography>
                                            </Box>
                                        </Box>
                                        <Chip label={req.labReport?.testName} variant="outlined" />
                                    </Box>

                                    <Divider sx={{ my: 2 }} />

                                    <Typography variant="caption" fontWeight="bold" color="text.secondary">DOCTOR'S NOTE</Typography>
                                    <Typography variant="body1" sx={{ fontStyle: 'italic', mb: 2 }}>"{req.doctorNote}"</Typography>

                                    {/* --- 🟢 TAB 0: PENDING ACTIONS (WITH NOTE) --- */}
                                    {tabValue === 0 && (
                                        <Box>
                                            <TextField
                                                fullWidth
                                                placeholder="Write a reply to the doctor..."
                                                variant="outlined"
                                                size="small"
                                                multiline
                                                rows={2}
                                                value={replies[req.id] || ''}
                                                onChange={(e) => handleReplyChange(req.id, e.target.value)}
                                                sx={{ mb: 2, bgcolor: 'white' }}
                                            />
                                            <Box sx={{ display: 'flex', gap: 2 }}>
                                                <Button fullWidth variant="contained" onClick={() => handleRespond(req.id, 'APPROVED')} startIcon={<CheckCircle />} sx={{ bgcolor: colors.approved }}>Approve</Button>
                                                <Button fullWidth variant="outlined" onClick={() => handleRespond(req.id, 'REJECTED')} startIcon={<Cancel />} color="error">Deny</Button>
                                            </Box>
                                        </Box>
                                    )}

                                    {/* --- 🟢 TAB 1: APPROVED ACTIONS (REVOKE) --- */}
                                    {tabValue === 1 && (
                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <Typography variant="caption" fontWeight="bold" color="text.secondary">YOUR REPLY:</Typography>
                                                <Typography variant="body2">{req.patientReply || "Approved."}</Typography>
                                            </Box>
                                            
                                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                                                <Button 
                                                    variant="outlined" color="error" size="small" startIcon={<RemoveCircleOutline />}
                                                    onClick={() => onRevokeClick(req.id)} // 🔴 Opens Popup
                                                >
                                                    Revoke Access
                                                </Button>
                                            </Box>
                                        </Box>
                                    )}

                                    {/* --- 🟢 TAB 2: REJECTED ACTIONS (RE-APPROVE WITH NOTE) --- */}
                                    {tabValue === 2 && (
                                        <Box>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                                <Typography variant="caption" fontWeight="bold" color="text.secondary">PREVIOUS REPLY:</Typography>
                                                <Typography variant="body2" sx={{color: 'text.disabled'}}>{req.patientReply || "Denied."}</Typography>
                                            </Box>

                                            {/* Note Input for Re-Approval */}
                                            <TextField
                                                fullWidth
                                                placeholder="Add a note for re-approval..."
                                                variant="outlined"
                                                size="small"
                                                value={replies[req.id] || ''}
                                                onChange={(e) => handleReplyChange(req.id, e.target.value)}
                                                sx={{ mb: 1, bgcolor: 'white' }}
                                            />

                                            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                                <Button 
                                                    variant="contained" color="primary" size="small" startIcon={<Restore />}
                                                    onClick={() => handleRespond(req.id, 'APPROVED')} 
                                                >
                                                    Grant Access Again
                                                </Button>
                                            </Box>
                                        </Box>
                                    )}
                                </Paper>
                            </Fade>
                        </Grid>
                    ))}
                </Grid>
            )}

            {/* 🔴 CONFIRMATION POPUP (For Revoke) */}
            <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} PaperProps={{ sx: { borderRadius: 3, p: 1 } }}>
                <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#ef4444' }}>
                    <WarningAmberRounded /> Confirm Revocation
                </DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to revoke access? The doctor will lose permissions to view this document immediately.
                    </DialogContentText>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setConfirmOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
                    <Button onClick={handleConfirmRevoke} variant="contained" color="error">Yes, Revoke Access</Button>
                </DialogActions>
            </Dialog>

            {/* 🔴 STATUS MODAL */}
            <Dialog open={popup.open} onClose={closePopup} TransitionComponent={Transition} PaperProps={{ sx: { borderRadius: 4, minWidth: 320, textAlign: 'center', p: 1 } }}>
                <DialogContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, pt: 4 }}>
                    <Zoom in={popup.open}>
                        <Box sx={{ width: 80, height: 80, borderRadius: '50%', bgcolor: popup.severity === 'success' ? '#dcfce7' : (popup.severity === 'warning' ? '#fef3c7' : '#fee2e2'), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {getPopupIcon()}
                        </Box>
                    </Zoom>
                    <Box>
                        <Typography variant="h5" fontWeight="800">{popup.title}</Typography>
                        <Typography color="text.secondary">{popup.msg}</Typography>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ justifyContent: 'center', pb: 3 }}>
                    <Button variant="contained" onClick={closePopup} sx={{ borderRadius: 3, px: 4, bgcolor: popup.severity==='error'?'#ef4444':'#1e293b' }}>OK, Got it</Button>
                </DialogActions>
            </Dialog>

        </Box>
    );
};

export default DocumentPermissions;