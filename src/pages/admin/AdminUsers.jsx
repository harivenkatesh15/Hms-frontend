import React, { useEffect, useState } from 'react';
import { 
    Box, Typography, Table, TableBody, TableCell, TableHead, TableRow, 
    Paper, Avatar, Chip, CircularProgress, Alert, TableContainer, Stack 
} from '@mui/material';
import { 
    PeopleAlt, CheckCircle, HourglassEmpty, Cancel, Email, Phone, 
    Transgender, Home, LocalHospital, Cake, CalendarMonth 
} from '@mui/icons-material';


import apiClient from '../../api/axiosClient';

import dayjs from 'dayjs';


const getStatusChip = (status) => {
    if (!status) return <Chip label="Unknown" size="small" variant="outlined" />;
    const safeStatus = status.toString().toUpperCase();

    switch (safeStatus) {
        case 'APPROVED': 
        case 'ACTIVE':
            return <Chip icon={<CheckCircle sx={{ fontSize: 16 }} />} label="Active" size="small" sx={{ bgcolor: '#dcfce7', color: '#166534', fontWeight: 'bold', border: 'none' }} />;
        case 'PENDING': 
        case 'NEW':
            return <Chip icon={<HourglassEmpty sx={{ fontSize: 16 }} />} label="Pending" size="small" sx={{ bgcolor: '#fef3c7', color: '#b45309', fontWeight: 'bold', border: 'none' }} />;
        default: 
            return <Chip icon={<Cancel sx={{ fontSize: 16 }} />} label={status} size="small" sx={{ bgcolor: '#fee2e2', color: '#b91c1c', fontWeight: 'bold', border: 'none' }} />;
    }
};

const AdminUsers = () => {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    
    useEffect(() => {
        const fetchPatients = async () => {
            setLoading(true);
            try {
               
                const res = await apiClient.get('/admin/users');

                const data = Array.isArray(res.data) ? res.data : (res.data.users || []);
                const patientList = data.filter(u => u.role?.toUpperCase() === 'PATIENT');
                setPatients(patientList);

            } catch (err) {
                console.error("Fetch Error:", err);
                setError("Failed to load patient directory.");
            } finally {
                setLoading(false);
            }
        };

        fetchPatients();
    }, []);

    
    const formatDate = (doc) => {
        const dateString = doc.createdAt || doc.created_at || doc.createdOn || doc.joinDate;
        if (!dateString) return "Date Unknown";
        return dayjs(dateString).format('MMM D, YYYY');
    };

    return (
        <Box sx={{ p: 4, bgcolor: '#f8fafc', minHeight: '100%', width: '100%' }}>
            
            {/* Header */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
                <Avatar sx={{ bgcolor: 'white', color: '#9c27b0', width: 56, height: 56, boxShadow: '0 4px 12px rgba(156, 39, 176, 0.15)' }}>
                    <PeopleAlt fontSize="large" />
                </Avatar>
                <Box>
                    <Typography variant="h4" fontWeight="800" sx={{ color: '#0f172a', letterSpacing: -0.5 }}>
                        Patient Directory
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Manage all registered patients ({patients.length})
                    </Typography>
                </Box>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

            {/* Patients Table */}
            {loading ? (
                <Box display="flex" justifyContent="center" py={10}><CircularProgress /></Box>
            ) : (
                <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 4, boxShadow: '0 4px 20px rgba(0,0,0,0.03)', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                    <Table sx={{ minWidth: 700 }}>
                        <TableHead sx={{ bgcolor: '#f8fafc' }}>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 'bold', color: '#64748b', py: 2 }}>PATIENT PROFILE</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', color: '#64748b', py: 2 }}>CONTACT DETAILS</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', color: '#64748b', py: 2 }}>DEMOGRAPHICS</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', color: '#64748b', py: 2 }}>EMERGENCY INFO</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', color: '#64748b', py: 2 }}>STATUS</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {patients.length > 0 ? patients.map((user) => (
                                <TableRow key={user.id || Math.random()} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                                    
                                    {/* Profile */}
                                    <TableCell>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <Avatar src={user.profileImage} sx={{ width: 48, height: 48, bgcolor: '#f3e5f5', color: '#9c27b0', border: '2px solid white', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                                                {(user.fullName || 'P').charAt(0)}
                                            </Avatar>
                                            <Box>
                                                <Typography variant="subtitle2" fontWeight="bold" sx={{ color: '#0f172a' }}>
                                                    {user.fullName || "Unknown Name"}
                                                </Typography>
                                                <Box display="flex" alignItems="center" gap={0.5} color="text.secondary">
                                                    <CalendarMonth sx={{ fontSize: 12 }} />
                                                    <Typography variant="caption">{formatDate(user)}</Typography>
                                                </Box>
                                            </Box>
                                        </Box>
                                    </TableCell>

                                    {/* Contact */}
                                    <TableCell>
                                        <Stack spacing={0.5}>
                                            <Box display="flex" alignItems="center" gap={1}>
                                                <Email sx={{ fontSize: 16, color: '#94a3b8' }} />
                                                <Typography variant="body2">{user.email || "No Email"}</Typography>
                                            </Box>
                                            <Box display="flex" alignItems="center" gap={1}>
                                                <Phone sx={{ fontSize: 16, color: '#94a3b8' }} />
                                                <Typography variant="body2">{user.phoneNumber || "No Phone"}</Typography>
                                            </Box>
                                        </Stack>
                                    </TableCell>

                                    {/* Demographics */}
                                    <TableCell>
                                        <Stack spacing={0.5}>
                                            <Box display="flex" alignItems="center" gap={1}>
                                                <Cake sx={{ fontSize: 16, color: '#94a3b8' }} />
                                                <Typography variant="body2">{user.age ? `${user.age} Yrs` : 'N/A'}</Typography>
                                            </Box>
                                            <Box display="flex" alignItems="center" gap={1}>
                                                <Transgender sx={{ fontSize: 16, color: '#94a3b8' }} />
                                                <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>{user.gender ? user.gender.toLowerCase() : 'N/A'}</Typography>
                                            </Box>
                                        </Stack>
                                    </TableCell>

                                    {/* Emergency / Location */}
                                    <TableCell>
                                        <Stack spacing={0.5}>
                                            <Box display="flex" alignItems="center" gap={1}>
                                                <LocalHospital sx={{ fontSize: 16, color: '#ef4444' }} />
                                                <Typography variant="body2" color="error.main" fontWeight="600">
                                                    {user.emergencyContact || "Not Set"}
                                                </Typography>
                                            </Box>
                                            <Box display="flex" alignItems="center" gap={1}>
                                                <Home sx={{ fontSize: 16, color: '#94a3b8' }} />
                                                <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 150 }}>
                                                    {user.address || "No Address"}
                                                </Typography>
                                            </Box>
                                        </Stack>
                                    </TableCell>

                                    {/* Status */}
                                    <TableCell>
                                        {getStatusChip(user.status)}
                                    </TableCell>

                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={5} align="center" sx={{ py: 8 }}>
                                        <Typography variant="h6" color="text.secondary">No Patients Registered Yet</Typography>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}
        </Box>
    );
};

export default AdminUsers;