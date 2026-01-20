import React, { useState, useEffect, useContext, forwardRef } from 'react';
import { 
    Box, Typography, Paper, Grid, Chip, Button, Avatar, 
    Tabs, Tab, CircularProgress, Alert, Card, CardContent, Divider,
    Dialog, DialogTitle, DialogContent, DialogActions, TextField, Snackbar, Rating, Slide, IconButton, Fade
} from '@mui/material';
import { 
    Event, AccessTime, LocationOn, VideoCall, 
    CheckCircle, Cancel, HourglassEmpty, History, CalendarMonth,
    EditCalendar, Star, RateReview, Close, ErrorOutline
} from '@mui/icons-material';


import apiClient from '../../api/axiosClient';

import dayjs from 'dayjs';
import { AuthContext } from '../../context/AuthContext';

// --- THEME & STYLES ---
const themeStyles = { 
    primaryGrad: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
    greenGrad: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    amberGrad: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    redGrad: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
    goldGrad: 'linear-gradient(135deg, #fbbf24 0%, #d97706 100%)',
};

// Transition for Dialog
const Transition = forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const MyAppointments = () => {
    // 🔴 CHANGE: Token not needed here anymore
    const { user } = useContext(AuthContext); 
    
    const [loading, setLoading] = useState(true);
    const [tabValue, setTabValue] = useState(0); 
    const [appointments, setAppointments] = useState([]);
    const [errorMsg, setErrorMsg] = useState('');

    // --- RESCHEDULE STATES ---
    const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false);
    const [selectedAppt, setSelectedAppt] = useState(null);
    const [newDate, setNewDate] = useState('');
    const [newTime, setNewTime] = useState('');
    
    // --- REVIEW STATES ---
    const [reviewModalOpen, setReviewModalOpen] = useState(false);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewComment, setReviewComment] = useState('');
    const [hoverRating, setHoverRating] = useState(-1); 
    const [reviewError, setReviewError] = useState('');

    const [toast, setToast] = useState({ open: false, msg: '', severity: 'success' });

    // --- 1. FETCH DATA ---
    const fetchMyApps = async () => {
        setLoading(true);
        try {
            // 🔴 CHANGE: Use apiClient
            const res = await apiClient.get('/appointments/patient/my');
            setAppointments(res.data);
        } catch (err) {
            console.error("Error fetching appointments:", err);
            setErrorMsg("Failed to load appointments.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMyApps();
    }, []);

    // --- 2. RESCHEDULE LOGIC ---
    const openRescheduleModal = (appt) => {
        setSelectedAppt(appt);
        setNewDate(appt.date); 
        setNewTime(appt.time ? appt.time.substring(0, 5) : ''); 
        setRescheduleModalOpen(true);
    };

    const handleRescheduleSubmit = async () => {
        if (!newDate || !newTime) {
            setToast({ open: true, msg: 'Please select both date and time.', severity: 'warning' });
            return;
        }

        try {
            // 🔴 CHANGE: Use apiClient.put
            await apiClient.put(`/appointments/${selectedAppt.appointmentId}/reschedule`, { 
                newDate, 
                newTime 
            });

            setToast({ open: true, msg: 'Appointment Rescheduled! Waiting for approval.', severity: 'success' });
            setRescheduleModalOpen(false);
            fetchMyApps(); 
        } catch (err) {
            const errMsg = err.response?.data && typeof err.response.data === 'string' 
                ? err.response.data 
                : "Failed to reschedule.";
            setToast({ open: true, msg: errMsg, severity: 'error' });
        }
    };

    // --- 3. REVIEW LOGIC ---
    const openReviewModal = (appt) => {
        setSelectedAppt(appt);
        setReviewRating(5);
        setReviewComment('');
        setReviewError('');
        setReviewModalOpen(true);
    };

    const handleReviewSubmit = async () => {
        setReviewError(''); 

        if (!selectedAppt || !user) {
            setReviewError("System Error: Missing user or appointment data.");
            return;
        }

        const payload = { 
            appointmentId: selectedAppt.appointmentId,
            doctorId: selectedAppt.doctorId, 
            patientId: user.id,             
            rating: reviewRating,
            comment: reviewComment
        };

        try {
            // 🔴 CHANGE: Use apiClient.post
            await apiClient.post('/reviews/add', payload);
            
            setToast({ open: true, msg: 'Review Submitted Successfully!', severity: 'success' });
            setReviewModalOpen(false);
        } catch (err) {
            console.error("Review Error:", err);
            
            let errorText = "Failed to submit review.";

            if (err.response && err.response.status === 409) {
                errorText = "You have already reviewed this appointment!";
            } else if (err.response && err.response.data) {
                if (typeof err.response.data === 'string') {
                    errorText = err.response.data;
                } else if (typeof err.response.data === 'object') {
                    errorText = err.response.data.message || JSON.stringify(err.response.data);
                }
            }
            setReviewError(errorText);
        }
    };

    // --- 4. FILTER LOGIC ---
    const now = dayjs();
    
    const upcomingList = appointments.filter(a => {
        if (a.status === 'CANCELLED' || a.status === 'COMPLETED') return false;
        const apptDate = dayjs(a.date);
        if (!apptDate.isValid()) return true; 
        return apptDate.isAfter(now, 'day') || apptDate.isSame(now, 'day');
    });

    const historyList = appointments.filter(a => {
        if (a.status === 'CANCELLED' || a.status === 'COMPLETED') return true;
        const apptDate = dayjs(a.date);
        if (!apptDate.isValid()) return false;
        return apptDate.isBefore(now, 'day');
    });

    const displayList = tabValue === 0 ? upcomingList : historyList;

    const getStatusChip = (status) => {
        switch(status) {
            case 'APPROVED': 
                return <Chip icon={<CheckCircle sx={{color:'white !important'}}/>} label="Confirmed" sx={{ background: themeStyles.greenGrad, color: 'white', fontWeight: 'bold' }} />;
            case 'PENDING': 
                return <Chip icon={<HourglassEmpty sx={{color:'white !important'}}/>} label="Pending Approval" sx={{ background: themeStyles.amberGrad, color: 'white', fontWeight: 'bold' }} />;
            case 'CANCELLED': 
                return <Chip icon={<Cancel sx={{color:'white !important'}}/>} label="Cancelled" sx={{ background: themeStyles.redGrad, color: 'white', fontWeight: 'bold' }} />;
            case 'COMPLETED': 
                return <Chip icon={<CheckCircle sx={{color:'white !important'}}/>} label="Completed" sx={{ bgcolor: '#1e293b', color: 'white', fontWeight: 'bold' }} />;
            default: 
                return <Chip label={status} />;
        }
    };

    const getRatingLabel = (value) => {
        if (value === 5) return "Excellent! 😍";
        if (value === 4) return "Good 😊";
        if (value === 3) return "Okay 😐";
        if (value === 2) return "Poor 😕";
        return "Very Bad 😠";
    };

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100%', width: '100%', bgcolor: '#f8fafc', p: 4 }}>
            
            {/* Header */}
            <Box sx={{ mb: 5, display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box>
                    <Typography variant="h3" fontWeight="900" sx={{ color: '#1e293b', letterSpacing: -1 }}>
                        My <span style={{ color: '#6366f1' }}>Appointments</span>
                    </Typography>
                    <Typography variant="body1" color="text.secondary">Track your upcoming visits and previous consultations.</Typography>
                </Box>
            </Box>
            
            {errorMsg && <Alert severity="error" sx={{ mb: 3 }}>{errorMsg}</Alert>}

            {/* Tabs */}
            <Paper sx={{ borderRadius: 4, mb: 4, bgcolor: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                <Tabs 
                    value={tabValue} 
                    onChange={(e, v) => setTabValue(v)} 
                    variant="fullWidth"
                    sx={{ '& .Mui-selected': { color: '#6366f1 !important', fontWeight: 'bold' }, '& .MuiTabs-indicator': { bgcolor: '#6366f1', height: 3 } }}
                >
                    <Tab icon={<CalendarMonth />} label={`Upcoming (${upcomingList.length})`} iconPosition="start" sx={{ py: 3 }} />
                    <Tab icon={<History />} label={`History (${historyList.length})`} iconPosition="start" sx={{ py: 3 }} />
                </Tabs>
            </Paper>

            {loading ? (
                <Box display="flex" justifyContent="center" mt={10}><CircularProgress /></Box>
            ) : displayList.length === 0 ? (
                <Box textAlign="center" py={10} sx={{ opacity: 0.6 }}>
                    <Event sx={{ fontSize: 80, color: '#cbd5e1', mb: 2 }} />
                    <Typography variant="h6" fontWeight="bold">No Appointments Found</Typography>
                </Box>
            ) : (
                <Grid container spacing={3}>
                    {displayList.map((appt) => (
                        <Grid item xs={12} md={6} lg={4} key={appt.appointmentId}>
                            <Card sx={{ borderRadius: 5, border: '1px solid #e2e8f0', boxShadow: 'none', transition: '0.3s', '&:hover': { transform: 'translateY(-5px)', boxShadow: '0 10px 30px rgba(0,0,0,0.08)' } }}>
                                <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
                                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', color: '#64748b' }}>
                                        <Event fontSize="small" />
                                        <Typography fontWeight="bold" variant="body2">{dayjs(appt.date).format('MMMM D, YYYY')}</Typography>
                                    </Box>
                                    {getStatusChip(appt.status)}
                                </Box>

                                <CardContent sx={{ p: 3 }}>
                                    <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                                        <Avatar src={appt.doctorImage} sx={{ width: 64, height: 64, border: '3px solid #f1f5f9' }} />
                                        <Box>
                                            <Typography variant="h6" fontWeight="800" sx={{ color: '#1e293b', lineHeight: 1.2 }}>Dr. {appt.doctorName}</Typography>
                                            <Typography variant="body2" color="primary" fontWeight="600">{appt.specialization}</Typography>
                                        </Box>
                                    </Box>

                                    <Divider sx={{ mb: 2, borderStyle: 'dashed' }} />

                                    <Grid container spacing={2}>
                                        <Grid item xs={6}>
                                            <Paper elevation={0} sx={{ p: 1.5, bgcolor: '#eff6ff', borderRadius: 3, textAlign: 'center' }}>
                                                <AccessTime sx={{ color: '#6366f1', mb: 0.5 }} />
                                                <Typography variant="h6" fontWeight="900" sx={{ color: '#1e293b' }}>{appt.time ? appt.time.substring(0,5) : '--:--'}</Typography>
                                                <Typography variant="caption" fontWeight="bold" color="text.secondary">TIME</Typography>
                                            </Paper>
                                        </Grid>
                                        <Grid item xs={6}>
                                            <Paper elevation={0} sx={{ p: 1.5, bgcolor: '#f0fdf4', borderRadius: 3, textAlign: 'center' }}>
                                                <LocationOn sx={{ color: '#10b981', mb: 0.5 }} />
                                                <Typography variant="h6" fontWeight="900" sx={{ color: '#1e293b' }}>Clinic</Typography>
                                                <Typography variant="caption" fontWeight="bold" color="text.secondary">LOCATION</Typography>
                                            </Paper>
                                        </Grid>
                                    </Grid>

                                    {/* ACTION BUTTONS */}
                                    <Box sx={{ mt: 3, display: 'flex', flexDirection: 'column', gap: 1 }}>
                                        {appt.status === 'APPROVED' && tabValue === 0 && (
                                            <Button fullWidth variant="contained" startIcon={<VideoCall />} sx={{ borderRadius: 3, bgcolor: '#1e293b', py: 1.5 }}>Join Video Call</Button>
                                        )}
                                        {tabValue === 0 && appt.status !== 'COMPLETED' && (
                                            <Button fullWidth variant="outlined" startIcon={<EditCalendar />} onClick={() => openRescheduleModal(appt)} sx={{ borderRadius: 3, py: 1.2, fontWeight: 'bold' }}>Reschedule</Button>
                                        )}
                                        
                                        {/* REVIEW BUTTON (Conditionally Rendered) */}
                                        {(appt.status === 'APPROVED' || appt.status === 'COMPLETED') && (
                                            <Button 
                                                fullWidth variant="contained" startIcon={<RateReview />} 
                                                onClick={() => openReviewModal(appt)}
                                                sx={{ 
                                                    borderRadius: 3, py: 1.5, fontWeight: 'bold', background: themeStyles.goldGrad, color: 'white',
                                                    boxShadow: '0 4px 15px rgba(245, 158, 11, 0.4)', transition: '0.3s',
                                                    '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 8px 25px rgba(245, 158, 11, 0.6)', background: 'linear-gradient(135deg, #fbbf24 0%, #b45309 100%)' }
                                                }}
                                            >
                                                Rate Experience
                                            </Button>
                                        )}
                                    </Box>
                                    
                                    {appt.status === 'PENDING' && <Alert severity="warning" sx={{ mt: 3, borderRadius: 3 }}>Waiting for Doctor Confirmation.</Alert>}
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}

            {/* --- RESCHEDULE MODAL --- */}
            <Dialog open={rescheduleModalOpen} onClose={() => setRescheduleModalOpen(false)} fullWidth maxWidth="xs">
                <DialogTitle sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 1 }}>
                    <EditCalendar color="primary" /> Reschedule Appointment
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ mt: 1 }}>
                        <Alert severity="info" sx={{ mb: 2 }}>Rescheduling will reset status to <b>PENDING</b>.</Alert>
                        <TextField label="New Date" type="date" fullWidth margin="normal" InputLabelProps={{ shrink: true }} value={newDate} onChange={(e) => setNewDate(e.target.value)} />
                        <TextField label="New Time" type="time" fullWidth margin="normal" InputLabelProps={{ shrink: true }} value={newTime} onChange={(e) => setNewTime(e.target.value)} />
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setRescheduleModalOpen(false)} color="inherit">Cancel</Button>
                    <Button onClick={handleRescheduleSubmit} variant="contained" color="primary">Confirm</Button>
                </DialogActions>
            </Dialog>
            
            {/* --- REVIEW MODAL --- */}
            <Dialog 
                open={reviewModalOpen} 
                onClose={() => setReviewModalOpen(false)} 
                fullWidth maxWidth="sm"
                TransitionComponent={Transition}
                PaperProps={{ sx: { borderRadius: 5, overflow: 'visible', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' } }}
            >
                <Box sx={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', color: 'white', p: 3, borderTopLeftRadius: 20, borderTopRightRadius: 20, position: 'relative', textAlign: 'center' }}>
                    <IconButton onClick={() => setReviewModalOpen(false)} sx={{ position: 'absolute', right: 8, top: 8, color: 'rgba(255,255,255,0.5)' }}><Close /></IconButton>
                    <Star sx={{ fontSize: 50, color: '#fbbf24', mb: 1, filter: 'drop-shadow(0 0 10px rgba(251, 191, 36, 0.5))' }} />
                    <Typography variant="h5" fontWeight="900">Rate Your Visit</Typography>
                    <Typography variant="body2" sx={{ opacity: 0.8, mt: 0.5 }}>How was your experience with Dr. {selectedAppt?.doctorName}?</Typography>
                </Box>

                <DialogContent sx={{ px: 4, py: 4 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        
                        {/* ERROR ALERT INSIDE MODAL */}
                        {reviewError && (
                            <Fade in={true}>
                                <Alert 
                                    severity="warning" 
                                    icon={<ErrorOutline fontSize="inherit" />}
                                    sx={{ width: '100%', mb: 3, borderRadius: 3, fontWeight: 'bold', alignItems: 'center' }}
                                >
                                    {reviewError}
                                </Alert>
                            </Fade>
                        )}

                        <Typography variant="h6" fontWeight="bold" sx={{ mb: 2, color: hoverRating !== -1 ? (hoverRating >= 4 ? '#10b981' : (hoverRating === 3 ? '#f59e0b' : '#ef4444')) : (reviewRating >= 4 ? '#10b981' : (reviewRating === 3 ? '#f59e0b' : '#ef4444')), minHeight: '32px', transition: 'color 0.3s' }}>
                            {getRatingLabel(hoverRating !== -1 ? hoverRating : reviewRating)}
                        </Typography>
                        <Rating 
                            name="simple-controlled" 
                            value={reviewRating} 
                            onChange={(event, newValue) => { if (newValue) setReviewRating(newValue); }}
                            onChangeActive={(event, newHover) => { setHoverRating(newHover); }}
                            size="large" 
                            sx={{ fontSize: '4rem', mb: 3, '& .MuiRating-iconFilled': { color: '#fbbf24', filter: 'drop-shadow(0 0 5px rgba(251, 191, 36, 0.4))' }, '& .MuiRating-iconHover': { color: '#f59e0b' } }} 
                        />
                        <TextField label="Share your thoughts..." multiline rows={4} fullWidth variant="outlined" value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} placeholder="Was the diagnosis accurate? Was the staff friendly? Tell us more!" sx={{ bgcolor: '#f8fafc', '& .MuiOutlinedInput-root': { borderRadius: 3 } }} />
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 3, justifyContent: 'center' }}>
                    <Button onClick={handleReviewSubmit} variant="contained" size="large" fullWidth sx={{ borderRadius: 3, py: 1.5, background: themeStyles.primaryGrad, fontSize: '1.1rem', fontWeight: 'bold', textTransform: 'none', boxShadow: '0 10px 20px -5px rgba(99, 102, 241, 0.4)' }}>Submit Feedback</Button>
                </DialogActions>
            </Dialog>

            <Snackbar open={toast.open} autoHideDuration={4000} onClose={() => setToast({ ...toast, open: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
                <Alert severity={toast.severity} variant="filled">{toast.msg}</Alert>
            </Snackbar>

        </Box>
    );
};

export default MyAppointments;