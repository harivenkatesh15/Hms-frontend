import React, { useEffect, useState } from 'react';
import { 
    Box, Typography, Table, TableBody, TableCell, TableHead, TableRow, 
    Paper, Avatar, Chip, CircularProgress, Alert, TableContainer, Stack 
} from '@mui/material';
import { 
    LocalHospital, CheckCircle, HourglassEmpty, Cancel, Email, Phone, VerifiedUser, CalendarMonth 
} from '@mui/icons-material';

import apiClient from '../../api/axiosClient';

import dayjs from 'dayjs';


const getStatusChip = (status) => {
    if (!status) return <Chip icon={<Cancel sx={{ fontSize: 16 }} />} label="Unknown" color="default" size="small" variant="outlined" />;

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

const AdminDoctors = () => {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchDoctors = async () => {
            setLoading(true);
            try {
                
                const res = await apiClient.get('/admin/users');

                const data = Array.isArray(res.data) ? res.data : (res.data.users || []);
                const docList = data.filter(u => u.role?.toUpperCase() === 'DOCTOR');
                setDoctors(docList);

            } catch (err) {
                console.error("Fetch Error:", err);
                setError("Failed to load doctor list.");
            } finally {
                setLoading(false);
            }
        };

        fetchDoctors();
    }, []);

    
    const formatDate = (doc) => {
        const dateString = doc.createdAt || doc.created_at || doc.dateJoined || doc.joinDate;
        if (!dateString) return "Date Unknown";
        return dayjs(dateString).format('MMM D, YYYY');
    };

    return (
        <Box sx={{ p: 4, bgcolor: '#f8fafc', minHeight: '100%', width: '100%' }}>
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
                <Avatar sx={{ bgcolor: 'white', color: '#2563eb', width: 56, height: 56, boxShadow: '0 4px 12px rgba(37, 99, 235, 0.15)' }}>
                    <LocalHospital fontSize="large" />
                </Avatar>
                <Box>
                    <Typography variant="h4" fontWeight="800" sx={{ color: '#0f172a', letterSpacing: -0.5 }}>
                        Doctor Directory
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        List of all registered doctors ({doctors.length})
                    </Typography>
                </Box>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

            {loading ? (
                <Box display="flex" justifyContent="center" py={10}><CircularProgress /></Box>
            ) : (
                <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 4, boxShadow: '0 4px 20px rgba(0,0,0,0.03)', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                    <Table sx={{ minWidth: 650 }}>
                        <TableHead sx={{ bgcolor: '#f8fafc' }}>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 'bold', color: '#64748b', py: 2 }}>DOCTOR PROFILE</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', color: '#64748b', py: 2 }}>CONTACT DETAILS</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', color: '#64748b', py: 2 }}>SPECIALIZATION</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', color: '#64748b', py: 2 }}>LICENSE ID</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', color: '#64748b', py: 2 }}>STATUS</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {doctors.length > 0 ? doctors.map((doc) => (
                                <TableRow key={doc.id || Math.random()} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                                    
                                    {/* Profile */}
                                    <TableCell>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <Avatar src={doc.profileImage} sx={{ width: 48, height: 48, bgcolor: '#eff6ff', color: '#3b82f6', border: '2px solid white', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                                                {(doc.fullName || 'D').charAt(0)}
                                            </Avatar>
                                            <Box>
                                                <Typography variant="subtitle2" fontWeight="bold" sx={{ color: '#0f172a' }}>
                                                    Dr. {doc.fullName || "Unknown Name"}
                                                </Typography>
                                                <Box display="flex" alignItems="center" gap={0.5} color="text.secondary">
                                                    <CalendarMonth sx={{ fontSize: 12 }} />
                                                    <Typography variant="caption">{formatDate(doc)}</Typography>
                                                </Box>
                                            </Box>
                                        </Box>
                                    </TableCell>

                                    {/* Contact */}
                                    <TableCell>
                                        <Stack spacing={0.5}>
                                            <Box display="flex" alignItems="center" gap={1}>
                                                <Email sx={{ fontSize: 16, color: '#94a3b8' }} />
                                                <Typography variant="body2" color="text.primary">{doc.email || "No Email"}</Typography>
                                            </Box>
                                            <Box display="flex" alignItems="center" gap={1}>
                                                <Phone sx={{ fontSize: 16, color: '#94a3b8' }} />
                                                <Typography variant="body2" color="text.secondary">{doc.phoneNumber || "No Phone"}</Typography>
                                            </Box>
                                        </Stack>
                                    </TableCell>

                                    {/* Specialization */}
                                    <TableCell>
                                        {doc.specialization ? (
                                            <Chip label={doc.specialization} size="small" sx={{ bgcolor: '#eff6ff', color: '#2563eb', fontWeight: 'bold', borderRadius: 1 }} />
                                        ) : (
                                            <Typography variant="caption" color="text.disabled" fontStyle="italic">Not Updated</Typography>
                                        )}
                                    </TableCell>

                                    {/* License */}
                                    <TableCell>
                                        <Box display="flex" alignItems="center" gap={1} sx={{ bgcolor: '#f8fafc', width: 'fit-content', px: 1, py: 0.5, borderRadius: 1 }}>
                                            <VerifiedUser sx={{ fontSize: 14, color: '#64748b' }} />
                                            <Typography variant="caption" sx={{ fontFamily: 'monospace', fontWeight: 'bold', color: '#475569' }}>
                                                {doc.registrationNumber || "---"}
                                            </Typography>
                                        </Box>
                                    </TableCell>

                                    {/* Status */}
                                    <TableCell>
                                        {getStatusChip(doc.status)}
                                    </TableCell>

                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={5} align="center" sx={{ py: 8 }}>
                                        <Typography variant="h6" color="text.secondary">No Doctors Found</Typography>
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

export default AdminDoctors;