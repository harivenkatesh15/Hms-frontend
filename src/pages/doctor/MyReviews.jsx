import React, { useState, useEffect, useContext } from 'react';
import { 
    Box, Typography, Paper, Grid, Rating, Avatar, Divider, Chip, 
    CircularProgress, Stack, Fade, Card, CardContent, IconButton, LinearProgress 
} from '@mui/material';
import { 
    Star, FormatQuote, Group, ThumbUpAlt, FilterList, 
    Event, AccessTime, MedicalServices, SentimentVeryDissatisfied,
    BarChart
} from '@mui/icons-material';


import apiClient from '../../api/axiosClient';

import { AuthContext } from '../../context/AuthContext';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);


const colors = {
    pageBg: '#f8fafc',
    sidebarBlue: '#1e293b', 
    sidebarDark: '#0f172a',
    blueCardGrad: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', 
    purpleGrad: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
    tealGrad: 'linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)',
    orangeGrad: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)',
    textMain: '#1e293b',
    textLight: '#94a3b8',
    textWhite: '#f8fafc'
};

const MyReviews = () => {
    
    const { user } = useContext(AuthContext);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    
    const [stats, setStats] = useState({ 
        avg: 0, total: 0, distribution: [0,0,0,0,0], satisfaction: 0
    });

    useEffect(() => {
        const fetchReviews = async () => {
            if (!user || !user.id) return;

            try {
               
                const res = await apiClient.get(`/reviews/doctor/${user.id}`);
                
                const data = Array.isArray(res.data) ? res.data : [];
                setReviews(data);
                calculateStats(data);
            } catch (err) {
                console.error("Error fetching reviews:", err);
            } finally {
                setLoading(false);
            }
        };
        
        fetchReviews();
    }, [user]);

    const calculateStats = (data) => {
        if (data.length === 0) return;
        const total = data.length;
        const sum = data.reduce((acc, r) => acc + (r.rating || 0), 0);
        const avg = (sum / total).toFixed(1);

        const dist = [0, 0, 0, 0, 0];
        let positiveCount = 0;
        data.forEach(r => {
            const rating = r.rating || 0;
            if(rating >= 1 && rating <= 5) dist[5 - rating]++;
            if(rating >= 4) positiveCount++;
        });
        const satisfaction = ((positiveCount / total) * 100).toFixed(0);
        setStats({ avg, total, distribution: dist, satisfaction });
    };

    const getSentimentBadge = (rating) => {
        if (rating === 5) return <Chip label="Excellent" size="small" sx={{ bgcolor: '#ecfdf5', color: '#047857', fontWeight: '800', borderRadius: '8px' }} />;
        if (rating === 4) return <Chip label="Great" size="small" sx={{ bgcolor: '#eff6ff', color: '#1d4ed8', fontWeight: '800', borderRadius: '8px' }} />;
        if (rating === 3) return <Chip label="Average" size="small" sx={{ bgcolor: '#fff7ed', color: '#c2410c', fontWeight: '800', borderRadius: '8px' }} />;
        return <Chip label="Poor" size="small" sx={{ bgcolor: '#fef2f2', color: '#b91c1c', fontWeight: '800', borderRadius: '8px' }} />;
    };

    const formatDate = (dateInput) => {
        if (!dateInput) return 'N/A';
        if (Array.isArray(dateInput)) {
            return dayjs(new Date(dateInput[0], dateInput[1] - 1, dateInput[2])).format('MMM D, YYYY');
        }
        return dayjs(dateInput).format('MMM D, YYYY');
    };

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: colors.pageBg }}>
            
            <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 5 }, overflowX: 'hidden' }}>
                
                {/* --- HEADER --- */}
                <Box sx={{ mb: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'end' }}>
                    <Box>
                        <Typography variant="h3" fontWeight="900" sx={{ color: colors.textMain, letterSpacing: -1 }}>
                            Patient <span style={{ background: colors.purpleGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Feedback</span>
                        </Typography>
                        <Typography variant="body1" sx={{ color: colors.textLight, mt: 1, maxWidth: 600 }}>
                            Monitor your reputation score and read verified patient reviews to improve your practice.
                        </Typography>
                    </Box>
                    <IconButton sx={{ bgcolor: 'white', boxShadow: '0 4px 14px rgba(0,0,0,0.05)' }}><FilterList /></IconButton>
                </Box>

                {loading ? (
                    <Box display="flex" justifyContent="center" mt={10}><CircularProgress /></Box>
                ) : (
                    <>
                    {/* --- KPI CARDS ROW --- */}
                    <Grid container spacing={3} sx={{ mb: 5 }}>
                        <Grid item xs={12} md={4}>
                            <Paper sx={{ p: 3, borderRadius: 5, background: 'white', color: colors.textMain, border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: 3, transition: '0.3s', '&:hover': { transform: 'translateY(-5px)', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' } }}>
                                <Avatar sx={{ width: 64, height: 64, background: colors.purpleGrad, color: 'white', boxShadow: '0 8px 16px rgba(99, 102, 241, 0.3)' }}><Star fontSize="large" /></Avatar>
                                <Box>
                                    <Typography variant="h4" fontWeight="900">{stats.avg}</Typography>
                                    <Typography variant="body2" color="text.secondary" fontWeight="bold">Average Rating</Typography>
                                </Box>
                            </Paper>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <Paper sx={{ p: 3, borderRadius: 5, background: 'white', color: colors.textMain, border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: 3, transition: '0.3s', '&:hover': { transform: 'translateY(-5px)', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' } }}>
                                <Avatar sx={{ width: 64, height: 64, background: colors.orangeGrad, color: 'white', boxShadow: '0 8px 16px rgba(245, 158, 11, 0.3)' }}><Group fontSize="large" /></Avatar>
                                <Box>
                                    <Typography variant="h4" fontWeight="900">{stats.total}</Typography>
                                    <Typography variant="body2" color="text.secondary" fontWeight="bold">Total Reviews</Typography>
                                </Box>
                            </Paper>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <Paper sx={{ p: 3, borderRadius: 5, background: 'white', color: colors.textMain, border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: 3, transition: '0.3s', '&:hover': { transform: 'translateY(-5px)', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' } }}>
                                <Avatar sx={{ width: 64, height: 64, background: colors.tealGrad, color: 'white', boxShadow: '0 8px 16px rgba(20, 184, 166, 0.3)' }}><ThumbUpAlt fontSize="large" /></Avatar>
                                <Box>
                                    <Typography variant="h4" fontWeight="900">{stats.satisfaction}%</Typography>
                                    <Typography variant="body2" color="text.secondary" fontWeight="bold">Satisfaction Rate</Typography>
                                </Box>
                            </Paper>
                        </Grid>
                    </Grid>

                    {/* --- MAIN CONTENT SPLIT --- */}
                    <Grid container spacing={4} alignItems="flex-start">
                        
                        {/* --- ANALYTICS (Sticky Left) --- */}
                        <Grid item xs={12} md={4}>
                            <Paper sx={{ 
                                position: 'sticky', 
                                top: 20, 
                                p: 4, 
                                borderRadius: 5, 
                                background: colors.blueCardGrad, 
                                color: 'white',
                                boxShadow: '0 20px 50px -10px rgba(15, 23, 42, 0.5)',
                                overflow: 'hidden'
                            }}>
                                <Box sx={{ position: 'absolute', top: -50, right: -50, width: 150, height: 150, borderRadius: '50%', background: 'rgba(99, 102, 241, 0.3)', filter: 'blur(50px)' }} />

                                <Box display="flex" justifyContent="space-between" alignItems="center" mb={4} position="relative" zIndex={2}>
                                    <Box>
                                        <Typography variant="h6" fontWeight="800">Rating Breakdown</Typography>
                                        <Typography variant="caption" sx={{ opacity: 0.6 }}>Last 30 Days</Typography>
                                    </Box>
                                    <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.1)', color: '#fbbf24' }}><BarChart /></Avatar>
                                </Box>
                                
                                <Stack spacing={2.5} position="relative" zIndex={2}>
                                    {[5, 4, 3, 2, 1].map((star, index) => {
                                        const count = stats.distribution[index];
                                        const percent = stats.total > 0 ? (count / stats.total) * 100 : 0;
                                        const barColor = star >= 4 ? '#34d399' : (star === 3 ? '#fbbf24' : '#f87171');
                                        
                                        return (
                                            <Box key={star}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <Typography fontWeight="bold" sx={{ fontSize: '0.9rem' }}>{star}</Typography>
                                                        <Star sx={{ fontSize: 14, color: '#fbbf24' }} />
                                                    </Box>
                                                    <Typography fontWeight="bold" sx={{ fontSize: '0.85rem', opacity: 0.8 }}>{count}</Typography>
                                                </Box>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                    <LinearProgress 
                                                        variant="determinate" 
                                                        value={percent} 
                                                        sx={{ 
                                                            height: 10, 
                                                            flexGrow: 1,
                                                            borderRadius: 5, 
                                                            bgcolor: 'rgba(255,255,255,0.1)', 
                                                            '& .MuiLinearProgress-bar': { 
                                                                borderRadius: 5,
                                                                bgcolor: barColor, 
                                                                boxShadow: `0 0 10px ${barColor}` 
                                                            } 
                                                        }} 
                                                    />
                                                    <Typography variant="caption" sx={{ width: 35, textAlign: 'right', fontWeight: 'bold', opacity: 0.7 }}>{percent.toFixed(0)}%</Typography>
                                                </Box>
                                            </Box>
                                        );
                                    })}
                                </Stack>

                                <Divider sx={{ my: 4, borderColor: 'rgba(255,255,255,0.1)' }} />
                                
                                <Box textAlign="center">
                                    <Typography variant="body2" sx={{ opacity: 0.7, mb: 1 }}>Recommendation Score</Typography>
                                    <Typography variant="h3" fontWeight="900" sx={{ background: 'linear-gradient(to right, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                        {stats.satisfaction}/100
                                    </Typography>
                                </Box>
                            </Paper>
                        </Grid>

                        {/* --- REVIEWS FEED --- */}
                        <Grid item xs={12} md={8}>
                            <Stack spacing={3}>
                                {reviews.length === 0 ? (
                                    <Paper sx={{ p: 8, textAlign: 'center', borderRadius: 5, bgcolor: '#f8fafc', border: '2px dashed #e2e8f0' }}>
                                        <SentimentVeryDissatisfied sx={{ fontSize: 60, color: '#94a3b8', mb: 2 }} />
                                        <Typography variant="h6" color="text.secondary" fontWeight="bold">No reviews yet</Typography>
                                        <Typography variant="body2" color="text.secondary">When patients review your appointments, they will appear here.</Typography>
                                    </Paper>
                                ) : reviews.map((review, index) => (
                                    <Fade in={true} timeout={300 + (index * 100)} key={review.id || index}>
                                        <Card sx={{ 
                                            borderRadius: 5, border: '1px solid #f1f5f9', boxShadow: 'none',
                                            transition: '0.3s', 
                                            '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 10px 40px -10px rgba(0,0,0,0.08)' }
                                        }}>
                                            <CardContent sx={{ p: 3 }}>
                                                {/* Review Header */}
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                                                    <Box sx={{ display: 'flex', gap: 2 }}>
                                                        <Avatar sx={{ 
                                                            bgcolor: review.rating >= 4 ? '#dcfce7' : '#fee2e2', 
                                                            color: review.rating >= 4 ? '#166534' : '#991b1b',
                                                            fontWeight: '900', width: 48, height: 48
                                                        }}>
                                                            {review.patientName ? review.patientName.charAt(0) : "P"}
                                                        </Avatar>
                                                        <Box>
                                                            <Typography variant="subtitle1" fontWeight="bold" sx={{ color: colors.textMain }}>
                                                                {review.patientName || "Anonymous"}
                                                            </Typography>
                                                            <Typography variant="caption" fontWeight="600" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                                <AccessTime sx={{ fontSize: 14 }} /> {review.date ? dayjs(review.date).fromNow() : "Recently"}
                                                            </Typography>
                                                        </Box>
                                                    </Box>
                                                    {getSentimentBadge(review.rating)}
                                                </Box>

                                                {/* Context Chips */}
                                                <Stack direction="row" spacing={1} sx={{ mb: 2, flexWrap: 'wrap', gap: 1 }}>
                                                    <Chip 
                                                        icon={<MedicalServices sx={{ fontSize: '14px !important' }} />} 
                                                        label={review.appointmentReason || "General Visit"} 
                                                        size="small" 
                                                        sx={{ bgcolor: '#f8fafc', border: '1px solid #e2e8f0', fontWeight: '600' }}
                                                    />
                                                    <Chip 
                                                        icon={<Event sx={{ fontSize: '14px !important' }} />} 
                                                        label={formatDate(review.appointmentDate)} 
                                                        size="small" 
                                                        sx={{ bgcolor: '#f8fafc', border: '1px solid #e2e8f0', fontWeight: '600' }}
                                                    />
                                                </Stack>

                                                <Divider sx={{ mb: 2 }} />

                                                {/* Comment */}
                                                <Box>
                                                    <Rating value={review.rating || 0} readOnly size="small" sx={{ mb: 1 }} />
                                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                                        <FormatQuote sx={{ color: '#cbd5e1', transform: 'rotate(180deg)' }} />
                                                        <Typography variant="body1" sx={{ color: '#334155', fontStyle: 'italic', lineHeight: 1.6 }}>
                                                            {review.comment}
                                                        </Typography>
                                                    </Box>
                                                </Box>
                                            </CardContent>
                                        </Card>
                                    </Fade>
                                ))}
                            </Stack>
                        </Grid>
                    </Grid>
                    </>
                )}
            </Box>
        </Box>
    );
};

export default MyReviews;