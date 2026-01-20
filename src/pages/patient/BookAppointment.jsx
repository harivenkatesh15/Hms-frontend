import React, { useState, useEffect, useContext } from 'react';
import { 
    Box, Typography, Paper, Grid, Button, Avatar, 
    TextField, Card, CardContent, IconButton, Chip, Stack, Snackbar, Fade, Skeleton, Grow, 
    Dialog, DialogContent, DialogActions, DialogTitle, 
    Alert, Rating, Divider, List, ListItem, ListItemAvatar, ListItemText
} from '@mui/material';
import { 
    Search, FilterList, AccessTime, ArrowBack, 
    CheckCircle, School, WorkspacePremium, 
    Star, Block, WbTwilight, WbSunny, NightsStay, 
    VerifiedUser, CalendarMonth, LocationOn, 
    LocalHospital, Comment, EventNote
} from '@mui/icons-material';
import { LocalizationProvider, DateCalendar } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';


import apiClient from '../../api/axiosClient';

import { AuthContext } from '../../context/AuthContext';


const designTheme = { 
    primaryGrad: 'linear-gradient(135deg, #00C6FF 0%, #0072FF 100%)', 
    primaryColor: '#0072FF',
    secondaryColor: '#00C6FF',
    accentColor: '#FF9F00', 
    bgColor: '#F4F7FE', 
    glass: {
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(20px)',
        boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.05)',
        border: '1px solid rgba(255, 255, 255, 0.5)',
    },
    cardShadow: '0 20px 40px -10px rgba(0, 114, 255, 0.15)'
};

const normalizeTime = (timeStr) => (timeStr && timeStr.length > 5 ? timeStr.substring(0, 5) : timeStr);

const getTimePeriod = (timeStr) => {
    if (!timeStr) return 'Morning';
    const hour = parseInt(timeStr.split(':')[0], 10);
    if (hour < 12) return 'Morning';
    if (hour < 17) return 'Afternoon';
    return 'Evening';
};

const BookAppointment = () => {
    const { token } = useContext(AuthContext);

    // --- STATES ---
    const [view, setView] = useState('LIST'); 
    const [loading, setLoading] = useState(true);
    const [doctorsList, setDoctorsList] = useState([]);
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    
    // Profile & Reviews
    const [profileOpen, setProfileOpen] = useState(false);
    const [profileDoctor, setProfileDoctor] = useState(null);
    const [doctorReviews, setDoctorReviews] = useState([]); 
    const [reviewsLoading, setReviewsLoading] = useState(false);

    // Schedule & Slots
    const [schedule, setSchedule] = useState([]);
    const [leaves, setLeaves] = useState([]);
    const [selectedDate, setSelectedDate] = useState(dayjs());
    const [allSlots, setAllSlots] = useState([]); 
    const [slotsLoading, setSlotsLoading] = useState(false);
    
    // Booking Actions
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [successOpen, setSuccessOpen] = useState(false);
    const [reason, setReason] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    // --- 1. INITIAL LOAD (Doctors) ---
    useEffect(() => {
        const fetchDoctors = async () => {
            try {
                // 🔴 CHANGE: Use apiClient
                const res = await apiClient.get('/user/doctors');
                const data = Array.isArray(res.data) ? res.data : [];
                setDoctorsList(data);
            } catch (err) { 
                console.error(err);
                setErrorMsg("Could not connect to the server.");
            } finally { 
                setLoading(false); 
            }
        };
        fetchDoctors();
    }, []);

    // --- 2. FETCH REVIEWS (Real-Time) ---
    const handleViewProfile = async (doc) => {
        setProfileDoctor(doc);
        setProfileOpen(true);
        setReviewsLoading(true);
        setDoctorReviews([]); 

        try {
            // 🔴 CHANGE: Use apiClient
            const res = await apiClient.get(`/reviews/doctor/${doc.id}`);
            setDoctorReviews(res.data || []);
        } catch (err) {
            console.log("No reviews found or API error", err);
            setDoctorReviews([]); 
        } finally {
            setReviewsLoading(false);
        }
    };

    // --- 3. HANDLER: SELECT DOCTOR ---
    const handleDoctorSelect = async (doc) => {
        if (!doc || !doc.id) return; 
        setSelectedDoctor(doc);
        setView('BOOKING');
        setAllSlots([]); 
        setSchedule([]); 
        setLeaves([]);

        try {
            // 🔴 CHANGE: Use apiClient for parallel requests
            const [schedRes, leaveRes] = await Promise.all([
                apiClient.get(`/doctors/schedule/${doc.id}`),
                apiClient.get(`/doctors/leaves/${doc.id}`)
            ]);

            const cleanSchedule = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'].map(day => {
                const found = (schedRes.data || []).find(d => d.dayOfWeek === day);
                const isAvail = found ? (found.isAvailable ?? found.available ?? false) : false;
                return found ? { ...found, isAvailable: isAvail } : { dayOfWeek: day, isAvailable: false };
            });

            setSchedule(cleanSchedule);
            setLeaves(leaveRes.data || []);
        } catch (err) {
            console.error("Error fetching schedule details", err);
        }
    };

    // --- 4. GENERATE SLOTS ---
    useEffect(() => {
        if (view !== 'BOOKING' || !selectedDoctor) return;

        const generateSlots = async () => {
            setSlotsLoading(true);
            try {
                const dateStr = selectedDate.format('YYYY-MM-DD');
                const isLeave = (leaves || []).some(l => l.leaveDate === dateStr);
                if (isLeave) { setAllSlots([]); setSlotsLoading(false); return; }

                const jsDay = selectedDate.day(); 
                const dayName = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'][jsDay];
                const rule = (schedule || []).find(s => s.dayOfWeek === dayName);

                if (!rule || !rule.isAvailable || !rule.startTime || !rule.endTime) { 
                    setAllSlots([]); setSlotsLoading(false); return; 
                }

                let blockedTimes = [];
                let bookedTimes = [];

                try {
                    const startT = dateStr + 'T00:00:00';
                    const endT = dateStr + 'T23:59:59';
                    
                    // 🔴 CHANGE: Use apiClient
                    const [blockedRes, bookedRes] = await Promise.all([
                        apiClient.get(`/doctors/slots/blocked/${selectedDoctor.id}?start=${startT}&end=${endT}`),
                        apiClient.get(`/appointments/doctor/${selectedDoctor.id}/date/${dateStr}`) 
                    ]);
                    if(Array.isArray(blockedRes.data)) blockedTimes = blockedRes.data.map(b => dayjs(b.slotDateTime).format('HH:mm'));
                    if(Array.isArray(bookedRes.data)) bookedTimes = bookedRes.data.map(b => normalizeTime(b.time));
                } catch (err) { console.log("Warning fetching slots:", err); }

                const generated = [];
                let current = dayjs(`${dateStr} ${rule.startTime}`);
                const end = dayjs(`${dateStr} ${rule.endTime}`);
                const duration = rule.slotDuration || 30;

                while (current.isBefore(end)) {
                    const timeStr = current.format('HH:mm');
                    const nextTime = current.add(duration, 'minute');
                    const isBreak = (rule.breaks || []).some(brk => {
                        const bStart = dayjs(`${dateStr} ${brk.startTime}`);
                        const bEnd = dayjs(`${dateStr} ${brk.endTime}`);
                        return (current.isSame(bStart) || current.isAfter(bStart)) && current.isBefore(bEnd);
                    });

                    if (!isBreak && (nextTime.isBefore(end) || nextTime.isSame(end))) {
                        let status = 'AVAILABLE';
                        if (blockedTimes.includes(timeStr)) status = 'BLOCKED';
                        else if (bookedTimes.includes(timeStr)) status = 'BOOKED';
                        else if (selectedDate.isSame(dayjs(), 'day') && current.isBefore(dayjs())) status = 'PASSED';
                        generated.push({ time: timeStr, status, period: getTimePeriod(timeStr) });
                    }
                    current = nextTime;
                }
                setAllSlots(generated);
            } catch (err) {
                console.error("Slot generation error", err);
                setAllSlots([]);
            } finally {
                setSlotsLoading(false);
            }
        };
        generateSlots();
    }, [selectedDate, schedule, leaves, selectedDoctor, view]);

    const handleConfirmBooking = async () => {
        if (!selectedSlot || !selectedDate || !selectedDoctor) return;
        const formattedTime = selectedSlot.length === 5 ? selectedSlot + ":00" : selectedSlot;
        const formattedDate = selectedDate.format('YYYY-MM-DD');
        const payload = { doctorId: selectedDoctor.id, date: formattedDate, time: formattedTime, reason: reason || "Regular Checkup" };

        try {
            // 🔴 CHANGE: Use apiClient.post
            await apiClient.post('/appointments/book', payload);
            setConfirmOpen(false); setSuccessOpen(true); setReason('');
        } catch (err) {
            const serverMessage = err.response?.data ? err.response.data : "Server not responding.";
            setErrorMsg(`Error: ${serverMessage}`); setConfirmOpen(false);
        }
    };

    const renderSlotSection = (period, icon, label) => {
        const slotsInPeriod = allSlots.filter(s => s.period === period);
        if (slotsInPeriod.length === 0) return null;
        return (
            <Box sx={{ mb: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
                    <Box sx={{ p: 1, bgcolor: '#e0f2fe', borderRadius: '50%', color: designTheme.primaryColor }}>{icon}</Box>
                    <Typography variant="subtitle1" fontWeight="700" sx={{ color: '#0f172a' }}>{label}</Typography>
                </Box>
                <Grid container spacing={2}>
                    {slotsInPeriod.map((slot) => {
                        const isAvailable = slot.status === 'AVAILABLE';
                        const isBooked = slot.status === 'BOOKED';
                        const isBlocked = slot.status === 'BLOCKED' || slot.status === 'PASSED';
                        const isSelected = selectedSlot === slot.time;
                        return (
                            <Grid item xs={4} sm={3} md={2} key={slot.time}>
                                <Button 
                                    fullWidth disabled={!isAvailable}
                                    onClick={() => { setSelectedSlot(slot.time); setConfirmOpen(true); }}
                                    sx={{ 
                                        py: 1.5, borderRadius: '12px', fontWeight: 'bold', 
                                        boxShadow: isSelected ? '0 8px 15px -3px rgba(0, 114, 255, 0.4)' : 'none',
                                        background: isSelected ? designTheme.primaryGrad : (isBooked ? '#fee2e2' : isBlocked ? '#f1f5f9' : 'white'),
                                        color: isSelected ? 'white' : (isBooked ? '#ef4444' : isBlocked ? '#94a3b8' : '#0f172a'),
                                        border: isAvailable && !isSelected ? '1px solid #e2e8f0' : 'none',
                                        '&:hover': { background: isAvailable ? (isSelected ? designTheme.primaryGrad : '#f0f9ff') : undefined, transform: isAvailable ? 'translateY(-2px)' : 'none' },
                                    }}
                                >
                                    {isBooked ? "Booked" : isBlocked ? "Closed" : slot.time}
                                </Button>
                            </Grid>
                        )
                    })}
                </Grid>
            </Box>
        );
    };

    const filteredDoctors = doctorsList.filter(doc => {
        const matchesSearch = (doc.fullName || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
                              (doc.specialization || '').toLowerCase().includes(searchTerm.toLowerCase());
        const status = doc.status ? String(doc.status).toUpperCase() : '';
        const isApproved = status === 'APPROVED' || status === 'ACTIVE';
        return matchesSearch && isApproved;
    });

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Box sx={{ display: 'flex', minHeight: '100vh', width: '100%', bgcolor: designTheme.bgColor }}>
                
                <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 5 }, transition: '0.3s' }}>
                    
                    {/* === VIEW 1: SEARCH DOCTORS === */}
                    {view === 'LIST' && (
                        <Fade in={true}>
                            <Box maxWidth="xl" mx="auto">
                                <Box sx={{ mb: 6, display: 'flex', flexDirection: { xs: 'column', md: 'row' }, justifyContent: 'space-between', alignItems: 'center', gap: 3 }}>
                                    <Box>
                                        <Typography variant="h3" fontWeight="900" sx={{ letterSpacing: -1, color: '#0f172a', mb: 1 }}>
                                            Book an <span style={{ background: designTheme.primaryGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Appointment</span>
                                        </Typography>
                                        <Typography variant="body1" color="text.secondary" fontWeight="500">
                                            Connect with top specialists for your health needs.
                                        </Typography>
                                    </Box>
                                    
                                    <Paper sx={{ ...designTheme.glass, p: '6px 20px', display: 'flex', alignItems: 'center', width: { xs: '100%', md: 450 }, borderRadius: '30px' }}>
                                        <Search sx={{ color: designTheme.primaryColor }} />
                                        <TextField 
                                            fullWidth placeholder="Search Doctor or Specialty..." variant="standard"
                                            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                                            InputProps={{ disableUnderline: true, sx: { px: 2, fontWeight: 500, color: '#334155' } }}
                                        />
                                        <IconButton sx={{ bgcolor: '#f1f5f9', color: designTheme.secondaryColor }}><FilterList fontSize="small" /></IconButton>
                                    </Paper>
                                </Box>

                                {loading ? (
                                    <Grid container spacing={3}>
                                        {[1,2,3,4].map(i => <Grid item xs={12} sm={6} md={4} lg={3} key={i}><Skeleton variant="rectangular" height={280} sx={{ borderRadius: 6 }} /></Grid>)}
                                    </Grid>
                                ) : filteredDoctors.length === 0 ? (
                                    <Alert severity="info" sx={{ borderRadius: 3, bgcolor: 'white', border: '1px solid #e2e8f0' }}>No approved doctors found.</Alert>
                                ) : (
                                    <Grid container spacing={4}>
                                        {filteredDoctors.map((doc, index) => (
                                            <Grow in={true} timeout={(index + 1) * 200} key={doc.id || index}>
                                                <Grid item xs={12} sm={6} md={4} lg={3}>
                                                    <Card 
                                                        elevation={0}
                                                        sx={{ 
                                                            borderRadius: '24px', overflow: 'visible', mt: 4, bgcolor: 'white',
                                                            boxShadow: designTheme.cardShadow, position: 'relative',
                                                            transition: '0.3s', 
                                                            '&:hover': { transform: 'translateY(-10px)', boxShadow: '0 25px 50px -12px rgba(0, 114, 255, 0.25)' }
                                                        }}
                                                    >
                                                        {/* RATING BADGE ON CARD */}
                                                        <Box sx={{ position: 'absolute', top: 20, right: 20, zIndex: 2, bgcolor: 'white', py: 0.5, px: 1.5, borderRadius: 10, display: 'flex', alignItems: 'center', gap: 0.5, boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
                                                            <Star sx={{ fontSize: 16, color: designTheme.accentColor }} />
                                                            <Typography variant="caption" fontWeight="bold">
                                                                {doc.averageRating && doc.averageRating > 0 ? doc.averageRating.toFixed(1) : "New"}
                                                            </Typography>
                                                        </Box>

                                                        {/* Gradient Header */}
                                                        <Box sx={{ height: 100, background: designTheme.primaryGrad, borderRadius: '24px 24px 0 0', position: 'relative', overflow: 'hidden' }}>
                                                            <LocalHospital sx={{ position: 'absolute', color: 'white', opacity: 0.15, fontSize: 120, right: -20, top: -20 }} />
                                                        </Box>

                                                        {/* Avatar */}
                                                        <Box sx={{ position: 'absolute', top: 55, left: '50%', transform: 'translateX(-50%)', zIndex: 5 }}>
                                                            <Avatar src={doc.profileImage} sx={{ width: 90, height: 90, border: '5px solid white', boxShadow: '0 8px 20px rgba(0,0,0,0.1)' }} />
                                                        </Box>

                                                        <CardContent sx={{ pt: 8, pb: 4, textAlign: 'center' }}>
                                                            <Box display="flex" justifyContent="center" alignItems="center" gap={0.5}>
                                                                <Typography variant="h6" fontWeight="800" sx={{ color: '#0f172a' }}>{doc.fullName}</Typography>
                                                                <VerifiedUser sx={{ fontSize: 18, color: designTheme.primaryColor }} />
                                                            </Box>
                                                            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>{doc.qualification || "MBBS"}</Typography>
                                                            <Typography variant="caption" sx={{ color: '#00C6FF', fontWeight: 'bold', display: 'block', mb: 3 }}>
                                                                {doc.specialization || "General Physician"}
                                                            </Typography>
                                                            
                                                            <Stack spacing={1.5}>
                                                                <Button 
                                                                    fullWidth variant="contained" 
                                                                    onClick={() => handleDoctorSelect(doc)} 
                                                                    sx={{ borderRadius: '12px', py: 1.2, textTransform: 'none', fontWeight: 'bold', background: designTheme.primaryGrad, boxShadow: '0 4px 15px rgba(0, 114, 255, 0.3)' }}
                                                                >
                                                                    Book Appointment
                                                                </Button>
                                                                <Button 
                                                                    fullWidth variant="text" 
                                                                    onClick={(e) => { e.stopPropagation(); handleViewProfile(doc); }} 
                                                                    sx={{ borderRadius: '12px', textTransform: 'none', fontWeight: 'bold', color: '#64748b' }}
                                                                >
                                                                    View Profile
                                                                </Button>
                                                            </Stack>
                                                        </CardContent>
                                                    </Card>
                                                </Grid>
                                            </Grow>
                                        ))}
                                    </Grid>
                                )}
                            </Box>
                        </Fade>
                    )}

                    {/* === VIEW 2: BOOKING === */}
                    {view === 'BOOKING' && selectedDoctor && (
                        <Fade in={true}>
                            <Box maxWidth="xl" mx="auto">
                                <Button startIcon={<ArrowBack />} onClick={() => setView('LIST')} sx={{ mb: 3, color: '#64748b', fontWeight: 'bold', borderRadius: 2 }}>Back to Doctors</Button>
                                <Grid container spacing={4}>
                                    <Grid item xs={12} md={4}>
                                        <Card elevation={0} sx={{ borderRadius: '24px', overflow: 'hidden', boxShadow: designTheme.cardShadow, bgcolor: 'white' }}>
                                            <Box sx={{ p: 4, background: '#0f172a', color: 'white', display: 'flex', alignItems: 'center', gap: 2.5 }}>
                                                <Avatar src={selectedDoctor.profileImage} sx={{ width: 70, height: 70, border: '3px solid #38bdf8' }} />
                                                <Box>
                                                    <Typography variant="h6" fontWeight="bold">Dr. {selectedDoctor.fullName}</Typography>
                                                    <Typography variant="body2" sx={{ opacity: 0.8 }}>{selectedDoctor.specialization}</Typography>
                                                    {/* Rating in Booking View */}
                                                    <Box display="flex" alignItems="center" gap={0.5} mt={0.5}>
                                                        <Star sx={{ fontSize: 16, color: '#f59e0b' }} />
                                                        <Typography variant="caption" sx={{ color: 'white' }}>
                                                            {selectedDoctor.averageRating && selectedDoctor.averageRating > 0
                                                                ? selectedDoctor.averageRating.toFixed(1) 
                                                                : "New"} 
                                                            ({selectedDoctor.totalReviews || 0} reviews)
                                                        </Typography>
                                                    </Box>
                                                </Box>
                                            </Box>
                                            <Box sx={{ p: 2 }}>
                                                <Typography variant="subtitle2" fontWeight="bold" sx={{ px: 2, pt: 2, color: '#64748b' }}>SELECT DATE</Typography>
                                                <DateCalendar value={selectedDate} onChange={(newValue) => setSelectedDate(newValue)} disablePast sx={{ width: '100%', '& .MuiPickersDay-root.Mui-selected': { bgcolor: designTheme.primaryColor }, '& .MuiPickersDay-root:hover': { bgcolor: '#e0f2fe' } }} />
                                            </Box>
                                        </Card>
                                    </Grid>
                                    <Grid item xs={12} md={8}>
                                        <Paper sx={{ p: 4, borderRadius: '24px', minHeight: 600, bgcolor: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 5, flexWrap: 'wrap', gap: 2 }}>
                                                <Box>
                                                    <Typography variant="h5" fontWeight="900" sx={{ color: '#0f172a' }}>Available Slots</Typography>
                                                    <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}><CalendarMonth fontSize="small" color="action" /> {selectedDate.format('dddd, MMMM D, YYYY')}</Typography>
                                                </Box>
                                                <Stack direction="row" spacing={1.5}>
                                                    <Chip icon={<CheckCircle sx={{fontSize: 14}}/>} size="small" label="Available" sx={{ bgcolor: 'white', border: '1px solid #e2e8f0' }} />
                                                    <Chip icon={<CheckCircle sx={{color: 'white !important', fontSize: 14}}/>} size="small" label="Selected" sx={{ background: designTheme.primaryGrad, color: 'white', border: 'none' }} />
                                                    <Chip icon={<Block sx={{fontSize: 14}}/>} size="small" label="Busy" sx={{ bgcolor: '#f1f5f9', color: '#94a3b8' }} />
                                                </Stack>
                                            </Box>
                                            {slotsLoading ? (
                                                <Box sx={{ pt: 2 }}>
                                                    <Grid container spacing={2}>{[1,2,3,4,5,6,7,8].map(i => <Grid item xs={3} key={i}><Skeleton variant="rounded" height={45} sx={{ borderRadius: 3 }} /></Grid>)}</Grid>
                                                </Box>
                                            ) : allSlots.length === 0 ? (
                                                <Box sx={{ textAlign: 'center', py: 10, bgcolor: '#f8fafc', borderRadius: 4, border: '2px dashed #e2e8f0' }}><AccessTime sx={{ fontSize: 60, mb: 2, color: '#cbd5e1' }} /><Typography variant="h6" fontWeight="bold" color="text.secondary">No Slots Available</Typography><Typography variant="body2" color="text.secondary">Please try selecting another date.</Typography></Box>
                                            ) : (
                                                <Box>
                                                    {renderSlotSection('Morning', <WbTwilight fontSize="small" />, 'Morning Sessions')}
                                                    {renderSlotSection('Afternoon', <WbSunny fontSize="small" />, 'Afternoon Sessions')}
                                                    {renderSlotSection('Evening', <NightsStay fontSize="small" />, 'Evening Sessions')}
                                                </Box>
                                            )}
                                        </Paper>
                                    </Grid>
                                </Grid>
                            </Box>
                        </Fade>
                    )}

                    {/* === PROFILE MODAL (WITH REAL-TIME REVIEWS) === */}
                    <Dialog open={profileOpen} onClose={() => setProfileOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: '24px', overflow: 'hidden' } }}>
                        {profileDoctor && (
                            <>
                                <Box sx={{ background: designTheme.primaryGrad, p: 4, color: 'white', position: 'relative' }}>
                                    <IconButton onClick={() => setProfileOpen(false)} sx={{ position: 'absolute', top: 10, right: 10, color: 'white' }}>X</IconButton>
                                    <Box sx={{ display: 'flex', gap: 3, alignItems: 'center' }}>
                                        <Avatar src={profileDoctor.profileImage} sx={{ width: 80, height: 80, border: '4px solid rgba(255,255,255,0.3)' }} />
                                        <Box>
                                            <Typography variant="h5" fontWeight="900">{profileDoctor.fullName}</Typography>
                                            <Chip label={profileDoctor.specialization} size="small" sx={{ mt: 1, bgcolor: 'rgba(255,255,255,0.25)', color: 'white', fontWeight: 'bold' }} />
                                        </Box>
                                    </Box>
                                </Box>
                                <DialogContent sx={{ p: 4 }}>
                                    {/* Stats */}
                                    <Grid container spacing={2} sx={{ mb: 4 }}>
                                        <Grid item xs={4}><Paper elevation={0} sx={{ p: 2, textAlign: 'center', bgcolor: '#f0f9ff', borderRadius: 3, color: '#0369a1' }}><WorkspacePremium /><Typography variant="h6" fontWeight="900">${profileDoctor.consultationFee}</Typography><Typography variant="caption" fontWeight="bold">Fee</Typography></Paper></Grid>
                                        <Grid item xs={4}><Paper elevation={0} sx={{ p: 2, textAlign: 'center', bgcolor: '#fff7ed', borderRadius: 3, color: '#c2410c' }}><Star /><Typography variant="h6" fontWeight="900">{profileDoctor.averageRating ? profileDoctor.averageRating.toFixed(1) : "New"}</Typography><Typography variant="caption" fontWeight="bold">Rating</Typography></Paper></Grid>
                                        <Grid item xs={4}><Paper elevation={0} sx={{ p: 2, textAlign: 'center', bgcolor: '#f0fdf4', borderRadius: 3, color: '#15803d' }}><AccessTime /><Typography variant="h6" fontWeight="900">{profileDoctor.experience}</Typography><Typography variant="caption" fontWeight="bold">Exp</Typography></Paper></Grid>
                                    </Grid>
                                    <Stack spacing={2} sx={{ bgcolor: '#f8fafc', p: 3, borderRadius: 3, mb: 4 }}>
                                        <Box display="flex" gap={2} alignItems="center"><LocationOn sx={{ color: '#94a3b8' }} /><Typography variant="body2" fontWeight="600" color="#334155">{profileDoctor.location || "City Hospital, Main Wing"}</Typography></Box>
                                        <Box display="flex" gap={2} alignItems="center"><School sx={{ color: '#94a3b8' }} /><Typography variant="body2" fontWeight="600" color="#334155">{profileDoctor.qualification}</Typography></Box>
                                    </Stack>

                                    {/* ✅ REAL-TIME REVIEWS SECTION */}
                                    <Box>
                                        <Typography variant="h6" fontWeight="bold" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <Comment color="primary" /> Patient Reviews
                                        </Typography>
                                        <Divider sx={{ mb: 2 }} />
                                        
                                        {reviewsLoading ? (
                                            <Skeleton variant="rectangular" height={100} sx={{ borderRadius: 2 }} />
                                        ) : doctorReviews.length > 0 ? (
                                            <List sx={{ maxHeight: 300, overflow: 'auto' }}>
                                                {doctorReviews.map((review, idx) => (
                                                    <React.Fragment key={review.id || idx}>
                                                        <ListItem alignItems="flex-start" sx={{ px: 0 }}>
                                                            <ListItemAvatar>
                                                                <Avatar sx={{ bgcolor: designTheme.secondaryColor, fontWeight: 'bold' }}>
                                                                    {review.patientName ? review.patientName.charAt(0).toUpperCase() : "P"}
                                                                </Avatar>
                                                            </ListItemAvatar>
                                                            <ListItemText
                                                                primary={
                                                                    <Box display="flex" justifyContent="space-between" alignItems="center">
                                                                        <Typography variant="subtitle2" fontWeight="bold">{review.patientName || "Anonymous"}</Typography>
                                                                        <Stack direction="row" alignItems="center" spacing={0.5}>
                                                                            <Rating value={review.rating} readOnly size="small" />
                                                                            <Typography variant="caption" color="text.secondary">({review.rating})</Typography>
                                                                        </Stack>
                                                                    </Box>
                                                                }
                                                                secondary={
                                                                    <Box>
                                                                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, fontStyle: 'italic' }}>
                                                                            "{review.comment}"
                                                                        </Typography>
                                                                        {/* ✅ Using ReviewDTO Fields */}
                                                                        {review.appointmentDate && (
                                                                            <Stack direction="row" alignItems="center" gap={0.5} mt={1}>
                                                                                <EventNote sx={{ fontSize: 12, color: 'text.disabled' }} />
                                                                                <Typography variant="caption" color="text.disabled">
                                                                                    Visited on {dayjs(review.appointmentDate).format('MMM D, YYYY')} 
                                                                                    {review.appointmentReason && ` for ${review.appointmentReason}`}
                                                                                </Typography>
                                                                            </Stack>
                                                                        )}
                                                                    </Box>
                                                                }
                                                            />
                                                        </ListItem>
                                                        <Divider component="li" variant="inset" />
                                                    </React.Fragment>
                                                ))}
                                            </List>
                                        ) : (
                                            // ✅ NO REVIEWS STATE
                                            <Box sx={{ textAlign: 'center', py: 4, bgcolor: '#f8fafc', borderRadius: 2, border: '1px dashed #cbd5e1' }}>
                                                <Typography variant="body2" color="text.secondary" fontWeight="bold">No reviews yet.</Typography>
                                                <Typography variant="caption" color="text.disabled">Patients haven't shared their feedback for this doctor yet.</Typography>
                                            </Box>
                                        )}
                                    </Box>
                                </DialogContent>
                                <DialogActions sx={{ p: 3, pt: 0 }}>
                                    <Button fullWidth variant="contained" onClick={() => { setProfileOpen(false); handleDoctorSelect(profileDoctor); }} sx={{ py: 1.5, borderRadius: 3, background: designTheme.primaryGrad, fontWeight: 'bold', boxShadow: '0 4px 15px rgba(0, 114, 255, 0.3)' }}>Book Appointment</Button>
                                </DialogActions>
                            </>
                        )}
                    </Dialog>

                    {/* Modals for Confirm & Success */}
                    <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 4 } }}>
                        <DialogTitle fontWeight="900">Confirm Booking</DialogTitle>
                        <DialogContent>
                            <Box sx={{ textAlign: 'center', mb: 3 }}>
                                <Typography variant="body2" color="text.secondary">You are booking an appointment for</Typography>
                                <Typography variant="h6" color={designTheme.primaryColor} fontWeight="bold" sx={{ mt: 1 }}>{selectedDate.format('MMM D')} at {selectedSlot}</Typography>
                            </Box>
                            <TextField fullWidth label="Reason for Visit" multiline rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="E.g., Fever..." />
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
                            <Button variant="contained" onClick={handleConfirmBooking}>Confirm</Button>
                        </DialogActions>
                    </Dialog>
                    
                    <Dialog open={successOpen} onClose={() => {setSuccessOpen(false); setView('LIST')}} maxWidth="xs" fullWidth PaperProps={{sx: {borderRadius: 4, textAlign: 'center', p:2}}}>
                        <DialogContent>
                            <CheckCircle sx={{ fontSize: 50, color: 'success.main', mb: 2 }} />
                            <Typography variant="h6" fontWeight="bold">Booking Confirmed!</Typography>
                            <Button fullWidth variant="contained" onClick={()=>{setSuccessOpen(false); setView('LIST')}} sx={{ mt: 2 }}>Done</Button>
                        </DialogContent>
                    </Dialog>
                    
                    <Snackbar open={!!errorMsg} autoHideDuration={6000} onClose={() => setErrorMsg('')}><Alert severity="error">{errorMsg}</Alert></Snackbar>
                </Box>
            </Box>
        </LocalizationProvider>
    );
};

export default BookAppointment;