import React, { useState, useEffect, useContext } from 'react';
import { 
    Box, Container, Grid, Typography, Paper, IconButton, CssBaseline, 
    Table, TableBody, TableCell, TableHead, TableRow, Chip, Button, Avatar, useTheme,
    List, ListItem, ListItemIcon, ListItemText, Checkbox, CircularProgress, alpha, LinearProgress 
} from '@mui/material';
import { 
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
    ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area 
} from 'recharts';


import apiClient from '../../api/axiosClient'; 

import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';

import { AuthContext } from '../../context/AuthContext.jsx';
import ThemeToggle from '../../components/ThemeToggle.jsx';

import GroupIcon from '@mui/icons-material/Group';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';

const COLORS = ['#8884d8', '#82ca9d', '#ffc658'];

const ModernStatCard = ({ title, value, subtitle, icon, color1, color2 }) => (
    <Paper
        sx={{
            p: 3,
            borderRadius: 4,
            background: `linear-gradient(135deg, ${alpha(color1, 0.9)} 0%, ${alpha(color2, 0.9)} 100%)`,
            color: 'white',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: '0 10px 20px -10px rgba(0,0,0,0.2)',
            transition: 'transform 0.3s ease',
            '&:hover': { transform: 'translateY(-5px)', boxShadow: '0 15px 30px -10px rgba(0,0,0,0.3)' }
        }}
    >
        <Box sx={{ position: 'relative', zIndex: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                    <Typography variant="body2" sx={{ opacity: 0.8, fontWeight: 'bold', letterSpacing: 1 }}>{title}</Typography>
                    <Typography variant="h3" fontWeight="900" sx={{ mt: 1, textShadow: '0 2px 10px rgba(0,0,0,0.2)' }}>{value}</Typography>
                </Box>
                <Box sx={{ p: 1, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(5px)' }}>
                    {icon}
                </Box>
            </Box>
            <Typography variant="caption" sx={{ mt: 2, display: 'block', opacity: 0.9, bgcolor: 'rgba(0,0,0,0.1)', width: 'fit-content', px: 1, py: 0.5, borderRadius: 1 }}>
                {subtitle}
            </Typography>
        </Box>
        <Box sx={{ position: 'absolute', top: -20, right: -20, width: 100, height: 100, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.1)' }} />
        <Box sx={{ position: 'absolute', bottom: -40, left: -10, width: 150, height: 150, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.05)' }} />
    </Paper>
);

const AdminDashboard = () => {
    const { token, user } = useContext(AuthContext); 
    const navigate = useNavigate();
    const theme = useTheme(); 

    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ total: 0, doctors: 0, patients: 0, admins: 0 });
    const [pendingUsers, setPendingUsers] = useState([]);
    const [graphData, setGraphData] = useState([]); 
    const [pieData, setPieData] = useState([]);     

    const [adminTasks, setAdminTasks] = useState([
        { id: 1, text: 'Review system logs', completed: false, tag: 'Urgent' },
        { id: 2, text: 'Database Backup', completed: true, tag: 'Routine' },
        { id: 3, text: 'Server Maintenance', completed: false, tag: 'Pending' },
    ]);

    const toggleTask = (id) => {
        setAdminTasks(adminTasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    };

    
    useEffect(() => {
        const fetchDashboardData = async () => {
            setLoading(true);
            try {
                
                const res = await apiClient.get('/admin/users');
                
                const allUsers = Array.isArray(res.data) ? res.data : (res.data.users || []);

                const doctors = allUsers.filter(u => u.role === 'DOCTOR');
                const patients = allUsers.filter(u => u.role === 'PATIENT');
                const admins = allUsers.filter(u => u.role === 'ADMIN');
                const pending = allUsers.filter(u => u.status === 'PENDING');

                setStats({ total: allUsers.length, doctors: doctors.length, patients: patients.length, admins: admins.length });
                setPendingUsers(pending.slice(0, 5));
                setPieData([{ name: 'Patients', value: patients.length }, { name: 'Doctors', value: doctors.length }, { name: 'Admins', value: admins.length }]);

                const monthlyStats = {};
                const monthsOrder = [];
                for (let i = 5; i >= 0; i--) {
                    const monthName = dayjs().subtract(i, 'month').format('MMM');
                    monthsOrder.push(monthName);
                    monthlyStats[monthName] = { name: monthName, Patients: 0, Doctors: 0 };
                }
                allUsers.forEach(u => {
                    const dateField = u.createdAt || u.created_at || u.joinDate;
                    if (dateField) {
                        const month = dayjs(dateField).format('MMM');
                        if (monthlyStats[month]) {
                            if (u.role === 'PATIENT') monthlyStats[month].Patients += 1;
                            if (u.role === 'DOCTOR') monthlyStats[month].Doctors += 1;
                        }
                    }
                });
                setGraphData(monthsOrder.map(m => monthlyStats[m]));

            } catch (err) { console.error("Dashboard Fetch Error:", err); } 
            finally { setLoading(false); }
        };
        
        if (token) fetchDashboardData();
    }, [token]);

    
    const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const currentDay = new Date().getDate();
    const calendarDates = Array.from({ length: 30 }, (_, i) => i + 1);

    return (
        <Box sx={{ display: 'flex', bgcolor: '#f1f5f9', minHeight: '100vh', color: 'text.primary', width: '100%' }}>
            <CssBaseline />
            <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 4 }, width: '100%', overflowX: 'hidden' }}>
                <Box sx={{ mb: 5, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
                    <Box>
                        <Typography variant="h4" fontWeight="900" sx={{ background: 'linear-gradient(45deg, #0f172a, #334155)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            Dashboard Overview
                        </Typography>
                        <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
                            Welcome back, <strong>{user?.fullName}</strong>! Here's what's happening today.
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <ThemeToggle />
                        <IconButton sx={{ bgcolor: 'white', boxShadow: '0 4px 10px rgba(0,0,0,0.05)' }}><NotificationsNoneIcon /></IconButton>
                        <Avatar sx={{ bgcolor: '#0f172a', width: 45, height: 45, boxShadow: '0 4px 10px rgba(0,0,0,0.2)' }}>
                            {user?.fullName?.charAt(0)}
                        </Avatar>
                    </Box>
                </Box>

                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 10 }}><CircularProgress /></Box>
                ) : (
                <Container maxWidth="xl" disableGutters>
                    <Grid container spacing={3} sx={{ mb: 4 }}>
                        <Grid item xs={12} md={4}>
                            <ModernStatCard 
                                title="TOTAL USERS" value={stats.total} subtitle="+12% from last month"
                                icon={<GroupIcon fontSize="large" />} 
                                color1="#6366f1" color2="#8b5cf6" 
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <ModernStatCard 
                                title="ACTIVE DOCTORS" value={stats.doctors} subtitle="Verified & Active"
                                icon={<VerifiedUserIcon fontSize="large" />} 
                                color1="#10b981" color2="#34d399" 
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <ModernStatCard 
                                title="PENDING REQUESTS" value={pendingUsers.length} subtitle="Requires Attention"
                                icon={<AdminPanelSettingsIcon fontSize="large" />} 
                                color1="#f59e0b" color2="#fbbf24" 
                            />
                        </Grid>
                    </Grid>

                    <Grid container spacing={3} sx={{ mb: 4 }}>
                        <Grid item xs={12} md={8}>
                            <Paper sx={{ p: 4, borderRadius: 5, bgcolor: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', height: '100%' }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                                    <Box>
                                        <Typography variant="h6" fontWeight="bold">Platform Growth</Typography>
                                        <Typography variant="caption" color="text.secondary">New user registrations over time</Typography>
                                    </Box>
                                    <Chip icon={<TrendingUpIcon />} label="+24.5% Growth" color="success" size="small" sx={{ bgcolor: '#dcfce7', color: '#166534', fontWeight: 'bold' }} />
                                </Box>
                                <ResponsiveContainer width="100%" height={300}>
                                    <AreaChart data={graphData}>
                                        <defs>
                                            <linearGradient id="colorPat" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#8884d8" stopOpacity={0.3}/>
                                                <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                                            </linearGradient>
                                            <linearGradient id="colorDoc" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#82ca9d" stopOpacity={0.3}/>
                                                <stop offset="95%" stopColor="#82ca9d" stopOpacity={0}/>
                                            </linearGradient>
                                        </defs>
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                                        <CartesianGrid vertical={false} stroke="#f1f5f9" />
                                        <Tooltip 
                                            contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', border: 'none' }} 
                                            itemStyle={{ color: '#0f172a', fontWeight: 'bold' }}
                                        />
                                        <Area type="monotone" dataKey="Patients" stroke="#8884d8" strokeWidth={3} fillOpacity={1} fill="url(#colorPat)" />
                                        <Area type="monotone" dataKey="Doctors" stroke="#82ca9d" strokeWidth={3} fillOpacity={1} fill="url(#colorDoc)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </Paper>
                        </Grid>
                        
                        <Grid item xs={12} md={4}>
                            <Paper sx={{ p: 4, borderRadius: 5, bgcolor: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <Typography variant="h6" fontWeight="bold" sx={{ alignSelf: 'flex-start', mb: 1 }}>Demographics</Typography>
                                <Typography variant="caption" color="text.secondary" sx={{ alignSelf: 'flex-start', mb: 3 }}>User distribution by role</Typography>
                                
                                <Box sx={{ position: 'relative', width: '100%', height: 250 }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie 
                                                data={pieData} cx="50%" cy="50%" innerRadius={70} outerRadius={90} 
                                                paddingAngle={5} dataKey="value" cornerRadius={10}
                                            >
                                                {pieData.map((entry, index) => (<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />))}
                                            </Pie>
                                            <Tooltip contentStyle={{ borderRadius: '10px' }} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <Box sx={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
                                        <Typography variant="h4" fontWeight="900" color="text.primary">{stats.total}</Typography>
                                        <Typography variant="caption" color="text.secondary">Total</Typography>
                                    </Box>
                                </Box>
                                
                                <Box sx={{ mt: 3, width: '100%' }}>
                                    {pieData.map((entry, index) => (
                                        <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: COLORS[index % COLORS.length] }} />
                                                <Typography variant="body2" fontWeight="600">{entry.name}</Typography>
                                            </Box>
                                            <Typography variant="body2" color="text.secondary">{entry.value}</Typography>
                                        </Box>
                                    ))}
                                </Box>
                            </Paper>
                        </Grid>
                    </Grid>

                    <Grid container spacing={3}>
                        <Grid item xs={12} md={8}>
                            <Paper sx={{ p: 0, borderRadius: 5, bgcolor: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', overflow: 'hidden' }}>
                                <Box sx={{ p: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9' }}>
                                    <Typography variant="h6" fontWeight="bold">Recent Pending Requests</Typography>
                                    <Button size="small" onClick={() => navigate('/admin-verifications')} sx={{ fontWeight: 'bold' }}>View All</Button>
                                </Box>
                                <Table>
                                    <TableHead sx={{ bgcolor: '#f8fafc' }}>
                                        <TableRow>
                                            <TableCell sx={{ color: '#64748b', fontWeight: 'bold' }}>USER</TableCell>
                                            <TableCell sx={{ color: '#64748b', fontWeight: 'bold' }}>ROLE</TableCell>
                                            <TableCell sx={{ color: '#64748b', fontWeight: 'bold' }}>STATUS</TableCell>
                                            <TableCell align="right" sx={{ color: '#64748b', fontWeight: 'bold' }}>ACTION</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {pendingUsers.length > 0 ? pendingUsers.map((u) => (
                                            <TableRow key={u.id} hover>
                                                <TableCell sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                    <Avatar sx={{ width: 32, height: 32, bgcolor: u.role === 'DOCTOR' ? '#3b82f6' : '#10b981', fontSize: '0.8rem' }}>{u.fullName.charAt(0)}</Avatar>
                                                    <Typography fontWeight="600" variant="body2">{u.fullName}</Typography>
                                                </TableCell>
                                                <TableCell>
                                                    <Chip label={u.role} size="small" sx={{ fontWeight: 'bold', bgcolor: u.role === 'DOCTOR' ? '#eff6ff' : '#f0fdf4', color: u.role === 'DOCTOR' ? '#1d4ed8' : '#15803d' }} />
                                                </TableCell>
                                                <TableCell>
                                                    <Chip label="Review Needed" size="small" sx={{ bgcolor: '#fff7ed', color: '#c2410c', fontWeight: 'bold' }} />
                                                </TableCell>
                                                <TableCell align="right">
                                                    <Button size="small" variant="outlined" color="primary" sx={{ borderRadius: 2 }}>Verify</Button>
                                                </TableCell>
                                            </TableRow>
                                        )) : (
                                            <TableRow><TableCell colSpan={4} align="center" sx={{ py: 5, color: 'text.disabled' }}>No pending requests.</TableCell></TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </Paper>
                        </Grid>

                        <Grid item xs={12} md={4}>
                            <Paper sx={{ p: 3, borderRadius: 5, bgcolor: '#1e293b', color: 'white', boxShadow: '0 10px 30px rgba(30, 41, 59, 0.4)', position: 'relative', overflow: 'hidden' }}>
                                <Box sx={{ position: 'absolute', top: -20, right: -20, width: 100, height: 100, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.05)' }} />
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                                    <Box>
                                        <Typography variant="h6" fontWeight="bold">Admin Tasks</Typography>
                                        <Typography variant="caption" sx={{ opacity: 0.7 }}>{adminTasks.filter(t => !t.completed).length} Pending</Typography>
                                    </Box>
                                    <IconButton size="small" sx={{ bgcolor: 'rgba(255,255,255,0.1)', color: 'white' }}><AddCircleOutlineIcon /></IconButton>
                                </Box>

                                <List dense>
                                    {adminTasks.map((task) => (
                                        <ListItem 
                                            key={task.id} 
                                            onClick={() => toggleTask(task.id)}
                                            sx={{ 
                                                mb: 1.5, borderRadius: 3, 
                                                bgcolor: task.completed ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.1)', 
                                                transition: '0.2s',
                                                cursor: 'pointer',
                                                '&:hover': { bgcolor: 'rgba(255,255,255,0.15)' }
                                            }}
                                        >
                                            <ListItemIcon sx={{ minWidth: 35 }}>
                                                {task.completed ? <CheckCircleIcon sx={{ color: '#4ade80' }} /> : <RadioButtonUncheckedIcon sx={{ color: 'rgba(255,255,255,0.5)' }} />}
                                            </ListItemIcon>
                                            <ListItemText 
                                                primary={task.text} 
                                                primaryTypographyProps={{ sx: { textDecoration: task.completed ? 'line-through' : 'none', opacity: task.completed ? 0.5 : 1 } }}
                                            />
                                            <Chip label={task.tag} size="small" sx={{ height: 20, fontSize: '0.65rem', bgcolor: 'rgba(0,0,0,0.2)', color: 'white' }} />
                                        </ListItem>
                                    ))}
                                </List>

                                <Box sx={{ mt: 3 }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                        <Typography variant="caption" sx={{ opacity: 0.7 }}>Completion</Typography>
                                        <Typography variant="caption" fontWeight="bold">65%</Typography>
                                    </Box>
                                    <LinearProgress variant="determinate" value={65} sx={{ bgcolor: 'rgba(255,255,255,0.1)', '& .MuiLinearProgress-bar': { bgcolor: '#38bdf8' } }} />
                                </Box>
                            </Paper>
                        </Grid>
                    </Grid>
                </Container>
                )}
            </Box>
        </Box>
    );
};

export default AdminDashboard;