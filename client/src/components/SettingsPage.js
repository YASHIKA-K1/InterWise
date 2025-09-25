import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Switch,
  FormControlLabel,
  Button,
  Grid,
  Card,
  CardContent,
  Alert,
  CircularProgress,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Slider,
  useTheme,
  useMediaQuery,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction
} from '@mui/material';
import {
  Notifications,
  Security,
  Palette,
  Save,
  Refresh,
  Delete,
  Warning
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useUser } from '../contexts/UserContext';

const SettingsPage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { settings, loading, error, updateSettings, resetSettings } = useUser();
  const [localSuccess, setLocalSuccess] = useState('');
  const [localError, setLocalError] = useState('');

  const handleSettingChange = async (key, value) => {
    try {
      const result = await updateSettings({ [key]: value });
      if (result.success) {
        setLocalSuccess('Setting updated successfully!');
        setTimeout(() => setLocalSuccess(''), 2000);
      } else {
        setLocalError(result.error || 'Failed to update setting');
        setTimeout(() => setLocalError(''), 3000);
      }
    } catch (err) {
      setLocalError('Failed to update setting');
      setTimeout(() => setLocalError(''), 3000);
    }
  };

  const handleSaveSettings = async () => {
    try {
      const result = await updateSettings(settings);
      if (result.success) {
        setLocalSuccess('Settings saved successfully!');
        setTimeout(() => setLocalSuccess(''), 3000);
      } else {
        setLocalError(result.error || 'Failed to save settings');
        setTimeout(() => setLocalError(''), 3000);
      }
    } catch (err) {
      setLocalError('Failed to save settings');
      setTimeout(() => setLocalError(''), 3000);
    }
  };

  const handleResetSettings = async () => {
    try {
      const result = await resetSettings();
      if (result.success) {
        setLocalSuccess('Settings reset successfully!');
        setTimeout(() => setLocalSuccess(''), 3000);
      } else {
        setLocalError(result.error || 'Failed to reset settings');
        setTimeout(() => setLocalError(''), 3000);
      }
    } catch (err) {
      setLocalError('Failed to reset settings');
      setTimeout(() => setLocalError(''), 3000);
    }
  };

  const handleDeleteAccount = () => {
    setLocalError('Account deletion requires additional confirmation');
    setTimeout(() => setLocalError(''), 3000);
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Typography variant="h4" sx={{ fontWeight: 700, letterSpacing: 1 }}>
          Settings
        </Typography>
        <Box>
          <Button
            variant="outlined"
            onClick={handleResetSettings}
            sx={{ mr: 2, borderRadius: 2 }}
          >
            Reset
          </Button>
          <Button
            variant="contained"
            startIcon={loading ? <CircularProgress size={20} /> : <Save />}
            onClick={handleSaveSettings}
            disabled={loading}
            sx={{ borderRadius: 2 }}
          >
            Save Changes
          </Button>
        </Box>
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
        {/* Notification Settings */}
        <Grid item xs={12} md={6}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" mb={3}>
                  <Notifications sx={{ mr: 2, color: theme.palette.primary.main }} />
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    Notifications
                  </Typography>
                </Box>
                
                <List>
                  <ListItem>
                    <ListItemText 
                      primary="Email Notifications"
                      secondary="Receive updates via email"
                    />
                    <ListItemSecondaryAction>
                      <Switch
                        checked={settings.emailNotifications}
                        onChange={(e) => handleSettingChange('emailNotifications', e.target.checked)}
                      />
                    </ListItemSecondaryAction>
                  </ListItem>
                  
                  <ListItem>
                    <ListItemText 
                      primary="Push Notifications"
                      secondary="Browser push notifications"
                    />
                    <ListItemSecondaryAction>
                      <Switch
                        checked={settings.pushNotifications}
                        onChange={(e) => handleSettingChange('pushNotifications', e.target.checked)}
                      />
                    </ListItemSecondaryAction>
                  </ListItem>
                  
                  <ListItem>
                    <ListItemText 
                      primary="SMS Notifications"
                      secondary="Text message alerts"
                    />
                    <ListItemSecondaryAction>
                      <Switch
                        checked={settings.smsNotifications}
                        onChange={(e) => handleSettingChange('smsNotifications', e.target.checked)}
                      />
                    </ListItemSecondaryAction>
                  </ListItem>
                  
                  <ListItem>
                    <ListItemText 
                      primary="Market Alerts"
                      secondary="Price movement notifications"
                    />
                    <ListItemSecondaryAction>
                      <Switch
                        checked={settings.marketAlerts}
                        onChange={(e) => handleSettingChange('marketAlerts', e.target.checked)}
                      />
                    </ListItemSecondaryAction>
                  </ListItem>
                  
                  <ListItem>
                    <ListItemText 
                      primary="Portfolio Updates"
                      secondary="Daily portfolio summaries"
                    />
                    <ListItemSecondaryAction>
                      <Switch
                        checked={settings.portfolioUpdates}
                        onChange={(e) => handleSettingChange('portfolioUpdates', e.target.checked)}
                      />
                    </ListItemSecondaryAction>
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        {/* Privacy Settings */}
        <Grid item xs={12} md={6}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" mb={3}>
                  <Security sx={{ mr: 2, color: theme.palette.secondary.main }} />
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    Privacy & Security
                  </Typography>
                </Box>
                
                <FormControl fullWidth sx={{ mb: 3 }}>
                  <InputLabel>Profile Visibility</InputLabel>
                  <Select
                    value={settings.profileVisibility}
                    onChange={(e) => handleSettingChange('profileVisibility', e.target.value)}
                    label="Profile Visibility"
                  >
                    <MenuItem value="public">Public</MenuItem>
                    <MenuItem value="private">Private</MenuItem>
                    <MenuItem value="friends">Friends Only</MenuItem>
                  </Select>
                </FormControl>
                
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.showPortfolioValue}
                      onChange={(e) => handleSettingChange('showPortfolioValue', e.target.checked)}
                    />
                  }
                  label="Show Portfolio Value"
                  sx={{ mb: 2 }}
                />
                
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.allowDataSharing}
                      onChange={(e) => handleSettingChange('allowDataSharing', e.target.checked)}
                    />
                  }
                  label="Allow Data Sharing"
                  sx={{ mb: 2 }}
                />
                
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.twoFactorAuth}
                      onChange={(e) => handleSettingChange('twoFactorAuth', e.target.checked)}
                    />
                  }
                  label="Two-Factor Authentication"
                  sx={{ mb: 2 }}
                />
                
                <Box sx={{ mt: 3 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    Session Timeout: {settings.sessionTimeout} minutes
                  </Typography>
                  <Slider
                    value={settings.sessionTimeout}
                    onChange={(e, value) => handleSettingChange('sessionTimeout', value)}
                    min={15}
                    max={120}
                    step={15}
                    marks={[
                      { value: 15, label: '15m' },
                      { value: 60, label: '1h' },
                      { value: 120, label: '2h' }
                    ]}
                  />
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        {/* Display Settings */}
        <Grid item xs={12} md={6}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" mb={3}>
                  <Palette sx={{ mr: 2, color: theme.palette.info.main }} />
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    Display & Language
                  </Typography>
                </Box>
                
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel>Theme</InputLabel>
                      <Select
                        value={settings.theme}
                        onChange={(e) => handleSettingChange('theme', e.target.value)}
                        label="Theme"
                      >
                        <MenuItem value="light">Light</MenuItem>
                        <MenuItem value="dark">Dark</MenuItem>
                        <MenuItem value="auto">Auto</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel>Language</InputLabel>
                      <Select
                        value={settings.language}
                        onChange={(e) => handleSettingChange('language', e.target.value)}
                        label="Language"
                      >
                        <MenuItem value="en">English</MenuItem>
                        <MenuItem value="hi">Hindi</MenuItem>
                        <MenuItem value="es">Spanish</MenuItem>
                        <MenuItem value="fr">French</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel>Currency</InputLabel>
                      <Select
                        value={settings.currency}
                        onChange={(e) => handleSettingChange('currency', e.target.value)}
                        label="Currency"
                      >
                        <MenuItem value="INR">₹ INR</MenuItem>
                        <MenuItem value="USD">$ USD</MenuItem>
                        <MenuItem value="EUR">€ EUR</MenuItem>
                        <MenuItem value="GBP">£ GBP</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel>Date Format</InputLabel>
                      <Select
                        value={settings.dateFormat}
                        onChange={(e) => handleSettingChange('dateFormat', e.target.value)}
                        label="Date Format"
                      >
                        <MenuItem value="DD/MM/YYYY">DD/MM/YYYY</MenuItem>
                        <MenuItem value="MM/DD/YYYY">MM/DD/YYYY</MenuItem>
                        <MenuItem value="YYYY-MM-DD">YYYY-MM-DD</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        {/* Trading Settings */}
        <Grid item xs={12} md={6}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" mb={3}>
                  <Refresh sx={{ mr: 2, color: theme.palette.warning.main }} />
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    Trading Preferences
                  </Typography>
                </Box>
                
                <FormControl fullWidth sx={{ mb: 3 }}>
                  <InputLabel>Default Order Type</InputLabel>
                  <Select
                    value={settings.defaultOrderType}
                    onChange={(e) => handleSettingChange('defaultOrderType', e.target.value)}
                    label="Default Order Type"
                  >
                    <MenuItem value="market">Market Order</MenuItem>
                    <MenuItem value="limit">Limit Order</MenuItem>
                    <MenuItem value="stop">Stop Order</MenuItem>
                  </Select>
                </FormControl>
                
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.autoRefresh}
                      onChange={(e) => handleSettingChange('autoRefresh', e.target.checked)}
                    />
                  }
                  label="Auto Refresh Data"
                  sx={{ mb: 2 }}
                />
                
                {settings.autoRefresh && (
                  <Box sx={{ mt: 3 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      Refresh Interval: {settings.refreshInterval} seconds
                    </Typography>
                    <Slider
                      value={settings.refreshInterval}
                      onChange={(e, value) => handleSettingChange('refreshInterval', value)}
                      min={10}
                      max={300}
                      step={10}
                      marks={[
                        { value: 10, label: '10s' },
                        { value: 30, label: '30s' },
                        { value: 60, label: '1m' },
                        { value: 300, label: '5m' }
                      ]}
                    />
                  </Box>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        {/* Account Actions */}
        <Grid item xs={12}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <Card sx={{ border: `2px solid ${theme.palette.error.light}` }}>
              <CardContent>
                <Box display="flex" alignItems="center" mb={3}>
                  <Warning sx={{ mr: 2, color: theme.palette.error.main }} />
                  <Typography variant="h6" sx={{ fontWeight: 700, color: theme.palette.error.main }}>
                    Danger Zone
                  </Typography>
                </Box>
                
                <Alert severity="warning" sx={{ mb: 3 }}>
                  These actions are irreversible. Please proceed with caution.
                </Alert>
                
                <Box display="flex" gap={2} flexWrap="wrap">
                  <Button
                    variant="outlined"
                    color="error"
                    startIcon={<Delete />}
                    onClick={handleDeleteAccount}
                    sx={{ borderRadius: 2 }}
                  >
                    Delete Account
                  </Button>
                  
                  <Button
                    variant="outlined"
                    color="warning"
                    startIcon={<Refresh />}
                    onClick={handleResetSettings}
                    sx={{ borderRadius: 2 }}
                  >
                    Reset All Settings
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
      </Grid>
    </Container>
  );
};

export default SettingsPage;
