import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import AddTransactionForm from './components/AddTransactionForm';
import AllocationChart from './components/AllocationChart';
import Recommendations from './components/Recommendations';
import { useUser } from '../src/contexts/UserContext';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Grid,
  Container,
  Card,
  CardContent,
  Box,
  Chip,
  IconButton,
  Tooltip,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  TrendingUp,
  ShowChart,
  AccountBalance,
  Visibility,
  Refresh
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { API_BASE_URL } from './config';

const DashboardPage = () => {
  const { user, settings } = useUser();
  const [portfolio, setPortfolio] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboardData = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setError('No token found. Please log in.');
      return;
    }
    try {
      setPortfolio(null);
      const [portfolioRes, recsRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/portfolio`, { headers: { 'x-auth-token': token } }),
        axios.get(`${API_BASE_URL}/api/recommendations`, { headers: { 'x-auth-token': token } })
      ]);
      setPortfolio(portfolioRes.data);
      setRecommendations(recsRes.data.recommendations);
    } catch (err) {
      setError('Failed to fetch dashboard data.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
  };

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  if (!portfolio) {
    return <Alert severity="info">Loading portfolio...</Alert>;
  }

  // Calculate portfolio metrics
  const totalValue = portfolio.reduce((sum, holding) => sum + holding.current_value, 0);
  const totalCost = portfolio.reduce((sum, holding) => sum + (holding.avg_buy_price * holding.quantity), 0);
  const totalPnL = totalValue - totalCost;
  const totalPnLPercent = totalCost > 0 ? (totalPnL / totalCost) * 100 : 0;

  const bestPerformer = portfolio.reduce((best, current) => {
    const currentPnLPercent = ((current.current_value - (current.avg_buy_price * current.quantity)) / (current.avg_buy_price * current.quantity)) * 100;
    const bestPnLPercent = ((best.current_value - (best.avg_buy_price * best.quantity)) / (best.avg_buy_price * best.quantity)) * 100;
    return currentPnLPercent > bestPnLPercent ? current : best;
  });


  return (
    <Container maxWidth="xl" sx={{ mt: { xs: 2, md: 4 }, mb: { xs: 2, md: 4 } }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, letterSpacing: 1, fontSize: { xs: '1.5rem', md: '2rem' } }}>
            Portfolio Dashboard
          </Typography>
          {user && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Welcome back, {user.name}!
            </Typography>
          )}
        </Box>
        <Tooltip title="Refresh Data">
          <IconButton onClick={handleRefresh} disabled={refreshing}>
            <Refresh />
          </IconButton>
        </Tooltip>
      </Box>

      <Grid container spacing={{ xs: 2, md: 3 }} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card sx={{ 
              height: '100%', 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white'
            }}>
              <CardContent>
                <Box display="flex" alignItems="center" mb={2}>
                  <AccountBalance sx={{ mr: 1 }} />
                  <Typography variant="h6">Total Value</Typography>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                  ₹{totalValue.toLocaleString()}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  Portfolio Value
                </Typography>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <Card sx={{ 
              height: '100%', 
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
              color: 'white'
            }}>
              <CardContent>
                <Box display="flex" alignItems="center" mb={2}>
                  <ShowChart sx={{ mr: 1 }} />
                  <Typography variant="h6">Total P&L</Typography>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                  ₹{totalPnL.toLocaleString()}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  {totalPnLPercent > 0 ? '+' : ''}{totalPnLPercent.toFixed(2)}%
                </Typography>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card sx={{ 
              height: '100%', 
              background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
              color: 'white'
            }}>
              <CardContent>
                <Box display="flex" alignItems="center" mb={2}>
                  <TrendingUp sx={{ mr: 1 }} />
                  <Typography variant="h6">Best Performer</Typography>
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                  {bestPerformer.ticker_symbol}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  {((bestPerformer.current_value - (bestPerformer.avg_buy_price * bestPerformer.quantity)) / (bestPerformer.avg_buy_price * bestPerformer.quantity) * 100).toFixed(2)}%
                </Typography>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Card sx={{ 
              height: '100%', 
              background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
              color: 'white'
            }}>
              <CardContent>
                <Box display="flex" alignItems="center" mb={2}>
                  <Visibility sx={{ mr: 1 }} />
                  <Typography variant="h6">Holdings</Typography>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                  {portfolio.length}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  Active Positions
                </Typography>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
      </Grid>

      <Grid container spacing={{ xs: 2, md: 3 }} alignItems="stretch">
        <Grid item xs={12} md={8}>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <Paper elevation={0} sx={{ p: { xs: 1, md: 3 }, borderRadius: 2, boxShadow: 3, height: '100%' }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 700, mb: 3, fontSize: { xs: '1.1rem', md: '1.25rem' } }}>
                Portfolio Holdings
              </Typography>
              <TableContainer sx={{ overflowX: 'auto' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 'bold', fontSize: { xs: 12, md: 16 } }}>Company</TableCell>
                      <TableCell sx={{ fontWeight: 'bold', fontSize: { xs: 12, md: 16 } }}>Ticker</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: { xs: 12, md: 16 } }}>Quantity</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: { xs: 12, md: 16 } }}>Avg. Buy Price</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: { xs: 12, md: 16 } }}>Current Value</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: { xs: 12, md: 16 } }}>P&L</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: { xs: 12, md: 16 } }}>P&L %</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {portfolio.map((holding) => {
                      const pnl = holding.current_value - (holding.avg_buy_price * holding.quantity);
                      const pnlPercent = (holding.avg_buy_price * holding.quantity) > 0 ? 
                        (pnl / (holding.avg_buy_price * holding.quantity)) * 100 : 0;
                      
                      return (
                        <TableRow key={holding.ticker_symbol} hover sx={{ transition: 'background 0.2s', cursor: 'pointer' }}>
                          <TableCell>
                            <Box>
                              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                                {holding.company_name}
                              </Typography>
                              <Chip 
                                label={pnlPercent > 0 ? 'Gaining' : 'Declining'} 
                                size="small" 
                                color={pnlPercent > 0 ? 'success' : 'error'}
                                sx={{ mt: 0.5 }}
                              />
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body1" sx={{ fontWeight: 600 }}>
                              {holding.ticker_symbol}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">{holding.quantity.toLocaleString()}</TableCell>
                          <TableCell align="right">₹{holding.avg_buy_price.toFixed(2)}</TableCell>
                          <TableCell align="right">₹{holding.current_value.toLocaleString()}</TableCell>
                          <TableCell align="right" sx={{ color: pnl >= 0 ? '#4caf50' : '#e53935', fontWeight: 700 }}>
                            {pnl >= 0 ? '+' : ''}₹{pnl.toFixed(2)}
                          </TableCell>
                          <TableCell align="right" sx={{ color: pnlPercent >= 0 ? '#4caf50' : '#e53935', fontWeight: 700 }}>
                            {pnlPercent >= 0 ? '+' : ''}{pnlPercent.toFixed(2)}%
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </motion.div>
        </Grid>
        <Grid item xs={12} md={4}>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <Paper elevation={0} sx={{ p: { xs: 1, md: 3 }, borderRadius: 2, height: '100%', boxShadow: 3, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {portfolio.length > 0 && <AllocationChart portfolio={portfolio} />}
            </Paper>
          </motion.div>
        </Grid>
      </Grid>

      <Grid container spacing={{ xs: 2, md: 3 }} sx={{ mt: 1 }}>
        <Grid item xs={12} md={8}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
          >
            <AddTransactionForm onTransactionAdded={fetchDashboardData} />
          </motion.div>
        </Grid>
        <Grid item xs={12} md={4}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.7 }}
          >
            <Recommendations recommendations={recommendations} />
          </motion.div>
        </Grid>
      </Grid>
    </Container>
  );
};

export default DashboardPage;