import React, { createContext, useContext, useReducer, useEffect } from 'react';

const UserContext = createContext();

const initialState = {
  user: null,
  settings: {
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
    marketAlerts: true,
    portfolioUpdates: true,
    newsAlerts: false,
    profileVisibility: 'public',
    showPortfolioValue: true,
    allowDataSharing: false,
    theme: 'light',
    language: 'en',
    currency: 'INR',
    dateFormat: 'DD/MM/YYYY',
    defaultOrderType: 'market',
    autoRefresh: true,
    refreshInterval: 30,
    twoFactorAuth: false,
    sessionTimeout: 60,
    loginNotifications: true
  },
  loading: false,
  error: null
};

const userReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    
    case 'SET_USER':
      return { ...state, user: action.payload, loading: false, error: null };
    
    case 'UPDATE_USER':
      return { 
        ...state, 
        user: { ...state.user, ...action.payload },
        loading: false,
        error: null 
      };
    
    case 'SET_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.payload } };
    
    case 'UPDATE_SETTINGS':
      return { 
        ...state, 
        settings: { ...state.settings, ...action.payload },
        loading: false,
        error: null 
      };
    
    case 'RESET_SETTINGS':
      return { 
        ...state, 
        settings: initialState.settings,
        loading: false,
        error: null 
      };
    
    case 'LOGOUT':
      return { ...initialState };
    
    default:
      return state;
  }
};

export const UserProvider = ({ children }) => {
  const [state, dispatch] = useReducer(userReducer, initialState);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      loadUserData();
      loadSettings();
    }
  }, []);

  const loadUserData = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      const mockUser = {
        id: 1,
        name: 'John Doe',
        email: 'demo@interwise.com',
        phone: '+1 (555) 123-4567',
        location: 'New York, NY',
        company: 'InvestWise Corp',
        bio: 'Passionate investor with 5+ years of experience in stock market analysis and portfolio management.',
        joinDate: '2023-01-15',
        avatar: null,
        stats: {
          totalInvestments: 25,
          portfolioValue: 125000,
          totalReturn: 15.5,
          watchlistItems: 12
        }
      };
      
      dispatch({ type: 'SET_USER', payload: mockUser });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load user data' });
    }
  };

  const loadSettings = () => {
    try {
      const savedSettings = localStorage.getItem('userSettings');
      if (savedSettings) {
        const parsedSettings = JSON.parse(savedSettings);
        dispatch({ type: 'SET_SETTINGS', payload: parsedSettings });
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const updateUser = async (userData) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      dispatch({ type: 'UPDATE_USER', payload: userData });
      
      localStorage.setItem('userData', JSON.stringify({ ...state.user, ...userData }));
      
      return { success: true };
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to update profile' });
      return { success: false, error: error.message };
    }
  };

  const updateSettings = async (settingsData) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const newSettings = { ...state.settings, ...settingsData };
      dispatch({ type: 'UPDATE_SETTINGS', payload: settingsData });
      
      localStorage.setItem('userSettings', JSON.stringify(newSettings));
      
      return { success: true };
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to save settings' });
      return { success: false, error: error.message };
    }
  };

  const resetSettings = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      dispatch({ type: 'RESET_SETTINGS' });
      
      localStorage.setItem('userSettings', JSON.stringify(initialState.settings));
      
      return { success: true };
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to reset settings' });
      return { success: false, error: error.message };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userData');
    localStorage.removeItem('userSettings');
    dispatch({ type: 'LOGOUT' });
  };

  const value = {
    ...state,
    updateUser,
    updateSettings,
    resetSettings,
    logout,
    loadUserData,
    loadSettings
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
