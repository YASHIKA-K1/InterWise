import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Avatar,
  Button,
  TextField,
  Grid,
  Card,
  CardContent,
  Divider,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  Edit,
  Save,
  Cancel,
  Email,
  Phone,
  LocationOn,
  CalendarToday,
  TrendingUp,
  AccountBalance,
  Visibility
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useUser } from '../contexts/UserContext';

const ProfilePage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { user, loading, error, updateUser } = useUser();
  const [editing, setEditing] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [localError, setLocalError] = useState('');
  const [localSuccess, setLocalSuccess] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    company: '',
    bio: ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        location: user.location || '',
        company: user.company || '',
        bio: user.bio || ''
      });
    }
  }, [user]);

  const handleEdit = () => {
    setEditing(true);
    setOpenDialog(true);
  };

  const handleSave = async () => {
    try {
      const result = await updateUser(formData);
      
      if (result.success) {
        setEditing(false);
        setOpenDialog(false);
        setLocalSuccess('Profile updated successfully!');
        setTimeout(() => setLocalSuccess(''), 3000);
      } else {
        setLocalError(result.error || 'Failed to update profile');
        setTimeout(() => setLocalError(''), 3000);
      }
    } catch (err) {
      setLocalError('Failed to update profile');
      setTimeout(() => setLocalError(''), 3000);
    }
  };

  const handleCancel = () => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        location: user.location || '',
        company: user.company || '',
        bio: user.bio || ''
      });
    }
    setEditing(false);
    setOpenDialog(false);
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  if (loading && !user) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (!user) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Alert severity="error">Failed to load user data</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Typography variant="h4" sx={{ fontWeight: 700, letterSpacing: 1 }}>
          Profile
        </Typography>
        <Button
          variant="contained"
          startIcon={<Edit />}
          onClick={handleEdit}
          sx={{ borderRadius: 2 }}
        >
          Edit Profile
        </Button>
      </Box>

      {/* Alerts */}
      {(error || localError) && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setLocalError('')}>
          {error || localError}
        </Alert>
      )}
      {localSuccess && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setLocalSuccess('')}>
          {localSuccess}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Profile Card */}
        <Grid item xs={12} md={4}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card sx={{ height: '100%', textAlign: 'center' }}>
              <CardContent sx={{ p: 4 }}>
                <Avatar
                  sx={{
                    width: 120,
                    height: 120,
                    mx: 'auto',
                    mb: 3,
                    bgcolor: theme.palette.primary.main,
                    fontSize: '3rem'
                  }}
                >
                  {user?.name?.charAt(0).toUpperCase()}
                </Avatar>
                
                <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
                  {user?.name}
                </Typography>
                
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  {user?.company}
                </Typography>
                
                <Chip
                  label="Active Investor"
                  color="success"
                  variant="outlined"
                  sx={{ mb: 3 }}
                />
                
                <Divider sx={{ my: 3 }} />
                
                <Box sx={{ textAlign: 'left' }}>
                  <Box display="flex" alignItems="center" mb={2}>
                    <Email sx={{ mr: 2, color: theme.palette.text.secondary }} />
                    <Typography variant="body2">{user?.email}</Typography>
                  </Box>
                  
                  <Box display="flex" alignItems="center" mb={2}>
                    <Phone sx={{ mr: 2, color: theme.palette.text.secondary }} />
                    <Typography variant="body2">{user?.phone}</Typography>
                  </Box>
                  
                  <Box display="flex" alignItems="center" mb={2}>
                    <LocationOn sx={{ mr: 2, color: theme.palette.text.secondary }} />
                    <Typography variant="body2">{user?.location}</Typography>
                  </Box>
                  
                  <Box display="flex" alignItems="center">
                    <CalendarToday sx={{ mr: 2, color: theme.palette.text.secondary }} />
                    <Typography variant="body2">
                      Joined {new Date(user?.joinDate).toLocaleDateString()}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        {/* Stats and Bio */}
        <Grid item xs={12} md={8}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {/* Stats Cards */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={6} sm={3}>
                <Card sx={{ textAlign: 'center', p: 2 }}>
                  <CardContent sx={{ p: 1 }}>
                    <AccountBalance sx={{ fontSize: 40, color: theme.palette.primary.main, mb: 1 }} />
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      {user?.stats?.totalInvestments}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Investments
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={6} sm={3}>
                <Card sx={{ textAlign: 'center', p: 2 }}>
                  <CardContent sx={{ p: 1 }}>
                    <TrendingUp sx={{ fontSize: 40, color: theme.palette.success.main, mb: 1 }} />
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      ₹{user?.stats?.portfolioValue?.toLocaleString()}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Portfolio Value
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={6} sm={3}>
                <Card sx={{ textAlign: 'center', p: 2 }}>
                  <CardContent sx={{ p: 1 }}>
                    <TrendingUp sx={{ fontSize: 40, color: theme.palette.warning.main, mb: 1 }} />
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      {user?.stats?.totalReturn}%
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Return
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={6} sm={3}>
                <Card sx={{ textAlign: 'center', p: 2 }}>
                  <CardContent sx={{ p: 1 }}>
                    <Visibility sx={{ fontSize: 40, color: theme.palette.info.main, mb: 1 }} />
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      {user?.stats?.watchlistItems}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Watchlist Items
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Bio Section */}
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                  About
                </Typography>
                <Typography variant="body1" sx={{ lineHeight: 1.6 }}>
                  {user?.bio}
                </Typography>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
      </Grid>

      {/* Edit Profile Dialog */}
      <Dialog open={openDialog} onClose={handleCancel} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Profile</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Full Name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  variant="outlined"
                />
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  variant="outlined"
                  type="email"
                />
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  variant="outlined"
                />
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Location"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  variant="outlined"
                />
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Company"
                  name="company"
                  value={formData.company}
                  onChange={handleInputChange}
                  variant="outlined"
                />
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Bio"
                  name="bio"
                  value={formData.bio}
                  onChange={handleInputChange}
                  variant="outlined"
                  multiline
                  rows={4}
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancel} startIcon={<Cancel />}>
            Cancel
          </Button>
          <Button 
            onClick={handleSave} 
            variant="contained" 
            startIcon={loading ? <CircularProgress size={20} /> : <Save />}
            disabled={loading}
          >
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ProfilePage;
