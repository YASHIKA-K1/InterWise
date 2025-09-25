import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  Box, 
  IconButton, 
  Avatar,
  Menu,
  MenuItem,
  Divider,
  Chip,
  useTheme
} from '@mui/material';
import { 
  Menu as MenuIcon, 
  AccountCircle, 
  Settings, 
  Logout,
  Notifications
} from '@mui/icons-material';
import { useUser } from '../contexts/UserContext';

const Navbar = ({ onToggleSidebar, sidebarOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const { user, logout } = useUser();
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleLogout = () => {
    logout();
    window.location = '/login';
  };

  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const getPageTitle = () => {
    const path = location.pathname;
    switch (path) {
      case '/dashboard': return 'Dashboard';
      case '/analytics': return 'Analytics';
      case '/screener': return 'Stock Screener';
      case '/watchlist': return 'Watchlist';
      case '/news': return 'News Feed';
      case '/profile': return 'Profile';
      case '/settings': return 'Settings';
      default: return 'InvestWise';
    }
  };

  return (
    <AppBar 
      position="sticky" 
      color="default" 
      elevation={1}
      sx={{
        backgroundColor: theme.palette.mode === 'dark' ? '#23272f' : '#fff',
        borderBottom: `1px solid ${theme.palette.divider}`,
        backdropFilter: 'blur(10px)',
        background: theme.palette.mode === 'dark' 
          ? 'rgba(35, 39, 47, 0.8)' 
          : 'rgba(255, 255, 255, 0.8)'
      }}
    >
      <Toolbar sx={{ px: { xs: 1, md: 3 } }}>
        {/* Hamburger Menu Button - Only show when sidebar is closed */}
        {!sidebarOpen && (
          <IconButton 
            edge="start" 
            color="inherit" 
            sx={{ 
              mr: 2,
              '&:hover': {
                backgroundColor: theme.palette.action.hover
              }
            }} 
            onClick={onToggleSidebar}
            aria-label="Open sidebar"
          >
            <MenuIcon />
          </IconButton>
        )}

        {/* Page Title */}
        <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center' }}>
          <Typography 
            variant="h6" 
            sx={{ 
              fontWeight: 700, 
              letterSpacing: 0.5,
              color: theme.palette.text.primary,
              display: { xs: 'none', sm: 'block' }
            }}
          >
            {getPageTitle()}
          </Typography>
          
          {/* Breadcrumb for mobile */}
          <Box sx={{ display: { xs: 'block', sm: 'none' }, ml: 1 }}>
            <Chip 
              label={getPageTitle()} 
              size="small" 
              variant="outlined"
              sx={{ 
                fontWeight: 600,
                borderColor: theme.palette.primary.main,
                color: theme.palette.primary.main
              }}
            />
          </Box>
        </Box>

        {/* Right side actions */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {/* Notifications */}
          <IconButton 
            color="inherit" 
            sx={{ 
              '&:hover': { backgroundColor: theme.palette.action.hover }
            }}
            aria-label="Notifications"
          >
            <Notifications />
          </IconButton>

          {/* Profile Menu */}
          <IconButton
            onClick={handleProfileMenuOpen}
            size="small"
            sx={{ 
              ml: 1,
              '&:hover': { backgroundColor: theme.palette.action.hover }
            }}
            aria-controls={open ? 'profile-menu' : undefined}
            aria-haspopup="true"
            aria-expanded={open ? 'true' : undefined}
          >
            <Avatar sx={{ width: 32, height: 32, bgcolor: theme.palette.primary.main }}>
              {user?.name ? user.name.charAt(0).toUpperCase() : <AccountCircle />}
            </Avatar>
          </IconButton>

          {/* Profile Dropdown Menu */}
          <Menu
            anchorEl={anchorEl}
            id="profile-menu"
            open={open}
            onClose={handleProfileMenuClose}
            onClick={handleProfileMenuClose}
            PaperProps={{
              elevation: 3,
              sx: {
                overflow: 'visible',
                filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
                mt: 1.5,
                minWidth: 200,
                '& .MuiAvatar-root': {
                  width: 32,
                  height: 32,
                  ml: -0.5,
                  mr: 1,
                },
                '&:before': {
                  content: '""',
                  display: 'block',
                  position: 'absolute',
                  top: 0,
                  right: 14,
                  width: 10,
                  height: 10,
                  bgcolor: 'background.paper',
                  transform: 'translateY(-50%) rotate(45deg)',
                  zIndex: 0,
                },
              },
            }}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          >
            <MenuItem onClick={() => { navigate('/profile'); handleProfileMenuClose(); }}>
              <AccountCircle sx={{ mr: 1 }} />
              Profile
            </MenuItem>
            <MenuItem onClick={() => { navigate('/settings'); handleProfileMenuClose(); }}>
              <Settings sx={{ mr: 1 }} />
              Settings
            </MenuItem>
            <Divider />
            <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
              <Logout sx={{ mr: 1 }} />
              Logout
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;