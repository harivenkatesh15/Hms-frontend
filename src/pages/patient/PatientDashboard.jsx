import React, { useState, useContext, useEffect } from 'react';
import { 
    Box, Grid, Typography, Paper, Avatar, IconButton, useTheme, Chip, 
    CircularProgress, Button, Stack, LinearProgress, alpha, useMediaQuery
} from '@mui/material';
import { 
    LineChart, Line, ResponsiveContainer, YAxis 
} from 'recharts';

import apiClient from '../../api/axiosClient';

import dayjs from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter'; 
import { useNavigate } from 'react-router-dom';

// --- Context ---
import { AuthContext } from '../../context/AuthContext';
import ThemeToggle from '../../components/ThemeToggle'; 
import CompleteProfileModal from '../../components/CompleteProfileModal'; 

// --- Icons ---
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import BloodtypeIcon from '@mui/icons-material/Bloodtype'; 
import MonitorHeartIcon from '@mui/icons-material/MonitorHeart'; 
import WaterDropIcon from '@mui/icons-material/WaterDrop'; 
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import LocalPharmacyIcon from '@mui/icons-material/LocalPharmacy';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import WbSunnyIcon from '@mui/icons-material/WbSunny';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';

dayjs.extend(isSameOrAfter);

// --- THEME COLORS ---
const themeColors = {
    primaryDark: '#0e7490',
    primaryMain: '#06b6d4',
    primaryLight: '#cffafe',
    successBg: '#ecfdf5',
    successText: '#047857',
    warningBg: '#fff7ed',
    warningText: '#c2410c',
};

// --- PREMIUM VITAL GRADIENTS ---
const vitalGradients = {
    heart: 'linear-gradient(135deg, #F86C96 0%, #9E5BE0 100%)', 
    pressure: 'linear-gradient(135deg, #A073F3 0%, #4DB8FF 100%)', 
    glucose: 'linear-gradient(135deg, #54C3FF 0%, #3EE699 100%)', 
    weight: 'linear-gradient(135deg, #A7E463 0%, #E3E665 100%)', 
};

// --- HELPER: Status Styles ---
const getStatusStyles = (status) => {
    const s = status?.toUpperCase();
    if (s === 'CONFIRMED' || s === 'APPROVED') {
        return { 
            bg: themeColors.successBg, color: themeColors.successText, 
            icon: <CheckCircleIcon sx={{ fontSize: 16 }} />,
            cardBg: alpha(themeColors.successBg, 0.5)
        };
    } else if (s === 'PENDING') {
        return { 
            bg: themeColors.warningBg, color: themeColors.warningText, 
            icon: <HourglassEmptyIcon sx={{ fontSize: 16 }} />,
            cardBg: alpha(themeColors.warningBg, 0.5)
        };
    }
    return { bg: '#f1f5f9', color: '#64748b', icon: null, cardBg: '#f8fafc' };
};

// --- Mock Data ---
const wavyData = [{v: 65}, {v: 72}, {v: 68}, {v: 75}, {v: 70}, {v: 78}, {v: 74}];

// --- COMPONENT: Premium Vital Card ---
const VitalCard = ({ title, value, unit, unitBelow, icon, gradient, data }) => (
    <Paper sx={{ 
        p: 3, borderRadius: '24px', height: '100%', position: 'relative', overflow: 'hidden',
        background: gradient, color: 'white',
        boxShadow: '0 15px 30px -10px rgba(0,0,0,0.2)',
        transition: 'transform 0.3s, box-shadow 0.3s', 
        '&:hover': { transform: 'translateY(-5px)', boxShadow: '0 20px 40px -10px rgba(0,0,0,0.3)' },
        display: 'flex', flexDirection: 'column'
    }}>
        <Box sx={{ mb: 2 }}>
            <Box sx={{ display: 'inline-flex', p: 1.2, bgcolor: 'rgba(255,255,255,0.2)', borderRadius: '50%', backdropFilter: 'blur(10px)' }}>
                {icon}
            </Box>
        </Box>
        <Typography variant="caption" sx={{ opacity: 0.9, textTransform: 'uppercase', letterSpacing: 1.2, fontWeight: 700, fontSize: '0.75rem' }}>
            {title}
        </Typography>
        <Box sx={{ mt: 0.5, mb: 2, flexGrow: 1 }}>
            <Typography variant="h3" fontWeight="900" sx={{ lineHeight: 1 }}>
                {value}
                {!unitBelow && <Typography component="span" variant="h6" sx={{ opacity: 0.9, fontWeight: 500, ml: 1 }}>{unit}</Typography>}
            </Typography>
            {unitBelow && <Typography variant="body1" sx={{ opacity: 0.9, fontWeight: 500, mt: 0.5 }}>{unit}</Typography>}
        </Box>
        <Box sx={{ height: 50, width: '110%', ml: '-5%', mb: -1, opacity: 0.8 }}>
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data || wavyData}>
                    <YAxis hide domain={['dataMin - 5', 'dataMax + 5']} /> 
                    <Line type="natural" dataKey="v" stroke="#fff" strokeWidth={3} dot={false} />
                </LineChart>
            </ResponsiveContainer>
        </Box>
    </Paper>
);

const PatientDashboard = () => {
    const { user, token } = useContext(AuthContext);
    const theme = useTheme(); 
    const navigate = useNavigate();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    const [loading, setLoading] = useState(true);
    const [appointments, setAppointments] = useState([]);
    const [showProfileModal, setShowProfileModal] = useState(false);
    const [waterIntake, setWaterIntake] = useState(4);
    const [currentMonth, setCurrentMonth] = useState(dayjs());

    // --- Fetch Real Data ---
    useEffect(() => {
        if (user?.status === 'NEW') setShowProfileModal(true);

        const fetchDashboardData = async () => {
            setLoading(true);
            try {
                // 🔴 CHANGE: Use apiClient (Cleaner)
                const aptRes = await apiClient.get('/appointments/patient/my');
                
                const today = dayjs().startOf('day'); 
                const upcoming = aptRes.data
                    .filter(a => {
                        const aptDate = dayjs(a.date);
                        const status = a.status?.toUpperCase();
                        const isValidStatus = ['PENDING', 'CONFIRMED', 'APPROVED'].includes(status);
                        const isFuture = aptDate.isSameOrAfter(today);
                        return isValidStatus && isFuture;
                    })
                    .sort((a, b) => dayjs(a.date).diff(dayjs(b.date)));

                setAppointments(upcoming);

            } catch (err) {
                console.error("Error fetching dashboard data", err);
            } finally {
                setLoading(false);
            }
        };

        if (token) fetchDashboardData();
    }, [token, user]);

    // --- Helpers ---
    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good Morning';
        if (hour < 18) return 'Good Afternoon';
        return 'Good Evening';
    };

    const generateCalendar = () => {
        const startOfMonth = currentMonth.startOf('month');
        const endOfMonth = currentMonth.endOf('month');
        const startDate = startOfMonth.startOf('week');
        const endDate = endOfMonth.endOf('week');
        
        const calendar = [];
        let day = startDate;
        while (day.isBefore(endDate)) {
            calendar.push(day);
            day = day.add(1, 'day');
        }
        return calendar;
    };

    const hasAppointmentOnDate = (date) => {
        return appointments.some(apt => dayjs(apt.date).isSame(date, 'day'));
    };

    return (
        <Box sx={{ color: 'text.primary', minHeight: '100%', p: { xs: 2, md: 4 }, bgcolor: theme.palette.mode === 'dark' ? 'transparent' : '#f4f7fb' }}>
            
            {/* Header */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
                <Box>
                    <Typography variant="h4" fontWeight="900" sx={{ background: `linear-gradient(135deg, ${themeColors.primaryDark}, ${themeColors.primaryMain})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: -0.5 }}>
                        Patient Portal
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5, fontWeight: 500 }}>
                        <WbSunnyIcon sx={{ color: '#f59e0b', fontSize: 18 }} /> {dayjs().format('dddd, MMMM D, YYYY')}
                    </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                    <ThemeToggle />
                    <IconButton sx={{ bgcolor: 'white', boxShadow: '0 4px 10px rgba(0,0,0,0.05)', '&:hover':{bgcolor:'#f8fafc'} }}><NotificationsNoneIcon /></IconButton>
                    <Avatar sx={{ bgcolor: themeColors.primaryMain, width: 45, height: 45, fontWeight: 'bold', boxShadow: `0 4px 15px ${alpha(themeColors.primaryMain, 0.4)}` }}>
                        {user?.fullName?.charAt(0) || 'P'}
                    </Avatar>
                </Box>
            </Box>

            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 10 }}><CircularProgress sx={{ color: themeColors.primaryMain }} /></Box>
            ) : (
                <Grid container spacing={3}>
                    
                    {/* LEFT COLUMN */}
                    <Grid item xs={12} md={8}>
                        
                        {/* Welcome Banner */}
                        <Paper elevation={0} sx={{ 
                            p: 4, borderRadius: '24px', mb: 5, 
                            background: `linear-gradient(135deg, ${themeColors.primaryDark} 0%, ${themeColors.primaryMain} 100%)`,
                            color: 'white', position: 'relative', overflow: 'hidden',
                            boxShadow: `0 20px 40px -15px ${alpha(themeColors.primaryDark, 0.5)}`
                        }}>
                            <Box sx={{ position: 'relative', zIndex: 1 }}>
                                <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ textShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                                    {getGreeting()}, {user?.fullName}.
                                </Typography>
                                <Typography variant="body1" sx={{ maxWidth: '85%', mb: 3, opacity: 0.95, lineHeight: 1.6 }}>
                                    Welcome to your personal health dashboard. Review your vitals and check your upcoming schedule below.
                                </Typography>
                                <Button 
                                    variant="contained" 
                                    onClick={() => navigate('/patient/book-appointment')}
                                    sx={{ 
                                        bgcolor: 'white', color: themeColors.primaryDark, borderRadius: 4, px: 4, py: 1.2, fontWeight: 'bold', 
                                        boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
                                        '&:hover': { bgcolor: '#f8fafc', transform: 'translateY(-2px)', boxShadow: '0 8px 20px rgba(0,0,0,0.15)' },
                                        transition: 'all 0.3s'
                                    }}
                                >
                                    Book Appointment
                                </Button>
                            </Box>
                            <LocalPharmacyIcon sx={{ position: 'absolute', right: -30, bottom: -40, fontSize: 240, opacity: 0.1, transform: 'rotate(-15deg)' }} />
                        </Paper>

                        {/* PREMIUM VITALS SECTION */}
                        <Typography variant="h5" fontWeight="900" sx={{ mb: 3, color: '#1e293b' }}>Health Overview</Typography>
                        <Grid container spacing={3} sx={{ mb: 5 }}>
                            <Grid item xs={12} sm={6} md={3}>
                                <VitalCard 
                                    title="Heart Rate" value="72" unit="bpm" 
                                    icon={<MonitorHeartIcon fontSize="small" />} 
                                    gradient={vitalGradients.heart} 
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <VitalCard 
                                    title="Pressure" value="118/75" unit="mmHg" unitBelow
                                    icon={<BloodtypeIcon fontSize="small" />} 
                                    gradient={vitalGradients.pressure} 
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <VitalCard 
                                    title="Glucose" value="95" unit="mg/dL" 
                                    icon={<WaterDropIcon fontSize="small" />} 
                                    gradient={vitalGradients.glucose} 
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <VitalCard 
                                    title="Weight" value="70" unit="kg" 
                                    icon={<FitnessCenterIcon fontSize="small" />} 
                                    gradient={vitalGradients.weight} 
                                />
                            </Grid>
                        </Grid>

                        {/* Upcoming Appointments List */}
                        <Paper sx={{ p: 3, borderRadius: '24px', bgcolor: 'white', mb: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                                <Typography variant="h6" fontWeight="800" sx={{ color: '#1e293b' }}>Upcoming Schedule</Typography>
                                <Button size="small" onClick={() => navigate('/patient/my-appointments')} sx={{ fontWeight: 'bold', color: themeColors.primaryMain, borderRadius: 2 }}>View All</Button>
                            </Box>
                            
                            <Stack spacing={2.5}>
                                {appointments.length > 0 ? appointments.slice(0, 3).map((apt) => {
                                    const statusStyles = getStatusStyles(apt.status);
                                    return (
                                        <Box key={apt.appointmentId || Math.random()} sx={{ 
                                            p: 2.5, borderRadius: 5, display: 'flex', alignItems: 'center', 
                                            bgcolor: statusStyles.cardBg, 
                                            border: '1px solid', borderColor: alpha(statusStyles.bg, 0.5),
                                            transition: '0.3s', 
                                            '&:hover': { transform: 'translateX(5px)', borderColor: statusStyles.color, boxShadow: `0 4px 15px ${alpha(statusStyles.color, 0.15)}` }
                                        }}>
                                            <Box sx={{ 
                                                textAlign: 'center', mr: 3, minWidth: 60, p: 1.5, borderRadius: 4,
                                                bgcolor: 'white', color: themeColors.primaryDark, boxShadow: '0 4px 10px rgba(0,0,0,0.05)'
                                            }}>
                                                <Typography variant="caption" display="block" fontWeight="bold" sx={{ lineHeight: 1, mb: 0.5, opacity: 0.7 }}>
                                                    {dayjs(apt.date).format('MMM').toUpperCase()}
                                                </Typography>
                                                <Typography variant="h5" fontWeight="900" sx={{ lineHeight: 1 }}>
                                                    {dayjs(apt.date).format('DD')}
                                                </Typography>
                                            </Box>
                                            <Box sx={{ flex: 1 }}>
                                                <Typography fontWeight="800" variant="body1" sx={{ mb: 0.5, color: '#1e293b' }}>Dr. {apt.doctorName || "Unknown"}</Typography>
                                                <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, fontWeight: 500 }}>
                                                    <AccessTimeIcon sx={{ fontSize: 17, opacity: 0.7 }} /> {apt.time}
                                                </Typography>
                                            </Box>
                                            <Box sx={{ textAlign: 'right' }}>
                                                <Chip 
                                                    icon={statusStyles.icon}
                                                    label={apt.status} 
                                                    size="small" 
                                                    sx={{ 
                                                        bgcolor: statusStyles.bg, 
                                                        color: statusStyles.color,
                                                        fontWeight: '800', fontSize: '0.7rem', height: 24,
                                                        border: '1px solid', borderColor: alpha(statusStyles.color, 0.2),
                                                        '& .MuiChip-icon': { color: 'inherit' }
                                                    }} 
                                                />
                                                <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 1, fontWeight: 600 }}>
                                                   {apt.specialization || "General"}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    );
                                }) : (
                                    <Box sx={{ textAlign: 'center', py: 6, opacity: 0.7, bgcolor: '#f8fafc', borderRadius: 5, border: '2px dashed #e2e8f0' }}>
                                        <CalendarTodayIcon sx={{ fontSize: 48, mb: 2, color: '#cbd5e1' }} />
                                        <Typography variant="h6" color="text.secondary" fontWeight="bold">No upcoming appointments.</Typography>
                                        <Button variant="contained" sx={{ mt: 2, bgcolor: themeColors.primaryMain, fontWeight: 'bold', borderRadius: 4, boxShadow: 'none', px: 4 }} onClick={() => navigate('/patient/book-appointment')}>
                                            Book Now
                                        </Button>
                                    </Box>
                                )}
                            </Stack>
                        </Paper>
                    </Grid>

                    {/* RIGHT COLUMN */}
                    <Grid item xs={12} md={4}>
                        
                        {/* Calendar Widget */}
                        <Paper sx={{ p: 3, borderRadius: '24px', bgcolor: 'white', mb: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                                <Typography variant="h6" fontWeight="800" sx={{ color: '#1e293b' }}>{currentMonth.format('MMMM YYYY')}</Typography>
                                <Box>
                                    <IconButton size="small" onClick={() => setCurrentMonth(currentMonth.subtract(1, 'month'))}><ChevronLeftIcon /></IconButton>
                                    <IconButton size="small" onClick={() => setCurrentMonth(currentMonth.add(1, 'month'))}><ChevronRightIcon /></IconButton>
                                </Box>
                            </Box>
                            <Grid container columns={7} spacing={isMobile ? 0.5 : 1.5} sx={{ mb: 2 }}>
                                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, index) => (
                                    <Grid item xs={1} key={index} sx={{ textAlign: 'center' }}>
                                        <Typography variant="caption" fontWeight="700" color="#94a3b8">{d}</Typography>
                                    </Grid>
                                ))}
                            </Grid>
                            <Grid container columns={7} spacing={isMobile ? 0.5 : 1.5}>
                                {generateCalendar().map((date, index) => {
                                    const isCurrentMonth = date.isSame(currentMonth, 'month');
                                    const isToday = date.isSame(dayjs(), 'day');
                                    const hasAppt = hasAppointmentOnDate(date);

                                    return (
                                        <Grid item xs={1} key={`day-${index}`} sx={{ textAlign: 'center' }}>
                                            <Box sx={{ 
                                                width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', 
                                                borderRadius: '12px', margin: '0 auto', fontSize: '0.85rem', transition: '0.2s',
                                                bgcolor: isToday ? themeColors.primaryMain : hasAppt ? themeColors.successBg : 'transparent',
                                                color: isToday ? 'white' : hasAppt ? themeColors.successText : isCurrentMonth ? '#1e293b' : '#cbd5e1',
                                                border: hasAppt && !isToday ? `2px solid ${themeColors.successBg}` : '2px solid transparent',
                                                fontWeight: isToday || hasAppt ? '800' : '600',
                                                boxShadow: isToday ? `0 4px 10px ${alpha(themeColors.primaryMain, 0.4)}` : 'none',
                                                cursor: 'default'
                                            }}>
                                                {date.format('D')}
                                            </Box>
                                        </Grid>
                                    );
                                })}
                            </Grid>
                        </Paper>

                        {/* Water Tracker */}
                        <Paper sx={{ 
                            p: 3, borderRadius: '24px', mb: 3, position: 'relative', overflow: 'hidden',
                            background: `linear-gradient(135deg, ${themeColors.primaryLight}, #e0f2fe)`, color: themeColors.primaryDark,
                            boxShadow: `0 10px 25px -5px ${alpha(themeColors.primaryLight, 0.8)}`
                        }}>
                            <Typography variant="h6" fontWeight="800" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <WaterDropIcon sx={{ color: themeColors.primaryMain }} /> Hydration Tracker
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 3, mb: 2, position: 'relative', zIndex: 2 }}>
                                <IconButton onClick={() => setWaterIntake(Math.max(0, waterIntake - 1))} sx={{ bgcolor: 'white', boxShadow: 1, '&:hover':{bgcolor:'#f1f5f9'} }} disabled={waterIntake===0}><RemoveIcon fontSize="small" /></IconButton>
                                <Typography variant="h3" fontWeight="900" sx={{ color: themeColors.primaryDark }}>{waterIntake}<span style={{ fontSize: '1.1rem', fontWeight: 600, opacity: 0.8 }}>/8 glasses</span></Typography>
                                <IconButton onClick={() => setWaterIntake(waterIntake + 1)} sx={{ bgcolor: 'white', boxShadow: 1, '&:hover':{bgcolor:'#f1f5f9'} }}><AddIcon fontSize="small" /></IconButton>
                            </Box>
                            <LinearProgress 
                                variant="determinate" value={(waterIntake / 8) * 100} 
                                sx={{ mt: 2, height: 12, borderRadius: 6, bgcolor: 'white', '& .MuiLinearProgress-bar': { bgcolor: themeColors.primaryMain, borderRadius: 6 } }} 
                            />
                            <WaterDropIcon sx={{ position: 'absolute', right: -20, bottom: -20, fontSize: 150, opacity: 0.15, color: themeColors.primaryMain, transform: 'rotate(-20deg)' }} />
                        </Paper>
                    </Grid>
                </Grid>
            )}

            <CompleteProfileModal open={showProfileModal} onClose={() => setShowProfileModal(false)} />
        </Box>
    );
};

export default PatientDashboard;