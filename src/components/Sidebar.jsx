import React, { useContext, useState } from 'react';
import { 
  Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, 
  Box, Typography, Avatar, IconButton, Tooltip, Fade, keyframes, Chip,
  Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Button
} from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { styled, alpha } from '@mui/material/styles';


import DashboardIcon from '@mui/icons-material/DashboardOutlined';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonthOutlined';
import FolderSharedIcon from '@mui/icons-material/FolderSharedOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'; 
import MenuIcon from '@mui/icons-material/Menu';
import PersonIcon from '@mui/icons-material/Person';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import StarRateIcon from '@mui/icons-material/StarRate';
import EmergencyShareIcon from '@mui/icons-material/EmergencyShare';
import LockIcon from '@mui/icons-material/Lock'; 
import FactCheckIcon from '@mui/icons-material/FactCheck'; 
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import SecurityIcon from '@mui/icons-material/Security';
import EventNoteIcon from '@mui/icons-material/EventNote';

const drawerWidth = 280;


const pulse = keyframes`
  0% { box-shadow: 0 0 0 0 rgba(56, 189, 248, 0.4); transform: scale(1); }
  50% { box-shadow: 0 0 0 8px rgba(56, 189, 248, 0); transform: scale(1.05); }
  100% { box-shadow: 0 0 0 0 rgba(56, 189, 248, 0); transform: scale(1); }
`;

const slideIn = keyframes`
  from { opacity: 0; transform: translateX(-10px); }
  to { opacity: 1; transform: translateX(0); }
`;


const SidebarContainer = {
    background: '#1e293b', 
    backgroundImage: `
        linear-gradient(180deg, #334155 0%, #1e293b 50%, #0f172a 100%)
    `,
    color: '#f1f5f9',
    borderRight: '1px solid rgba(255, 255, 255, 0.08)',
    whiteSpace: 'nowrap',
};

const openedMixin = (theme) => ({
  width: drawerWidth,
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.easeOut,
    duration: 400,
  }),
  overflowX: 'hidden',
  ...SidebarContainer,
  boxShadow: '4px 0 24px rgba(0,0,0,0.25)',
});

const closedMixin = (theme) => ({
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: 400,
  }),
  overflowX: 'hidden',
  width: `calc(${theme.spacing(10)})`, 
  ...SidebarContainer,
});

const DrawerHeader = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: theme.spacing(0, 3),
  minHeight: 100, 
  ...theme.mixins.toolbar,
}));

const MuiDrawer = styled(Drawer, { shouldForwardProp: (prop) => prop !== 'open' })(
  ({ theme, open }) => ({
    width: drawerWidth,
    flexShrink: 0,
    whiteSpace: 'nowrap',
    boxSizing: 'border-box',
    ...(open && { ...openedMixin(theme), '& .MuiDrawer-paper': openedMixin(theme) }),
    ...(!open && { ...closedMixin(theme), '& .MuiDrawer-paper': closedMixin(theme) }),
  }),
);

const Sidebar = ({ open, onToggle, onVerifyClick }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, user } = useContext(AuthContext);


  const [logoutOpen, setLogoutOpen] = useState(false);

  const handleLogoutClick = () => {
    setLogoutOpen(true);
  };

  const handleLogoutConfirm = () => {
    setLogoutOpen(false);
    logout();
    navigate('/login');
  };

  const handleLogoutCancel = () => {
    setLogoutOpen(false);
  };


  const patientMenu = [
    { title: 'Dashboard', path: '/patient/dashboard', icon: <DashboardIcon /> },
    { title: 'My Profile', path: '/profile', icon: <PersonIcon /> },
    { title: 'Book Appointment', path: '/patient/book-appointment', icon: <EventAvailableIcon /> },
    { title: 'My Appointments', path: '/patient/my-appointments', icon: <EventNoteIcon /> },
    { title: 'Medical Record', path: '/medical-records', icon: <FolderSharedIcon /> },
    { title: 'Doc Permissions', path: '/patient/permissions', icon: <SecurityIcon /> },
    { title: 'Emergency Requests', path: '/patient/emergency', icon: <EmergencyShareIcon sx={{ color: '#ef4444' }} /> },
  ];
  const adminMenu = [
    { title: 'Overview', path: '/admin-dashboard', icon: <DashboardIcon /> },
    { title: 'Verification Hub', path: '/admin-verifications', icon: <VerifiedUserIcon /> },
    { title: 'Doctor Directory', path: '/admin-doctors', icon: <MedicalServicesIcon /> },
    { title: 'Patient Directory', path: '/admin-users', icon: <PeopleAltIcon /> },
  ];
  const doctorMenu = [
    { title: 'Dashboard', path: '/doctor-dashboard', icon: <DashboardIcon /> },
    { title: 'My Profile', path: '/profile', icon: <PersonIcon /> },
    { title: 'My Schedule', path: '/doctor/schedule', icon: <CalendarMonthIcon /> }, 
    { title: 'My Patients', path: '/doctor/patients', icon: <PeopleAltIcon /> },
    { title: 'Patient Reviews', path: '/doctor/reviews', icon: <StarRateIcon sx={{ color: '#f59e0b' }} /> },
    { title: 'Emergency Feed', path: '/doctor/emergency', icon: <EmergencyShareIcon sx={{ color: '#ef4444' }} /> },
  ];

  let currentMenu = [];
  if (user?.role === 'ADMIN') currentMenu = adminMenu;
  else if (user?.role === 'DOCTOR') currentMenu = doctorMenu;
  else currentMenu = patientMenu;

  if (user?.status === 'NEW') { 
      currentMenu = [{ title: 'Complete Verification', action: 'VERIFY_POPUP', icon: <FactCheckIcon sx={{ color: '#fbbf24' }} /> }, ...currentMenu]; 
  }

  return (
    <>
      <MuiDrawer variant="permanent" open={open}>
        
      
        <DrawerHeader>
          <Box sx={{ 
              display: 'flex', alignItems: 'center', gap: 2,
              opacity: open ? 1 : 0,
              visibility: open ? 'visible' : 'hidden',
              transition: '0.3s ease',
              minWidth: 0
          }}>
              {/* Logo */}
              <Box sx={{ 
                  background: 'linear-gradient(135deg, #0ea5e9 0%, #3b82f6 100%)', 
                  p: 1, borderRadius: '14px', display: 'flex',
                  boxShadow: '0 0 25px rgba(14, 165, 233, 0.6)', 
                  animation: `${pulse} 3s infinite ease-in-out`
              }}>
                  <LocalHospitalIcon sx={{ color: '#fff', fontSize: 26 }} />
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                  <Typography variant="h6" fontWeight="900" sx={{ letterSpacing: 1, color: '#fff', lineHeight: 1, textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}>
                      MEDVAULT
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#94a3b8', fontSize: '0.65rem', letterSpacing: 2, mt: 0.5 }}>
                      HEALTHCARE
                  </Typography>
              </Box>
          </Box>

    
          <IconButton 
              onClick={onToggle} 
              sx={{ 
                  color: '#cbd5e1', 
                  bgcolor: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  width: 38, height: 38,
                  borderRadius: '12px',
                  ml: open ? 0 : 'auto', 
                  transition: 'all 0.3s ease',
                  '&:hover': { 
                      bgcolor: 'rgba(56, 189, 248, 0.2)', 
                      color: '#38bdf8', 
                      borderColor: '#38bdf8',
                      transform: 'scale(1.05)'
                  }
              }}
          >
            {open ? <ChevronLeftIcon /> : <MenuIcon />}
          </IconButton>
        </DrawerHeader>

   
        <Box sx={{ 
            px: 3, 
            mb: 4,
            mt: open ? 2 : 0, 
            opacity: open ? 1 : 0,
            visibility: open ? 'visible' : 'hidden',
            height: open ? 'auto' : 0,
            transition: 'all 0.4s ease',
            overflow: 'hidden'
        }}>
            <Box sx={{ 
                display: 'flex', alignItems: 'center', gap: 2, p: 2.5,
                borderRadius: '20px',
                background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.02))',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(12px)',
                position: 'relative',
                overflow: 'hidden',
                boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
            }}>
                <Avatar sx={{ 
                    width: 48, height: 48, 
                    background: 'linear-gradient(135deg, #f1f5f9 0%, #cbd5e1 100%)',
                    color: '#0f172a', fontWeight: 'bold', zIndex: 1,
                    border: '2px solid rgba(255,255,255,0.2)'
                }}>
                    {user?.fullName?.charAt(0) || <PersonIcon />}
                </Avatar>
                <Box sx={{ minWidth: 0, overflow: 'hidden', zIndex: 1 }}>
                    <Typography variant="body2" fontWeight="800" noWrap sx={{ color: '#fff', fontSize: '0.95rem' }}>
                        {user?.fullName || "User"}
                    </Typography>
                    <Chip 
                      label={user?.role} 
                      size="small" 
                      icon={<VerifiedUserIcon sx={{ fontSize: '12px !important', color: '#38bdf8 !important' }} />}
                      sx={{ 
                          mt: 0.5, 
                          height: 20, 
                          fontSize: '0.65rem', 
                          fontWeight: 'bold',
                          bgcolor: 'rgba(56, 189, 248, 0.15)',
                          color: '#38bdf8',
                          border: '1px solid rgba(56, 189, 248, 0.3)'
                      }} 
                    />
                </Box>
            </Box>
        </Box>

   
        <Box sx={{ 
            flexGrow: 1, overflowY: 'auto', overflowX: 'hidden', px: 2,
            '&::-webkit-scrollbar': { width: '4px' },
            '&::-webkit-scrollbar-thumb': { background: 'rgba(255,255,255,0.1)', borderRadius: '4px' }
        }}>
          <List>
              {currentMenu.map((item, index) => {
                  const isActive = location.pathname === item.path;
                  let isLocked = false;
                  if (item.action === 'VERIFY_POPUP') isLocked = false;
                  else if (user?.status === 'NEW' || user?.status === 'PENDING') {
                    if (!item.path?.includes('dashboard')) isLocked = true;
                  }

                  return (
                      <ListItem key={item.title} disablePadding sx={{ mb: 1, display: 'block', animation: `${slideIn} 0.5s ease forwards`, animationDelay: `${index * 0.05}s`, opacity: 0 }}>
                          <Tooltip title={!open ? item.title : ""} placement="right" arrow>
                              <ListItemButton 
                                  onClick={() => {
                                      if (item.action === 'VERIFY_POPUP') { if (onVerifyClick) onVerifyClick(); } 
                                      else if (!isLocked) { navigate(item.path); }
                                  }}
                                  disabled={isLocked}
                                  sx={{
                                      minHeight: 52,
                                      justifyContent: open ? 'initial' : 'center',
                                      px: 2.5,
                                      borderRadius: '16px',
                                      position: 'relative',
                                      overflow: 'hidden',
                                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                      
                                    
                                      ...(isActive ? {
                                          background: 'linear-gradient(90deg, rgba(56, 189, 248, 0.2) 0%, rgba(56, 189, 248, 0.05) 100%)',
                                          color: '#38bdf8',
                                          '&::before': {
                                              content: '""', position: 'absolute', left: 0, top: '20%', bottom: '20%', width: '4px',
                                              background: '#38bdf8', borderRadius: '0 4px 4px 0',
                                              boxShadow: '0 0 15px #38bdf8'
                                          },
                                          '& .MuiListItemIcon-root': {
                                              color: '#38bdf8',
                                              filter: 'drop-shadow(0 0 5px rgba(56,189,248,0.8))'
                                          }
                                      } : {
                                         
                                          color: isLocked ? '#64748b' : '#cbd5e1', 
                                          '&:hover': {
                                              background: 'rgba(255,255,255,0.05)',
                                              color: '#fff',
                                              transform: 'translateX(6px)',
                                              '& .MuiListItemIcon-root': { color: '#fff' }
                                          }
                                      }),
                                      cursor: isLocked ? 'not-allowed' : 'pointer',
                                      opacity: isLocked ? 0.5 : 1,
                                  }}
                              >
                                  <ListItemIcon sx={{ 
                                      minWidth: 0, mr: open ? 2 : 'auto', justifyContent: 'center', 
                                      color: 'inherit',
                                      transition: '0.3s',
                                  }}>
                                      {item.icon}
                                  </ListItemIcon>
                                  <ListItemText 
                                      primary={item.title} 
                                      primaryTypographyProps={{ 
                                          fontWeight: isActive ? 700 : 500, 
                                          fontSize: '0.95rem',
                                          letterSpacing: 0.3
                                      }} 
                                      sx={{ opacity: open ? 1 : 0 }} 
                                  />
                                  {isLocked && open && <LockIcon fontSize="small" sx={{ ml: 1, fontSize: 16, opacity: 0.5 }} />}
                              </ListItemButton>
                          </Tooltip>
                      </ListItem>
                  );
              })}
          </List>
        </Box>

        <Box sx={{ p: 2, pb: 3 }}>
            <ListItemButton 
              onClick={handleLogoutClick}
              sx={{ 
                  justifyContent: open ? 'initial' : 'center', 
                  color: '#ef4444', 
                  borderRadius: '16px', 
                  border: '1px solid rgba(239, 68, 68, 0.2)', 
                  minHeight: 50,
                  transition: '0.3s', 
                  '&:hover': { 
                      bgcolor: 'rgba(239, 68, 68, 0.2)', 
                      borderColor: '#ef4444',
                      transform: 'translateY(-2px)',
                      color: '#ff7777'
                  } 
              }}
            >
                <ListItemIcon sx={{ minWidth: 0, mr: open ? 2 : 'auto', justifyContent: 'center', color: 'inherit' }}>
                    <LogoutIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText primary="Logout" sx={{ opacity: open ? 1 : 0, fontWeight: 'bold', fontSize: '0.9rem' }} />
            </ListItemButton>
        </Box>

      </MuiDrawer>

    
      <Dialog
        open={logoutOpen}
        onClose={handleLogoutCancel}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        PaperProps={{
            sx: {
                borderRadius: '16px',
                background: '#1e293b',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.1)',
                minWidth: '800px', 
                maxWidth: '90vw',
                minHeight: '180px', 
                display: 'flex',      
                flexDirection: 'column',
                justifyContent: 'center' 
            }
        }}
      >
        <DialogTitle id="alert-dialog-title" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 1 ,fontSize: '1.5rem' }}>
            <LogoutIcon sx={{ color: '#ef4444', fontSize: '4.2rem' }} /> Confirm Logout
        </DialogTitle>
        <DialogContent sx={{ py: 3 }}>
          <DialogContentText id="alert-dialog-description" sx={{ color: '#cbd5e1', fontSize: '1rem' }}>
            Are you sure you want to log out?
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button 
            onClick={handleLogoutCancel} 
            sx={{ 
                color: '#94a3b8', 
                '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.05)' } 
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleLogoutConfirm} 
            autoFocus
            variant="contained"
            sx={{ 
                bgcolor: '#ef4444', 
                '&:hover': { bgcolor: '#dc2626' },
                textTransform: 'none',
                fontWeight: 'bold',
                px: 3
            }}
          >
            Logout
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default Sidebar;