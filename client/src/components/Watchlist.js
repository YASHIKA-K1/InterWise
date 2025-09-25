import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  IconButton,
  TextField,
  Button,
  Chip,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Fab,
  Tooltip,
  useTheme,
  Container,
  Skeleton,
  Fade,
  Zoom
} from '@mui/material';
import {
  Add,
  Delete,
  TrendingUp,
  TrendingDown,
  Visibility,
  Refresh,
  Error
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { API_BASE_URL } from '../config';

const Watchlist = () => {
  const theme = useTheme();
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newSymbol, setNewSymbol] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [addingStock, setAddingStock] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchWatchlist();
  }, []);

  const fetchWatchlist = async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Not authenticated');
      const res = await axios.get(`${API_BASE_URL}/api/watchlist`, { headers: { 'x-auth-token': token } });
      const savedSettings = JSON.parse(localStorage.getItem('app_settings') || '{}');
      const sortKey = savedSettings.defaultWatchlistSort || 'symbol';
      const data = (res.data || []).slice();
      data.sort((a, b) => {
        if (sortKey === 'symbol') return a.symbol.localeCompare(b.symbol);
        if (sortKey === 'change') return (b.change || 0) - (a.change || 0);
        if (sortKey === 'changePercent') return (b.changePercent || 0) - (a.changePercent || 0);
        return 0;
      });
      setWatchlist(data);
    } catch (err) {
      setError('Failed to fetch watchlist');
      console.error('Watchlist Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddStock = async () => {
    if (!newSymbol.trim()) return;

    try {
      setAddingStock(true);
      const token = localStorage.getItem('token');
      await axios.post(`${API_BASE_URL}/api/watchlist/add`, {
        symbol: newSymbol.trim().toUpperCase(),
        notes: newNotes.trim()
      }, { headers: { 'x-auth-token': token } });
      await fetchWatchlist();
      setNewSymbol('');
      setNewNotes('');
      setAddDialogOpen(false);
    } catch (err) {
      setError('Failed to add stock to watchlist');
    } finally {
      setAddingStock(false);
    }
  };

  const handleRemoveStock = async (symbol) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_BASE_URL}/api/watchlist/remove/${symbol}`, { headers: { 'x-auth-token': token } });
      await fetchWatchlist();
    } catch (err) {
      setError('Failed to remove stock from watchlist');
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchWatchlist();
    setRefreshing(false);
  };


  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ py: 3 }}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh" width="100%">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Fade in timeout={800}>
        <Box>
          {/* Header Section */}
          <Box 
            display="flex" 
            justifyContent="space-between" 
            alignItems="center" 
            mb={4}
            sx={{
              flexDirection: { xs: 'column', sm: 'row' },
              gap: { xs: 2, sm: 0 }
            }}
          >
            <Box>
              <Typography 
                variant="h3" 
                sx={{ 
                  fontWeight: 700, 
                  color: 'text.primary',
                  fontSize: { xs: '2rem', md: '2.5rem' }
                }}
              >
                My Watchlist
              </Typography>
              <Typography 
                variant="body1" 
                color="text.secondary"
                sx={{ mt: 1 }}
              >
                Track stocks of interest and monitor their performance
              </Typography>
            </Box>
            
            <Box display="flex" alignItems="center" gap={2}>
              <Tooltip title="Refresh Watchlist">
                <IconButton 
                  onClick={handleRefresh} 
                  disabled={refreshing}
                  sx={{ 
                    color: 'primary.main',
                    '&:hover': {
                      transform: 'rotate(180deg)',
                      transition: 'transform 0.3s ease'
                    }
                  }}
                >
                  <Refresh className={refreshing ? 'rotating' : ''} />
                </IconButton>
              </Tooltip>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setAddDialogOpen(true)}
                sx={{
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    transition: 'transform 0.3s ease'
                  }
                }}
              >
                Add Stock
              </Button>
            </Box>
          </Box>

          {/* Error Alert */}
          {error && (
            <Zoom in>
              <Alert 
                severity="error" 
                sx={{ mb: 3 }} 
                onClose={() => setError('')}
                action={
                  <Button color="inherit" size="small" onClick={handleRefresh}>
                    Retry
                  </Button>
                }
              >
                {error}
              </Alert>
            </Zoom>
          )}

          {/* Content Section */}
          <Box sx={{ minHeight: '60vh', display: 'flex', justifyContent: 'center' }}>
            {watchlist.length === 0 ? (
              <Fade in timeout={600}>
                <Card sx={{ 
                  border: `1px solid ${theme.palette.divider}`,
                  maxWidth: 500,
                  mx: 'auto',
                  textAlign: 'center'
                }}>
                  <CardContent sx={{ py: 6 }}>
                    <Visibility sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                      Your watchlist is empty
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                      Add stocks to your watchlist to track their performance
                    </Typography>
                    <Button
                      variant="contained"
                      startIcon={<Add />}
                      onClick={() => setAddDialogOpen(true)}
                    >
                      Add Your First Stock
                    </Button>
                  </CardContent>
                </Card>
              </Fade>
            ) : (
              <Grid container spacing={2}>
                <AnimatePresence>
                  {watchlist.map((stock, index) => (
                    <Grid item xs={12} sm={6} md={4} key={stock.symbol}>
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ 
                          duration: 0.4, 
                          delay: index * 0.1,
                          ease: "easeOut"
                        }}
                      >
                        <Card 
                          sx={{ 
                            height: '100%', 
                            position: 'relative',
                            border: `1px solid ${theme.palette.divider}`,
                            '&:hover': {
                              boxShadow: theme.shadows[8],
                              transform: 'translateY(-4px)',
                              transition: 'all 0.3s ease',
                              borderColor: 'primary.main'
                            }
                          }}
                        >
                          <CardContent>
                            <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                              <Box>
                                <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary' }}>
                                  {stock.symbol}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  {stock.company_name}
                                </Typography>
                              </Box>
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleRemoveStock(stock.symbol)}
                                sx={{
                                  '&:hover': {
                                    transform: 'scale(1.1)',
                                    transition: 'transform 0.2s ease'
                                  }
                                }}
                              >
                                <Delete />
                              </IconButton>
                            </Box>

                            <Box mb={2}>
                              <Typography variant="h5" sx={{ fontWeight: 700, mb: 1, color: 'text.primary' }}>
                                ₹{stock.currentPrice?.toLocaleString() || 'N/A'}
                              </Typography>
                              
                              {stock.change !== undefined && (
                                <Box display="flex" alignItems="center">
                                  {stock.change >= 0 ? (
                                    <TrendingUp sx={{ color: 'success.main', mr: 0.5 }} />
                                  ) : (
                                    <TrendingDown sx={{ color: 'error.main', mr: 0.5 }} />
                                  )}
                                  <Typography
                                    variant="body2"
                                    sx={{
                                      color: stock.change >= 0 ? 'success.main' : 'error.main',
                                      fontWeight: 600
                                    }}
                                  >
                                    {stock.change >= 0 ? '+' : ''}₹{stock.change?.toFixed(2) || '0.00'} 
                                    ({stock.changePercent >= 0 ? '+' : ''}{stock.changePercent?.toFixed(2) || '0.00'}%)
                                  </Typography>
                                </Box>
                              )}
                            </Box>

                            {stock.notes && (
                              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                "{stock.notes}"
                              </Typography>
                            )}

                            <Box display="flex" gap={1}>
                              <Chip
                                label={stock.changePercent >= 0 ? 'Gaining' : 'Declining'}
                                color={stock.changePercent >= 0 ? 'success' : 'error'}
                                size="small"
                              />
                              <Chip
                                label="Watchlist"
                                variant="outlined"
                                size="small"
                                sx={{ borderColor: 'primary.main', color: 'primary.main' }}
                              />
                            </Box>
                          </CardContent>
                        </Card>
                      </motion.div>
                    </Grid>
                  ))}
                </AnimatePresence>
              </Grid>
            )}
          </Box>

          {/* Add Stock Dialog */}
          <Dialog 
            open={addDialogOpen} 
            onClose={() => setAddDialogOpen(false)} 
            maxWidth="sm" 
            fullWidth
            PaperProps={{
              sx: {
                border: `1px solid ${theme.palette.divider}`
              }
            }}
          >
            <DialogTitle sx={{ color: 'text.primary' }}>Add Stock to Watchlist</DialogTitle>
            <DialogContent>
              <TextField
                autoFocus
                margin="dense"
                label="Stock Symbol"
                fullWidth
                variant="outlined"
                value={newSymbol}
                onChange={(e) => setNewSymbol(e.target.value.toUpperCase())}
                placeholder="e.g., TCS, INFY, RELIANCE"
                sx={{ mb: 2 }}
              />
              <TextField
                margin="dense"
                label="Notes (Optional)"
                fullWidth
                variant="outlined"
                multiline
                rows={3}
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="Why are you watching this stock?"
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setAddDialogOpen(false)}>Cancel</Button>
              <Button
                onClick={handleAddStock}
                variant="contained"
                disabled={!newSymbol.trim() || addingStock}
              >
                {addingStock ? <CircularProgress size={20} /> : 'Add Stock'}
              </Button>
            </DialogActions>
          </Dialog>

          {/* Floating Action Button for Quick Add */}
          <Fab
            color="primary"
            aria-label="add"
            sx={{ 
              position: 'fixed', 
              bottom: 16, 
              right: 16,
              '&:hover': {
                transform: 'scale(1.1)',
                transition: 'transform 0.2s ease'
              }
            }}
            onClick={() => setAddDialogOpen(true)}
          >
            <Add />
          </Fab>
        </Box>
      </Fade>

      {/* CSS for rotating animation */}
      <style jsx>{`
        .rotating {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </Container>
  );
};

export default Watchlist;




