import React, { useEffect, useState } from 'react';
import { 
    Box, Typography, Table, TableBody, TableCell, TableHead, TableRow, 
    Button, Paper, Avatar, Chip, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, 
    Grid, CircularProgress, Fade, IconButton, Stack, Menu, MenuItem, ListItemIcon, ListItemText, Divider, useTheme 
} from '@mui/material';

import apiClient from '../../api/axiosClient';


import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import FactCheckIcon from '@mui/icons-material/FactCheck';
import CloseIcon from '@mui/icons-material/Close';
import FilterListIcon from '@mui/icons-material/FilterList'; 
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import PersonIcon from '@mui/icons-material/Person';
import AppsIcon from '@mui/icons-material/Apps'; 
import VisibilityIcon from '@mui/icons-material/Visibility';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import HomeIcon from '@mui/icons-material/Home';
import BadgeIcon from '@mui/icons-material/Badge';
import WorkIcon from '@mui/icons-material/Work';
import SecurityIcon from '@mui/icons-material/Security';
import WarningAmberIcon from '@mui/icons-material/WarningAmber'; 

const AdminVerifications = () => {
   
    const [users, setUsers] = useState([]);
    const [filterRole, setFilterRole] = useState('ALL'); 
    const [anchorEl, setAnchorEl] = useState(null); 
    const [selectedUser, setSelectedUser] = useState(null);
    const [docImage, setDocImage] = useState(null);
    const [loadingImage, setLoadingImage] = useState(false);
    
   
    const [openModal, setOpenModal] = useState(false);       
    const [openRejectConfirm, setOpenRejectConfirm] = useState(false); 

    const theme = useTheme();

    
    useEffect(() => { fetchData(); }, []); 

    const fetchData = async () => {
        try {
            const res = await apiClient.get('/admin/pending-users');
            setUsers(res.data);
        } catch (err) { console.error(err); }
    };

    const handleFilterClick = (event) => setAnchorEl(event.currentTarget);
    const handleFilterClose = (role) => { if (role) setFilterRole(role); setAnchorEl(null); };

    const filteredUsers = users.filter(u => {
        if (u.status !== 'PENDING') return false; 
        if (filterRole === 'ALL') return true; 
        if (filterRole === 'DOCTOR') return u.role === 'DOCTOR';
        if (filterRole === 'PATIENT') return u.role !== 'DOCTOR' && u.role !== 'ADMIN';
        return false;
    });

    const handleVerifyClick = async (user) => {
        setSelectedUser(user);
        setOpenModal(true);
        setLoadingImage(true);
        setDocImage(null);
        try {
            const res = await apiClient.get(`/admin/user-id-image/${user.id}`, {
                responseType: 'blob' 
            });
            setDocImage(URL.createObjectURL(res.data));
        } catch (err) { console.error("Image load failed", err); } 
        finally { setLoadingImage(false); }
    };

    const handleViewDocument = () => { if (docImage) window.open(docImage, '_blank'); };

    const handleApprove = async () => {
        try {
            await apiClient.put(`/admin/approve/${selectedUser.id}`);
            fetchData(); setOpenModal(false);
        } catch (err) { alert("Approval Failed"); }
    };

    
    const handleRejectClick = () => {
        setOpenRejectConfirm(true); 
    };

    
    const confirmReject = async () => {
        try {
            await apiClient.put(`/admin/reject/${selectedUser.id}`);
            fetchData(); 
            setOpenRejectConfirm(false); 
            setOpenModal(false);        
        } catch (err) { 
            console.error(err);
            alert("Rejection Failed"); 
        }
    };


    const DetailRow = ({ icon, label, value, isHighlight, highlightColor = 'primary' }) => (
        <Box sx={{ mb: 1.5, display: 'flex', alignItems: 'center' }}>
            <Box sx={{ 
                color: isHighlight ? `${highlightColor}.main` : 'text.secondary', 
                mr: 1.5, 
                p: 0.8, borderRadius: '50%', bgcolor: isHighlight ? `${highlightColor}.lighter` : '#f1f5f9'
            }}>
                {icon}
            </Box>
            <Box sx={{ flex: 1 }}>
                <Typography variant="caption" color="text.secondary" fontWeight="bold" sx={{ fontSize: '0.7rem', textTransform: 'uppercase', display: 'block', lineHeight: 1 }}>
                    {label}
                </Typography>
                {isHighlight ? (
                    <Box sx={{ mt: 0.5, display: 'inline-block', px: 1, py: 0.2, bgcolor: `${highlightColor}.lighter`, color: `${highlightColor}.dark`, borderRadius: 1.5, fontWeight: 'bold', fontSize: '0.85rem', border: `1px solid ${theme.palette[highlightColor].light}` }}>
                        {value || "N/A"}
                    </Box>
                ) : (
                     <Typography variant="body2" fontWeight={600} sx={{ mt: 0.2, color: '#1e293b' }}>
                        {value || "N/A"}
                    </Typography>
                )}
            </Box>
        </Box>
    );

    return (
        <Box sx={{ display: 'flex', bgcolor: '#f8fafc', minHeight: '100vh', width: '100%' }}>
            
            <Box component="main" sx={{ flexGrow: 1, p: 4, overflowX: 'hidden' }}>
                
                {/* Header */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{ p: 1.5, borderRadius: 3, bgcolor: 'white', color: '#0f172a', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                            <VerifiedUserIcon sx={{ fontSize: 32 }} />
                        </Box>
                        <Box>
                            <Typography variant="h4" fontWeight="800" color="#0f172a">Verification Center</Typography>
                            <Typography color="text.secondary" variant="body2">
                                Showing: <strong>{filterRole === 'ALL' ? 'All Requests' : filterRole === 'DOCTOR' ? 'Doctors Only' : 'Patients Only'}</strong>
                            </Typography>
                        </Box>
                    </Box>

                    <Button 
                        variant="contained" startIcon={<FilterListIcon />} onClick={handleFilterClick}
                        sx={{ borderRadius: '30px', px: 3, py: 1, bgcolor: 'white', color: '#0f172a', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', '&:hover': { bgcolor: '#f1f5f9' } }}
                    >
                        Filter Requests
                    </Button>

                    <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => handleFilterClose(null)} PaperProps={{ sx: { borderRadius: 3, minWidth: 200, mt: 1 } }}>
                        <MenuItem onClick={() => handleFilterClose('ALL')} selected={filterRole === 'ALL'}><ListItemIcon><AppsIcon fontSize="small" /></ListItemIcon><ListItemText>All Requests</ListItemText></MenuItem>
                        <MenuItem onClick={() => handleFilterClose('DOCTOR')} selected={filterRole === 'DOCTOR'}><ListItemIcon><LocalHospitalIcon fontSize="small" /></ListItemIcon><ListItemText>Doctors Only</ListItemText></MenuItem>
                        <MenuItem onClick={() => handleFilterClose('PATIENT')} selected={filterRole === 'PATIENT'}><ListItemIcon><PersonIcon fontSize="small" /></ListItemIcon><ListItemText>Patients Only</ListItemText></MenuItem>
                    </Menu>
                </Box>

                {/* Table */}
                <Fade in={true} key={filterRole}>
                    <Paper sx={{ borderRadius: 4, boxShadow: '0 4px 20px rgba(0,0,0,0.02)', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                        <Table>
                            <TableHead sx={{ bgcolor: '#f8fafc' }}>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 'bold', color: '#64748b', py: 2.5 }}>APPLICANT</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold', color: '#64748b' }}>ROLE</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold', color: '#64748b' }}>DETAILS</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold', color: '#64748b' }}>STATUS</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 'bold', color: '#64748b', pr: 4 }}>ACTION</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {filteredUsers.length > 0 ? filteredUsers.map((u) => {
                                    const isDoc = u.role === 'DOCTOR';
                                    return (
                                        <TableRow key={u.id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                                            <TableCell>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                    <Avatar sx={{ bgcolor: isDoc ? '#0f172a' : '#10b981', borderRadius: 2.5, width: 45, height: 45, fontWeight: 'bold' }}>
                                                        {u.fullName?.charAt(0)}
                                                    </Avatar>
                                                    <Box>
                                                        <Typography fontWeight="700" color="#1e293b">{u.fullName}</Typography>
                                                        <Typography variant="caption" color="text.secondary">{u.email}</Typography>
                                                    </Box>
                                                </Box>
                                            </TableCell>
                                            <TableCell>
                                                <Chip label={u.role || "PATIENT"} size="small" sx={{ fontWeight: '800', borderRadius: 1.5, fontSize: '0.7rem', px: 0.5, bgcolor: isDoc ? '#e2e8f0' : '#dcfce7', color: isDoc ? '#475569' : '#166534' }} />
                                            </TableCell>
                                            <TableCell>
                                                <Stack>
                                                    {isDoc ? (
                                                        <><Typography variant="body2" fontWeight="600">{u.registrationNumber}</Typography><Typography variant="caption" color="text.secondary">License No</Typography></>
                                                    ) : (
                                                        <><Typography variant="body2" fontWeight="600">{u.age} Yrs / {u.gender}</Typography><Typography variant="caption" color="text.secondary">Demographics</Typography></>
                                                    )}
                                                </Stack>
                                            </TableCell>
                                            <TableCell>
                                                <Chip label="Pending" color="warning" size="small" variant="filled" sx={{ fontWeight: 'bold', color: '#fff' }} />
                                            </TableCell>
                                            <TableCell align="right" sx={{ pr: 3 }}>
                                                <IconButton onClick={() => handleVerifyClick(u)} sx={{ bgcolor: '#0f172a', color: 'white', borderRadius: 2, '&:hover': { bgcolor: '#334155', transform: 'scale(1.1)', transition: '0.2s' } }}>
                                                    <FactCheckIcon fontSize="small" />
                                                </IconButton>
                                            </TableCell>
                                        </TableRow>
                                    );
                                }) : (
                                    <TableRow>
                                        <TableCell colSpan={5} align="center" sx={{ py: 10 }}>
                                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 0.5 }}>
                                                <FactCheckIcon sx={{ fontSize: 50, color: '#cbd5e1', mb: 2 }} />
                                                <Typography fontWeight="bold" color="text.secondary">No pending requests found.</Typography>
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </Paper>
                </Fade>

                {/* --- MAIN VERIFICATION MODAL --- */}
                <Dialog 
                    open={openModal} 
                    onClose={() => setOpenModal(false)} 
                    maxWidth="md" 
                    fullWidth 
                    scroll="body"
                    PaperProps={{ 
                        sx: { 
                            borderRadius: '20px', 
                            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', 
                            overflow: 'hidden',
                            background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)'
                        } 
                    }}
                >
                    {/* ... (Existing Dialog Header & Content stays exactly the same) ... */}
                    {/* (To save space, I am keeping the content part identical to your previous code) */}
                    
                    <DialogTitle sx={{ px: 3, py: 2.5, background: 'linear-gradient(135deg, #0f172a 0%, #334155 100%)', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                         <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Avatar sx={{ width: 60, height: 60, bgcolor: selectedUser?.role === 'DOCTOR' ? '#38bdf8' : '#4ade80', color: '#0f172a', fontWeight: '900', border: '3px solid white' }}>{selectedUser?.fullName?.charAt(0)}</Avatar>
                            <Box><Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)', fontWeight: 'bold' }}>ID: #{selectedUser?.id}</Typography><Typography variant="h5" fontWeight="800">{selectedUser?.fullName}</Typography><Chip label={selectedUser?.role} size="small" sx={{ mt: 0.5, height: 20, fontSize: '0.7rem', bgcolor: 'rgba(255,255,255,0.15)', color: 'white', fontWeight: 'bold', border: '1px solid rgba(255,255,255,0.3)' }} /></Box>
                        </Box>
                        <IconButton onClick={() => setOpenModal(false)} sx={{ color: 'rgba(255,255,255,0.8)' }}><CloseIcon /></IconButton>
                    </DialogTitle>
                    
                    <DialogContent sx={{ p: 3 }}>
                         <Grid container spacing={2}>
                            <Grid item xs={12} md={6}>
                                <Paper elevation={0} sx={{ p: 2.5, borderRadius: 3, border: '1px solid #e2e8f0', bgcolor: 'white', height: '100%' }}>
                                    <Typography variant="subtitle2" fontWeight="800" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1, color: '#0f172a' }}><PersonIcon color="primary" fontSize="small" /> PERSONAL</Typography>
                                    <DetailRow icon={<EmailIcon sx={{ fontSize: 16 }} />} label="Email" value={selectedUser?.email} />
                                    <DetailRow icon={<PhoneIcon sx={{ fontSize: 16 }} />} label="Phone" value={selectedUser?.phoneNumber} isHighlight />
                                    <Stack direction="row" spacing={2}><Box flex={1}><DetailRow icon={<PersonIcon sx={{ fontSize: 16 }} />} label="Age" value={selectedUser?.age ? `${selectedUser.age} Yrs` : null} /></Box><Box flex={1}><DetailRow icon={<PersonIcon sx={{ fontSize: 16 }} />} label="Gender" value={selectedUser?.gender} /></Box></Stack>
                                    <Divider sx={{ my: 1.5, borderStyle: 'dashed' }} />
                                    <DetailRow icon={<HomeIcon sx={{ fontSize: 16 }} />} label="Address" value={selectedUser?.address} />
                                    <DetailRow icon={<LocalHospitalIcon sx={{ fontSize: 16 }} />} label="Emergency" value={selectedUser?.emergencyContact} isHighlight highlightColor="error" />
                                </Paper>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Stack spacing={2} height="100%">
                                    {selectedUser?.role === 'DOCTOR' ? (
                                         <Paper elevation={0} sx={{ p: 2.5, borderRadius: 3, border: '1px solid #e2e8f0', bgcolor: 'white' }}>
                                            <Typography variant="subtitle2" fontWeight="800" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1, color: '#0f172a' }}><WorkIcon sx={{ color: '#8b5cf6', fontSize: 18 }} /> PROFESSIONAL</Typography>
                                            <DetailRow icon={<WorkIcon sx={{ fontSize: 16 }} />} label="Specialization" value={selectedUser?.specialization} isHighlight highlightColor="secondary" />
                                            <DetailRow icon={<WorkIcon sx={{ fontSize: 16 }} />} label="Fee" value={selectedUser?.consultationFee ? `₹ ${selectedUser.consultationFee}` : "N/A"} />
                                            <DetailRow icon={<BadgeIcon sx={{ fontSize: 16 }} />} label="License No" value={selectedUser?.registrationNumber} isHighlight highlightColor="secondary" />
                                            <Stack direction="row" spacing={1}><Box flex={1}><DetailRow icon={<VerifiedUserIcon sx={{ fontSize: 16 }} />} label="Degree" value={selectedUser?.qualification} /></Box><Box flex={1}><DetailRow icon={<VerifiedUserIcon sx={{ fontSize: 16 }} />} label="Exp" value={selectedUser?.experienceYears ? `${selectedUser.experienceYears} Yrs` : null} /></Box></Stack>
                                        </Paper>
                                    ) : (
                                        <Paper elevation={0} sx={{ p: 2, borderRadius: 3, border: '1px dashed #cbd5e1', bgcolor: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 1, minHeight: 120 }}><PersonIcon sx={{ fontSize: 30, color: '#cbd5e1' }} /><Typography variant="caption" color="text.secondary" fontWeight="500">No professional details for Patients.</Typography></Paper>
                                    )}
                                    <Paper elevation={0} sx={{ p: 2, flexGrow: 1, borderRadius: 3, overflow: 'hidden', position: 'relative', background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)', border: '1px solid #6ee7b7', display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 3 }}>
                                        <SecurityIcon sx={{ position: 'absolute', bottom: -10, left: -10, fontSize: 80, opacity: 0.1, color: '#059669' }} />
                                        <Box><Typography variant="subtitle2" fontWeight="800" sx={{ color: '#065f46' }}>ID Verification</Typography><Typography variant="caption" sx={{ color: '#047857' }}>Official Gov ID Proof</Typography></Box>
                                        {loadingImage ? (<CircularProgress size={20} color="success" />) : (<Button variant="contained" size="small" startIcon={<VisibilityIcon />} onClick={handleViewDocument} disabled={!docImage} sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 'bold', px: 2, bgcolor: '#059669', boxShadow: 'none', '&:hover': { bgcolor: '#047857' }, }}>View ID</Button>)}
                                    </Paper>
                                </Stack>
                            </Grid>
                        </Grid>
                    </DialogContent>

                    {/* Footer - Updated for Popup */}
                    <DialogActions sx={{ p: 3, pt: 1, bgcolor: 'transparent', justifyContent: 'space-between' }}>
                         <Button onClick={() => setOpenModal(false)} sx={{ color: '#64748b', fontWeight: 'bold' }}>Cancel</Button>
                         <Stack direction="row" spacing={2}>
                             <Button 
                                onClick={handleRejectClick} 
                                variant="outlined" 
                                color="error" 
                                size="small" 
                                sx={{ fontWeight: 'bold', borderRadius: 2, px: 2 }}
                             >
                                Reject
                             </Button>
                             <Button onClick={handleApprove} variant="contained" size="small" sx={{ bgcolor: '#0f172a', fontWeight: 'bold', borderRadius: 2, px: 3, '&:hover': { bgcolor: '#1e293b' } }}>
                                 Approve & Verify
                             </Button>
                         </Stack>
                    </DialogActions>
                </Dialog>

                {/* 🔴 NEW: REJECTION CONFIRMATION DIALOG */}
                <Dialog
                    open={openRejectConfirm}
                    onClose={() => setOpenRejectConfirm(false)}
                    aria-labelledby="alert-dialog-title"
                    aria-describedby="alert-dialog-description"
                    PaperProps={{ sx: { borderRadius: '16px', p: 1 } }}
                >
                    <DialogTitle id="alert-dialog-title" sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#b91c1c' }}>
                        <WarningAmberIcon color="error" />
                        Confirm Rejection
                    </DialogTitle>
                    <DialogContent>
                        <DialogContentText id="alert-dialog-description" sx={{ color: '#475569' }}>
                            Are you sure you want to <strong>permanently reject</strong> this application for <strong>{selectedUser?.fullName}</strong>?
                            <br/><br/>
                            This action cannot be undone.
                        </DialogContentText>
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 2 }}>
                        <Button onClick={() => setOpenRejectConfirm(false)} color="inherit" sx={{ fontWeight: 'bold', color: '#64748b' }}>
                            Cancel
                        </Button>
                        <Button onClick={confirmReject} variant="contained" color="error" autoFocus sx={{ borderRadius: 2, fontWeight: 'bold' }}>
                            Yes, Reject User
                        </Button>
                    </DialogActions>
                </Dialog>

            </Box>
        </Box>
    );
};

export default AdminVerifications;