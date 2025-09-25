import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, Link as RouterLink, useLocation } from 'react-router-dom';
import LoginPage from './LoginPage';
import RegisterPage from './RegisterPage';
import DashboardPage from './DashboardPage';
import StockScreenerPage from './StockScreenerPage';
import StockDetailPage from './stockDetailPage';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import Watchlist from './components/Watchlist';
import NewsFeed from './components/NewsFeed';
import Navbar from './components/Navbar';
import MobileBottomNav from './components/MobileBottomNav';
import ProfilePage from './components/ProfilePage';
import SettingsPage from './components/SettingsPage';
import { UserProvider, useUser } from './contexts/UserContext';
import { 
  ThemeProvider, createTheme, CssBaseline, Box, Drawer, List, ListItem, ListItemIcon, 
  ListItemText, Switch, Typography as MuiTypography, IconButton, 
  useMediaQuery, useTheme
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import SearchIcon from '@mui/icons-material/Search';
import LogoutIcon from '@mui/icons-material/Logout';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import WatchlistIcon from '@mui/icons-material/Visibility';
import NewsIcon from '@mui/icons-material/Article';
import MenuIcon from '@mui/icons-material/Menu';

const getTheme = (mode) => createTheme({
  palette: {
    mode,
    primary: { main: mode === 'dark' ? '#8ecae6' : '#003049' },
    secondary: { main: mode === 'dark' ? '#ffb703' : '#f77f00' },
    background: {
      default: mode === 'dark' ? '#181a20' : '#f6f7fa',
      paper: mode === 'dark' ? '#23272f' : '#fff',
    },
    text: {
      primary: mode === 'dark' ? '#f1faee' : '#22223b',
      secondary: mode === 'dark' ? '#b0b3b8' : '#4a4e69',
    },
    divider: mode === 'dark' ? '#444' : '#e0e0e0',
  },
  typography: {
    fontFamily: 'Inter, Roboto, Arial, sans-serif',
    h4: { fontWeight: 700 },
    h6: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
        },
      },
    },
  },
});



const drawerWidth = 220;

const Sidebar = ({ open, onClose, darkMode, onToggleTheme, isMobile }) => {
    const location = useLocation();
    const theme = useTheme();
    const { user, logout } = useUser();

    const handleLogout = () => {
        logout();
        window.location = '/login';
    };

    const menuItems = [
        { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
        { text: 'Analytics', icon: <AnalyticsIcon />, path: '/analytics' },
        { text: 'Stock Screener', icon: <SearchIcon />, path: '/screener' },
        { text: 'Watchlist', icon: <WatchlistIcon />, path: '/watchlist' },
        { text: 'News', icon: <NewsIcon />, path: '/news' },
    ];

    const isActiveRoute = (path) => location.pathname === path;

    return (
        <Drawer
            variant={isMobile ? 'temporary' : 'persistent'}
            open={open}
            onClose={onClose}
            sx={{
                width: open ? drawerWidth : 0,
                flexShrink: 0,
                transition: 'width 0.3s ease-in-out',
                '& .MuiDrawer-paper': {
                    width: drawerWidth,
                    boxSizing: 'border-box',
                    backgroundColor: theme.palette.mode === 'dark' ? '#1a1d23' : '#f8f9fa',
                    borderRight: `1px solid ${theme.palette.divider}`,
                    transition: 'width 0.3s ease-in-out',
                    overflowX: 'hidden',
                },
            }}
            ModalProps={{
                keepMounted: true,
            }}
        >
            <Box sx={{ 
                p: 2, 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between',
                borderBottom: `1px solid ${theme.palette.divider}`,
                minHeight: 64
            }}>
                <MuiTypography 
                    variant="h6" 
                    sx={{ 
                        fontWeight: 700,
                        color: theme.palette.primary.main,
                        fontSize: '1.2rem'
                    }}
                >
                    InvestWise
                </MuiTypography>
                
                {/* Hamburger Menu Button - Always Visible */}
                <IconButton 
                    onClick={onClose} 
                    size="small"
                    sx={{ 
                        backgroundColor: theme.palette.action.hover,
                        '&:hover': {
                            backgroundColor: theme.palette.action.selected,
                            transform: 'scale(1.05)'
                        },
                        transition: 'all 0.2s ease-in-out',
                        borderRadius: 2,
                        p: 1
                    }}
                    aria-label="Close sidebar"
                >
                    <MenuIcon sx={{ fontSize: '1.2rem' }} />
                </IconButton>
            </Box>

            <Box sx={{ overflow: 'auto', flexGrow: 1 }}>
                <List sx={{ px: 1, py: 2 }}>
                    {menuItems.map((item) => (
                        <ListItem 
                            key={item.text}
                            component={RouterLink} 
                            to={item.path}
                            sx={{
                                borderRadius: 2,
                                mb: 0.5,
                                mx: 1,
                                backgroundColor: isActiveRoute(item.path) 
                                    ? theme.palette.primary.main 
                                    : 'transparent',
                                color: isActiveRoute(item.path) 
                                    ? 'white' 
                                    : theme.palette.text.primary,
                                '&:hover': {
                                    backgroundColor: isActiveRoute(item.path)
                                        ? theme.palette.primary.dark
                                        : theme.palette.action.hover,
                                    transform: 'translateX(4px)',
                                    transition: 'all 0.2s ease-in-out'
                                },
                                transition: 'all 0.2s ease-in-out'
                            }}
                        >
                            <ListItemIcon sx={{ 
                                color: isActiveRoute(item.path) ? 'white' : theme.palette.text.secondary,
                                minWidth: 40
                            }}>
                                {item.icon}
                            </ListItemIcon>
                            <ListItemText 
                                primary={item.text}
                                sx={{
                                    '& .MuiListItemText-primary': {
                                        fontWeight: isActiveRoute(item.path) ? 600 : 500,
                                        fontSize: '0.95rem'
                                    }
                                }}
                            />
                        </ListItem>
                    ))}
                </List>
            </Box>

            <Box sx={{ 
                borderTop: `1px solid ${theme.palette.divider}`,
                p: 2
            }}>
                <List sx={{ py: 0 }}>
                    <ListItem 
                        component={RouterLink} 
                        to="/profile"
                        sx={{
                            borderRadius: 2,
                            mb: 1,
                            '&:hover': {
                                backgroundColor: theme.palette.action.hover,
                                transform: 'translateX(4px)',
                                transition: 'all 0.2s ease-in-out'
                            },
                            transition: 'all 0.2s ease-in-out'
                        }}
                    >
                        <ListItemIcon sx={{ minWidth: 40 }}>
                            <AccountCircleIcon />
                        </ListItemIcon>
                        <ListItemText 
                            primary="Profile"
                            sx={{
                                '& .MuiListItemText-primary': {
                                    fontWeight: 500,
                                    fontSize: '0.95rem'
                                }
                            }}
                        />
                    </ListItem>
                    
                    <ListItem sx={{ 
                        borderRadius: 2,
                        mb: 1,
                        '&:hover': {
                            backgroundColor: theme.palette.action.hover,
                            transition: 'background-color 0.2s ease-in-out'
                        }
                    }}>
                        <ListItemIcon sx={{ minWidth: 40 }}>
                            <MuiTypography sx={{ fontSize: '1.2rem' }}>🌙</MuiTypography>
                        </ListItemIcon>
                        <ListItemText 
                            primary="Dark Mode"
                            sx={{
                                '& .MuiListItemText-primary': {
                                    fontWeight: 500,
                                    fontSize: '0.95rem'
                                }
                            }}
                        />
                        <Switch 
                            checked={darkMode} 
                            onChange={onToggleTheme}
                            size="small"
                        />
                    </ListItem>
                    
                    <ListItem 
                        onClick={handleLogout}
                        sx={{
                            borderRadius: 2,
                            cursor: 'pointer',
                            '&:hover': {
                                backgroundColor: theme.palette.error.light + '20',
                                transform: 'translateX(4px)',
                                transition: 'all 0.2s ease-in-out'
                            },
                            transition: 'all 0.2s ease-in-out'
                        }}
                    >
                        <ListItemIcon sx={{ minWidth: 40 }}>
                            <LogoutIcon sx={{ color: theme.palette.error.main }} />
                        </ListItemIcon>
                        <ListItemText 
                            primary="Logout"
                            sx={{
                                '& .MuiListItemText-primary': {
                                    fontWeight: 500,
                                    fontSize: '0.95rem',
                                    color: theme.palette.error.main
                                }
                            }}
                        />
                    </ListItem>
                </List>
            </Box>
        </Drawer>
    );
};


const isAuthenticated = () => localStorage.getItem('token');

const PrivateRoute = ({ children, darkMode, onToggleTheme }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isMobile = useMediaQuery('(max-width:900px)');
  
  useEffect(() => { 
    setSidebarOpen(!isMobile); 
  }, [isMobile]);

  if (!isAuthenticated()) return <Navigate to="/login" />;

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar 
        open={sidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
        darkMode={darkMode} 
        onToggleTheme={onToggleTheme} 
        isMobile={isMobile} 
      />
      <Box 
        component="main" 
        sx={{ 
          flexGrow: 1,
          width: { 
            xs: '100%',
            md: sidebarOpen ? `calc(100% - ${drawerWidth}px)` : '100%'
          },
          transition: 'width 0.3s ease-in-out, margin-left 0.3s ease-in-out',
          backgroundColor: 'background.default',
          minHeight: '100vh',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <Navbar 
          onToggleSidebar={() => setSidebarOpen(prev => !prev)} 
          sidebarOpen={sidebarOpen}
        />
        
        <Box sx={{ 
          p: { xs: 1, sm: 2, md: 3 }, 
          minHeight: 'calc(100vh - 64px)',
          width: '100%',
          overflow: 'auto',
          pb: { xs: 8, md: 3 }
        }}>
          {children}
        </Box>
        <MobileBottomNav />
      </Box>
    </Box>
  );
};


function App() {
  const [darkMode, setDarkMode] = useState(() => {
    const stored = localStorage.getItem('user_theme');
    return stored ? stored === 'Dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  
  const theme = getTheme(darkMode ? 'dark' : 'light');
  
  const handleToggleTheme = () => {
    setDarkMode(prev => {
      const newMode = !prev;
      localStorage.setItem('user_theme', newMode ? 'Dark' : 'Light');
      return newMode;
    });
  };
  
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const listener = (e) => setDarkMode(e.matches);
    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, []);

  return (
    <UserProvider>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/dashboard" element={<PrivateRoute darkMode={darkMode} onToggleTheme={handleToggleTheme}><DashboardPage /></PrivateRoute>} />
          <Route path="/analytics" element={<PrivateRoute darkMode={darkMode} onToggleTheme={handleToggleTheme}><AnalyticsDashboard /></PrivateRoute>} />
          <Route path="/screener" element={<PrivateRoute darkMode={darkMode} onToggleTheme={handleToggleTheme}><StockScreenerPage /></PrivateRoute>} />
          <Route path="/watchlist" element={<PrivateRoute darkMode={darkMode} onToggleTheme={handleToggleTheme}><Watchlist /></PrivateRoute>} />
          <Route path="/news" element={<PrivateRoute darkMode={darkMode} onToggleTheme={handleToggleTheme}><NewsFeed /></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute darkMode={darkMode} onToggleTheme={handleToggleTheme}><ProfilePage /></PrivateRoute>} />
          <Route path="/settings" element={<PrivateRoute darkMode={darkMode} onToggleTheme={handleToggleTheme}><SettingsPage /></PrivateRoute>} />
          <Route path="/stock/:ticker" element={<PrivateRoute darkMode={darkMode} onToggleTheme={handleToggleTheme}><StockDetailPage /></PrivateRoute>} />
          <Route path="/" element={isAuthenticated() ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} />
        </Routes>
      </ThemeProvider>
    </UserProvider>
  );
}

export default App;