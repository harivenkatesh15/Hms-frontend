import React, { useState, useContext, useEffect } from 'react';
import { 
    Box, Container, Grid, Typography, Paper, IconButton, Avatar, 
    List, ListItem, ListItemText, ListItemIcon, 
    Menu, MenuItem, Chip, 
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow, CircularProgress, Divider
} from '@mui/material';
import { 
    AreaChart, Area, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell 
} from 'recharts';


import apiClient from '../../api/axiosClient';

import dayjs from 'dayjs';


import { AuthContext } from '../../context/AuthContext';
import CompleteProfileModal from '../../components/CompleteProfileModal';


import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import LogoutIcon from '@mui/icons-material/Logout';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import PeopleIcon from '@mui/icons-material/People';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingIcon from '@mui/icons-material/Pending';
import StarIcon from '@mui/icons-material/Star';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import AccessTimeIcon from '@mui/icons-material/AccessTime';


const colors = {
    primary: '#6366f1',   
    secondary: '#8b5cf6', 
    accent: '#f43f5e',    
    success: '#10b981',   
    dark: '#0f172a',      
    textMain: '#1e293b',  
    textLight: '#64748b', 
    bg: '#f1f5f9'         
};


const styles = {
    card: {
        background: '#ffffff',
        borderRadius: '20px',
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.01)',
        border: '1px solid #e2e8f0',
        overflow: 'hidden',
        transition: '0.3s ease',
        '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.01)'
        }
    },
    featuredCard: {
        background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
        color: 'white',
        borderRadius: '20px',
        boxShadow: '0 20px 25px -5px rgba(99, 102, 241, 0.4)',
        position: 'relative',
        overflow: 'hidden'
    },
    darkCard: {
        background: 'linear-gradient(120deg, #0f172a 0%, #1e293b 100%)',
        color: 'white',
        borderRadius: '20px',
        boxShadow: '0 20px 50px -12px rgba(15, 23, 42, 0.5)',
        position: 'relative',
        overflow: 'hidden'
    }
};

const DoctorDashboard = () => {
    
    const { user, logout } = useContext(AuthContext); 
    
    const [showProfileModal, setShowProfileModal] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);
    const isProfileOpen = Boolean(anchorEl);
    
    
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ today: 0, pending: 0, total: 0 });
    const [upcomingApps, setUpcomingApps] = useState([]);
    const [graphData, setGraphData] = useState([]);
    const [doctorRating, setDoctorRating] = useState({ avg: 0, count: 0 });
    const [demographics, setDemographics] = useState([]);
    const [recentActivity, setRecentActivity] = useState([]);

    
    const normalizeDate = (dateInput) => {
        if (!dateInput) return dayjs().format('YYYY-MM-DD');
        if (Array.isArray(dateInput)) {
            return dayjs(new Date(dateInput[0], dateInput[1] - 1, dateInput[2])).format('YYYY-MM-DD');
        }
        return dateInput;
    };

    const normalizeTime = (timeInput) => {
        if (!timeInput) return "00:00";
        if (Array.isArray(timeInput)) {
             const h = timeInput[0].toString().padStart(2, '0');
             const m = timeInput[1].toString().padStart(2, '0');
             return `${h}:${m}`;
        }
        return timeInput.substring(0, 5);
    };

    useEffect(() => {
        if (user?.status === 'NEW') setShowProfileModal(true);
        if (user?.id) {
            fetchDashboardData();
        }
    }, [user]);

    const fetchDashboardData = async () => {
        try {
            
            const resApps = await apiClient.get('/appointments/doctor/all');
            
            
            const rawData = Array.isArray(resApps.data) ? resApps.data : [];
            const allApps = rawData.map(app => ({
                ...app,
                date: normalizeDate(app.date),
                time: normalizeTime(app.time)
            }));

        
            const todayStr = dayjs().format('YYYY-MM-DD');
            setStats({
                today: allApps.filter(a => a.date === todayStr && a.status === 'APPROVED').length,
                pending: allApps.filter(a => a.status === 'PENDING').length,
                total: allApps.length
            });

            
            const upcoming = allApps
                .filter(a => dayjs(a.date).isAfter(dayjs().subtract(1, 'day')) && a.status === 'APPROVED')
                .sort((a, b) => {
                    const dtA = `${a.date}T${a.time}`;
                    const dtB = `${b.date}T${b.time}`;
                    return dtA.localeCompare(dtB);
                })
                .slice(0, 3);
            setUpcomingApps(upcoming);

            
            setRecentActivity(allApps.slice(0, 5));

            
            const last7Days = Array.from({ length: 7 }, (_, i) => {
                const d = dayjs().subtract(i, 'day').format('YYYY-MM-DD');
                return { day: dayjs(d).format('ddd'), fullDate: d, Patients: 0 };
            }).reverse();
            
            allApps.forEach(app => {
                const entry = last7Days.find(d => d.fullDate === app.date);
                if (entry) entry.Patients += 1;
            });
            setGraphData(last7Days);

            
            const male = allApps.filter(a => (a.patientGender || '').toLowerCase() === 'male').length;
            const female = allApps.filter(a => (a.patientGender || '').toLowerCase() === 'female').length;
            const hasData = male > 0 || female > 0;
            setDemographics([
                { name: 'Male', value: hasData ? male : 45, color: '#3b82f6' },
                { name: 'Female', value: hasData ? female : 55, color: '#ec4899' },
            ]);

            
            try {
                const resReviews = await apiClient.get(`/reviews/doctor/${user.id}`);
                const total = resReviews.data.length;
                const sum = resReviews.data.reduce((acc, r) => acc + (r.rating || 0), 0);
                setDoctorRating({ avg: total ? (sum/total).toFixed(1) : 0, count: total });
            } catch (e) {}

        } catch (err) {
            console.error("Dashboard Error:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleProfileClick = (event) => setAnchorEl(event.currentTarget);
    const handleProfileClose = () => setAnchorEl(null);

    
    const CalendarWidget = () => {
        const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
        const currentDay = dayjs().date();
        const dates = [null, null, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31];

        return (
            <Paper sx={{ ...styles.card, p: 3, position: 'relative' }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h6" fontWeight="900" sx={{ color: colors.textMain }}>{dayjs().format('MMMM')}</Typography>
                    <Box>
                        <IconButton size="small"><ChevronLeftIcon /></IconButton>
                        <IconButton size="small"><ChevronRightIcon /></IconButton>
                    </Box>
                </Box>
                <Grid container columns={7} spacing={1}>
                    {days.map((d, i) => <Grid item xs={1} key={i} textAlign="center"><Typography variant="caption" fontWeight="bold" sx={{ color: colors.textLight }}>{d}</Typography></Grid>)}
                    {dates.map((d, i) => (
                        <Grid item xs={1} key={i} textAlign="center">
                            {d && (
                                <Box sx={{ 
                                    width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 'bold',
                                    bgcolor: d === currentDay ? colors.accent : 'transparent',
                                    color: d === currentDay ? 'white' : colors.textMain,
                                    boxShadow: d === currentDay ? '0 4px 12px rgba(244, 63, 94, 0.4)' : 'none',
                                    cursor: 'pointer',
                                    '&:hover': { bgcolor: d === currentDay ? colors.accent : '#f1f5f9' }
                                }}>
                                    {d}
                                </Box>
                            )}
                        </Grid>
                    ))}
                </Grid>
            </Paper>
        );
    };

    if (!user && loading) return <Box sx={{height:'100vh', display:'flex', justifyContent:'center', alignItems:'center'}}><CircularProgress /></Box>;

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: colors.bg, position: 'relative' }}>
            
            <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 4 }, zIndex: 1 }}>
                
                {/* --- HEADER --- */}
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                    <Box>
                        <Typography variant="h4" fontWeight="900" sx={{ color: colors.textMain, letterSpacing: -1 }}>Dashboard</Typography>
                        <Typography variant="body2" sx={{ color: colors.textLight, fontWeight: 500 }}>Medical Practice Overview</Typography>
                    </Box>
                    <Box display="flex" gap={2} alignItems="center">
                        <IconButton sx={{ bgcolor: 'white', boxShadow: '0 4px 10px rgba(0,0,0,0.05)' }}><NotificationsNoneIcon /></IconButton>
                        <IconButton onClick={handleProfileClick} sx={{ p: 0, border: '2px solid white', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
                            <Avatar src={user?.govtIdImagePath} sx={{ bgcolor: colors.primary }}>
                                {user?.fullName ? user.fullName.charAt(0) : 'D'}
                            </Avatar>
                        </IconButton>
                    </Box>
                </Box>
                <Menu anchorEl={anchorEl} open={isProfileOpen} onClose={handleProfileClose} PaperProps={{ sx: { borderRadius: 3, boxShadow: '0 10px 40px rgba(0,0,0,0.1)' } }}>
                    <MenuItem onClick={() => { handleProfileClose(); logout(); }} sx={{ color: 'error.main', fontWeight: 'bold' }}>
                        <ListItemIcon><LogoutIcon fontSize="small" color="error" /></ListItemIcon> 
                        Logout
                    </MenuItem>
                </Menu>

                <Container maxWidth="xl" disableGutters>
                    
                    {/* --- ROW 1: HERO & METRICS --- */}
                    <Grid container spacing={3} mb={4}>
                        {/* 1. Dark Hero Card */}
                        <Grid item xs={12} md={8}>
                            <Paper sx={{ ...styles.darkCard, p: 4 }}>
                                <Box sx={{ position: 'relative', zIndex: 2 }}>
                                    <Box display="flex" justifyContent="space-between" alignItems="start">
                                        <Box>
                                            <Typography variant="h3" fontWeight="800" gutterBottom>
                                                Hello, Dr. {user?.fullName?.split(' ')[0] || 'Doctor'}!
                                            </Typography>
                                            <Typography variant="body1" sx={{ opacity: 0.8, maxWidth: 500, mb: 3 }}>
                                                You have <strong style={{ color: '#f43f5e' }}>{loading ? "..." : stats.today} appointments</strong> today. 
                                                Keep up the excellent work!
                                            </Typography>
                                            <Box display="flex" gap={2}>
                                                <Chip icon={<CheckCircleIcon sx={{color:'#10b981 !important'}}/>} label={`${stats.total} Lifetime Patients`} sx={{ bgcolor: 'rgba(255,255,255,0.1)', color: 'white', fontWeight: 'bold', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)' }} />
                                                <Chip icon={<PendingIcon sx={{color:'#fbbf24 !important'}}/>} label={`${stats.pending} Pending Requests`} sx={{ bgcolor: 'rgba(255,255,255,0.1)', color: 'white', fontWeight: 'bold', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)' }} />
                                            </Box>
                                        </Box>
                                        <Box sx={{ textAlign: 'center', bgcolor: 'rgba(255,255,255,0.1)', p: 2, borderRadius: '16px', backdropFilter: 'blur(10px)' }}>
                                            <Typography variant="h3" fontWeight="900" sx={{ color: '#fbbf24' }}>{doctorRating.avg}</Typography>
                                            <StarIcon sx={{ color: '#fbbf24' }} />
                                            <Typography variant="caption" display="block" sx={{ opacity: 0.7 }}>Rating</Typography>
                                        </Box>
                                    </Box>
                                </Box>
                                <Box sx={{ position: 'absolute', top: -50, right: -50, width: 250, height: 250, borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.3) 0%, rgba(255,255,255,0) 70%)' }} />
                                <Box sx={{ position: 'absolute', bottom: -50, left: -50, width: 200, height: 200, borderRadius: '50%', background: 'radial-gradient(circle, rgba(244,63,94,0.2) 0%, rgba(255,255,255,0) 70%)' }} />
                            </Paper>
                        </Grid>

                        {/* 2. Featured "Up Next" Card */}
                        <Grid item xs={12} md={4}>
                            <Paper sx={{ ...styles.featuredCard, p: 3, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                <Box sx={{ position: 'relative', zIndex: 2 }}>
                                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                                        <Typography variant="subtitle2" fontWeight="bold" sx={{ opacity: 0.8, letterSpacing: 1 }}>UP NEXT</Typography>
                                        <IconButton size="small" sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.2)' }}><MoreVertIcon fontSize="small" /></IconButton>
                                    </Box>
                                    {upcomingApps.length > 0 ? (
                                        <Box display="flex" alignItems="center" gap={2}>
                                            <Avatar src={upcomingApps[0].patientImage} sx={{ width: 70, height: 70, border: '3px solid rgba(255,255,255,0.4)' }} />
                                            <Box>
                                                <Typography variant="h5" fontWeight="bold">{upcomingApps[0].patientName}</Typography>
                                                <Typography variant="body2" sx={{ opacity: 0.9 }}>{upcomingApps[0].reason || "General Checkup"}</Typography>
                                                <Chip size="small" label={`${upcomingApps[0].time} Today`} sx={{ mt: 1, bgcolor: 'white', color: colors.primary, fontWeight: 'bold' }} />
                                            </Box>
                                        </Box>
                                    ) : (
                                        <Box textAlign="center" py={2}>
                                            <Typography sx={{ opacity: 0.8 }}>No upcoming patients.</Typography>
                                        </Box>
                                    )}
                                </Box>
                                <Box sx={{ position: 'absolute', bottom: -30, right: -30, width: 150, height: 150, borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }} />
                            </Paper>
                        </Grid>
                    </Grid>

                    {/* --- ROW 2: ANALYTICS & DEMOGRAPHICS --- */}
                    <Grid container spacing={3} mb={4}>
                        <Grid item xs={12} md={8}>
                            <Paper sx={{ ...styles.card, p: 3 }}>
                                <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                                    <Box>
                                        <Typography variant="h6" fontWeight="800" sx={{ color: colors.textMain }}>Patient Activity</Typography>
                                        <Typography variant="caption" sx={{ color: colors.textLight }}>Last 7 Days Performance</Typography>
                                    </Box>
                                    <Avatar sx={{ bgcolor: '#e0e7ff', color: colors.primary }}><TrendingUpIcon /></Avatar>
                                </Box>
                                <ResponsiveContainer width="100%" height={280}>
                                    <AreaChart data={graphData}>
                                        <defs>
                                            <linearGradient id="colorPatients" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor={colors.primary} stopOpacity={0.3}/>
                                                <stop offset="95%" stopColor={colors.primary} stopOpacity={0}/>
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                        <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: colors.textLight, fontSize: 12}} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{fill: colors.textLight, fontSize: 12}} />
                                        <RechartsTooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.1)' }} />
                                        <Area type="monotone" dataKey="Patients" stroke={colors.primary} strokeWidth={4} fill="url(#colorPatients)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </Paper>
                        </Grid>

                        <Grid item xs={12} md={4}>
                            <Paper sx={{ ...styles.card, p: 3, height: '100%', position: 'relative' }}>
                                <Typography variant="h6" fontWeight="800" mb={3} sx={{ color: colors.textMain }}>Demographics</Typography>
                                <Box height={200} position="relative">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie data={demographics} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                                {demographics.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                                                ))}
                                            </Pie>
                                            <RechartsTooltip />
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <Box position="absolute" top="50%" left="50%" sx={{ transform: 'translate(-50%, -50%)', textAlign: 'center', pointerEvents: 'none' }}>
                                        <PeopleIcon sx={{ color: colors.textLight, fontSize: 32 }} />
                                    </Box>
                                </Box>
                                <Box mt={2}>
                                    {demographics.map(d => (
                                        <Box key={d.name} display="flex" justifyContent="space-between" mb={1} px={2}>
                                            <Box display="flex" alignItems="center" gap={1}>
                                                <Box width={10} height={10} borderRadius="50%" bgcolor={d.color} />
                                                <Typography variant="body2" fontWeight="bold" color="text.secondary">{d.name}</Typography>
                                            </Box>
                                            <Typography variant="body2" fontWeight="bold" color="text.primary">{d.value}</Typography>
                                        </Box>
                                    ))}
                                </Box>
                            </Paper>
                        </Grid>
                    </Grid>

                    {/* --- ROW 3: RECENT LISTS & CALENDAR --- */}
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={8}>
                            <Paper sx={{ ...styles.card, p: 0 }}>
                                <Box p={3} borderBottom="1px solid #f1f5f9">
                                    <Typography variant="h6" fontWeight="800" sx={{ color: colors.textMain }}>Recent Appointments</Typography>
                                </Box>
                                <TableContainer>
                                    <Table>
                                        <TableHead>
                                            <TableRow sx={{ bgcolor: '#f8fafc' }}>
                                                <TableCell sx={{ color: colors.textLight, fontWeight: 'bold', borderBottom:'none' }}>Patient</TableCell>
                                                <TableCell sx={{ color: colors.textLight, fontWeight: 'bold', borderBottom:'none' }}>Date</TableCell>
                                                <TableCell sx={{ color: colors.textLight, fontWeight: 'bold', borderBottom:'none' }}>Status</TableCell>
                                                <TableCell sx={{ color: colors.textLight, fontWeight: 'bold', borderBottom:'none' }}>Reason</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {loading ? <TableRow><TableCell colSpan={4} align="center"><CircularProgress/></TableCell></TableRow> : 
                                            recentActivity.length === 0 ? <TableRow><TableCell colSpan={4} align="center">No data</TableCell></TableRow> :
                                            recentActivity.map((row) => (
                                                <TableRow key={row.appointmentId} hover sx={{ '& td': { borderBottom: '1px solid #f1f5f9' } }}>
                                                    <TableCell>
                                                        <Box display="flex" alignItems="center" gap={2}>
                                                            <Avatar src={row.patientImage} sx={{ width: 35, height: 35, borderRadius: '10px' }} />
                                                            <Typography variant="body2" fontWeight="bold" sx={{ color: colors.textMain }}>{row.patientName}</Typography>
                                                        </Box>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Typography variant="caption" fontWeight="bold" sx={{ color: colors.textMain }}>{dayjs(row.date).format('MMM D')}</Typography>
                                                        <Typography variant="caption" display="block" sx={{ color: colors.textLight }}>{row.time}</Typography>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Chip 
                                                            label={row.status} size="small" 
                                                            sx={{ 
                                                                height: 24, fontSize: '0.7rem', fontWeight: 'bold', borderRadius: '6px',
                                                                bgcolor: row.status === 'APPROVED' ? '#dcfce7' : (row.status === 'PENDING' ? '#fff7ed' : '#fee2e2'),
                                                                color: row.status === 'APPROVED' ? '#15803d' : (row.status === 'PENDING' ? '#c2410c' : '#b91c1c')
                                                            }} 
                                                        />
                                                    </TableCell>
                                                    <TableCell sx={{ color: colors.textLight, fontSize: '0.85rem' }}>{row.reason}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </Paper>
                        </Grid>

                        <Grid item xs={12} md={4}>
                            <CalendarWidget />
                            
                            <Paper sx={{ ...styles.card, mt: 3, p: 3 }}>
                                <Typography variant="h6" fontWeight="800" mb={2} sx={{ color: colors.textMain }}>Schedule</Typography>
                                <List disablePadding>
                                    {upcomingApps.slice(0,3).map((app, i) => (
                                        <React.Fragment key={app.appointmentId}>
                                            <ListItem alignItems="flex-start" sx={{ px: 0, py: 1.5 }}>
                                                <Box sx={{ 
                                                    minWidth: 50, textAlign: 'center', mr: 2, p: 1, 
                                                    bgcolor: '#f1f5f9', borderRadius: '12px' 
                                                }}>
                                                    <Typography variant="body2" fontWeight="900" sx={{ color: colors.primary }}>{dayjs(app.date).format('D')}</Typography>
                                                    <Typography variant="caption" fontWeight="bold" sx={{ color: colors.textLight, textTransform: 'uppercase' }}>{dayjs(app.date).format('MMM')}</Typography>
                                                </Box>
                                                <ListItemText 
                                                    primary={<Typography fontWeight="bold" sx={{ color: colors.textMain }}>{app.patientName}</Typography>}
                                                    secondary={
                                                        <Typography variant="caption" sx={{ color: colors.textLight, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                            <AccessTimeIcon sx={{ fontSize: 14 }} /> {app.time} • {app.reason || 'Visit'}
                                                        </Typography>
                                                    }
                                                />
                                            </ListItem>
                                            {i < upcomingApps.length - 1 && <Divider variant="inset" component="li" sx={{ borderColor: '#f1f5f9' }} />}
                                        </React.Fragment>
                                    ))}
                                </List>
                            </Paper>
                        </Grid>
                    </Grid>

                </Container>
                <CompleteProfileModal open={showProfileModal} onClose={() => setShowProfileModal(false)} />
            </Box>
        </Box>
    );
};

export default DoctorDashboard;