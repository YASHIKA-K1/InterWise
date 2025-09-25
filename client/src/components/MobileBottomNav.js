import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { BottomNavigation, BottomNavigationAction, Paper, useTheme } from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ArticleIcon from '@mui/icons-material/Article';

const MobileBottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();

  const getCurrentValue = () => {
    const path = location.pathname;
    switch (path) {
      case '/dashboard': return 0;
      case '/analytics': return 1;
      case '/screener': return 2;
      case '/watchlist': return 3;
      case '/news': return 4;
      default: return 0;
    }
  };

  const handleChange = (event, newValue) => {
    const routes = ['/dashboard', '/analytics', '/screener', '/watchlist', '/news'];
    navigate(routes[newValue]);
  };

  return (
    <Paper 
      sx={{ 
        position: 'fixed', 
        bottom: 0, 
        left: 0, 
        right: 0, 
        zIndex: 1000,
        display: { xs: 'block', md: 'none' },
        borderTop: `1px solid ${theme.palette.divider}`,
        backgroundColor: theme.palette.background.paper
      }} 
      elevation={3}
    >
      <BottomNavigation
        value={getCurrentValue()}
        onChange={handleChange}
        showLabels
        sx={{
          '& .MuiBottomNavigationAction-root': {
            minWidth: 'auto',
            padding: '6px 0',
            '&.Mui-selected': {
              color: theme.palette.primary.main,
            },
          },
        }}
      >
        <BottomNavigationAction 
          label="Dashboard" 
          icon={<DashboardIcon />} 
        />
        <BottomNavigationAction 
          label="Analytics" 
          icon={<AnalyticsIcon />} 
        />
        <BottomNavigationAction 
          label="Screener" 
          icon={<SearchIcon />} 
        />
        <BottomNavigationAction 
          label="Watchlist" 
          icon={<VisibilityIcon />} 
        />
        <BottomNavigationAction 
          label="News" 
          icon={<ArticleIcon />} 
        />
      </BottomNavigation>
    </Paper>
  );
};

export default MobileBottomNav;
