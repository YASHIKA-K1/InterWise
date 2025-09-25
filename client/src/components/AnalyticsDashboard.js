import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  CircularProgress,
  Chip,
  LinearProgress,
  Divider,
  Alert,
  useTheme,
  Container,
  Skeleton,
  Fade,
  Zoom,
  Button,
  Tooltip,
  IconButton
} from '@mui/material';
import { motion } from 'framer-motion';
import { TrendingUp, ShowChart, Assessment, Speed, Psychology, Refresh, Error } from '@mui/icons-material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { API_BASE_URL } from '../config';

const AnalyticsDashboard = () => {
  const theme = useTheme();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('token');
      if (!token) {
        setError('No token found. Please log in.');
        setLoading(false);
        return;
      }

      const headers = { 'x-auth-token': token };
      const [performanceRes, riskRes, returnsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/analytics/portfolio/performance`, { headers }),
        fetch(`${API_BASE_URL}/api/analytics/portfolio/risk-metrics`, { headers }),
        fetch(`${API_BASE_URL}/api/analytics/portfolio/returns`, { headers })
      ]);

      if (!performanceRes.ok || !riskRes.ok || !returnsRes.ok) {
        throw new Error('API error');
      }

      const [performance, riskMetrics, returns] = await Promise.all([
        performanceRes.json(),
        riskRes.json(),
        returnsRes.json()
      ]);

      setAnalytics({ performance, riskMetrics, returns });
    } catch (err) {
      setError('Failed to fetch analytics data');
      console.error('Analytics Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchAnalytics();
    setRefreshing(false);
  };

  const performanceData = [
    { month: 'Jan', value: 100000 },
    { month: 'Feb', value: 105000 },
    { month: 'Mar', value: 112000 },
    { month: 'Apr', value: 108000 },
    { month: 'May', value: 115000 },
    { month: 'Jun', value: 125000 }
  ];

  const sectorData = [
    { name: 'Technology', value: 40, color: '#8884d8' },
    { name: 'Healthcare', value: 25, color: '#82ca9d' },
    { name: 'Finance', value: 20, color: '#ffc658' },
    { name: 'Energy', value: 15, color: '#ff7300' }
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  const chartConfig = {
    textColor: theme.palette.mode === 'dark' ? '#f1faee' : '#22223b',
    gridColor: theme.palette.mode === 'dark' ? '#444' : '#e0e0e0',
    tooltipBg: theme.palette.mode === 'dark' ? '#23272f' : '#fff',
    tooltipBorder: theme.palette.divider
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh" width="100%">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="xl" sx={{ py: 3 }}>
        <Zoom in>
          <Alert 
            severity="error" 
            sx={{ mb: 3 }}
            action={
              <Button color="inherit" size="small" onClick={handleRefresh}>
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        </Zoom>
      </Container>
    );
  }

  if (!analytics) {
    return (
      <Container maxWidth="xl" sx={{ py: 3 }}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh" width="100%">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  const performance = analytics?.performance || { totalValue: 0, totalPnL: 0, totalPnLPercent: 0 };
  const riskMetrics = analytics?.riskMetrics || { volatility: 0, sharpeRatio: 0, beta: 0, diversificationScore: 0, maxDrawdown: 0 };

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Fade in timeout={800}>
        <Box>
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
                Portfolio Analytics
              </Typography>
              <Typography 
                variant="body1" 
                color="text.secondary"
                sx={{ mt: 1 }}
              >
                Comprehensive insights into your investment performance
              </Typography>
            </Box>
            
            <Tooltip title="Refresh Analytics">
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
          </Box>

          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} md={3}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
              >
                <Card sx={{ 
                  height: '100%', 
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  border: `1px solid ${theme.palette.divider}`,
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    transition: 'transform 0.3s ease'
                  }
                }}>
                  <CardContent sx={{ color: 'white' }}>
                    <Box display="flex" alignItems="center" mb={2}>
                      <TrendingUp sx={{ mr: 1 }} />
                      <Typography variant="h6">Total Value</Typography>
                    </Box>
                    <Typography variant="h4" sx={{ fontWeight: 700 }}>
                      ₹{performance.totalValue.toLocaleString()}
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.8 }}>
                      Total Portfolio Value
                    </Typography>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>

            <Grid item xs={12} md={3}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
              >
                <Card sx={{ 
                  height: '100%', 
                  background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                  border: `1px solid ${theme.palette.divider}`,
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    transition: 'transform 0.3s ease'
                  }
                }}>
                  <CardContent sx={{ color: 'white' }}>
                    <Box display="flex" alignItems="center" mb={2}>
                      <ShowChart sx={{ mr: 1 }} />
                      <Typography variant="h6">Total P&L</Typography>
                    </Box>
                    <Typography variant="h4" sx={{ fontWeight: 700 }}>
                      ₹{performance.totalPnL.toLocaleString()}
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.8 }}>
                      {performance.totalPnLPercent > 0 ? '+' : ''}{performance.totalPnLPercent.toFixed(2)}%
                    </Typography>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>

            <Grid item xs={12} md={3}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3 }}
              >
                <Card sx={{ 
                  height: '100%', 
                  background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                  border: `1px solid ${theme.palette.divider}`,
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    transition: 'transform 0.3s ease'
                  }
                }}>
                  <CardContent sx={{ color: 'white' }}>
                    <Box display="flex" alignItems="center" mb={2}>
                      <Assessment sx={{ mr: 1 }} />
                      <Typography variant="h6">Risk Score</Typography>
                    </Box>
                    <Typography variant="h4" sx={{ fontWeight: 700 }}>
                      {riskMetrics.volatility.toFixed(1)}
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.8 }}>
                      Portfolio Volatility
                    </Typography>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>

            <Grid item xs={12} md={3}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.4 }}
              >
                <Card sx={{ 
                  height: '100%', 
                  background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                  border: `1px solid ${theme.palette.divider}`,
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    transition: 'transform 0.3s ease'
                  }
                }}>
                  <CardContent sx={{ color: 'white' }}>
                    <Box display="flex" alignItems="center" mb={2}>
                      <Speed sx={{ mr: 1 }} />
                      <Typography variant="h6">Sharpe Ratio</Typography>
                    </Box>
                    <Typography variant="h4" sx={{ fontWeight: 700 }}>
                      {riskMetrics.sharpeRatio.toFixed(2)}
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.8 }}>
                      Risk-Adjusted Returns
                    </Typography>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          </Grid>

          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} md={8}>
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.5 }}
              >
                <Card sx={{ border: `1px solid ${theme.palette.divider}` }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: 'text.primary' }}>
                      Portfolio Performance Trend
                    </Typography>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={performanceData}>
                        <CartesianGrid strokeDasharray="3 3" stroke={chartConfig.gridColor} />
                        <XAxis 
                          dataKey="month" 
                          tick={{ fill: chartConfig.textColor }}
                          axisLine={{ stroke: chartConfig.gridColor }}
                        />
                        <YAxis 
                          tick={{ fill: chartConfig.textColor }}
                          axisLine={{ stroke: chartConfig.gridColor }}
                        />
                        <RechartsTooltip 
                          contentStyle={{
                            backgroundColor: chartConfig.tooltipBg,
                            border: `1px solid ${chartConfig.tooltipBorder}`,
                            borderRadius: 8,
                            color: chartConfig.textColor
                          }}
                          formatter={(value) => [`₹${value.toLocaleString()}`, 'Portfolio Value']} 
                        />
                        <Line 
                          type="monotone" 
                          dataKey="value" 
                          stroke="#8884d8" 
                          strokeWidth={3}
                          dot={{ fill: '#8884d8', strokeWidth: 2, r: 4 }}
                          activeDot={{ r: 6, stroke: '#8884d8', strokeWidth: 2 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>

            <Grid item xs={12} md={4}>
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.6 }}
              >
                <Card sx={{ border: `1px solid ${theme.palette.divider}` }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: 'text.primary' }}>
                      Sector Allocation
                    </Typography>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={sectorData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {sectorData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <RechartsTooltip 
                          contentStyle={{
                            backgroundColor: chartConfig.tooltipBg,
                            border: `1px solid ${chartConfig.tooltipBorder}`,
                            borderRadius: 8,
                            color: chartConfig.textColor
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          </Grid>

          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} md={6}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.7 }}
              >
                <Card sx={{ border: `1px solid ${theme.palette.divider}` }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: 'text.primary' }}>
                      Risk Metrics
                    </Typography>
                    <Box sx={{ mt: 2 }}>
                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                        <Typography variant="body2" color="text.primary">Diversification Score</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                          {(riskMetrics.diversificationScore * 100).toFixed(1)}%
                        </Typography>
                      </Box>
                      <LinearProgress 
                        variant="determinate" 
                        value={riskMetrics.diversificationScore * 100} 
                        sx={{ mb: 2 }}
                      />

                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                        <Typography variant="body2" color="text.primary">Beta</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                          {riskMetrics.beta.toFixed(2)}
                        </Typography>
                      </Box>
                      <LinearProgress 
                        variant="determinate" 
                        value={Math.min(riskMetrics.beta * 50, 100)} 
                        sx={{ mb: 2 }}
                      />

                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                        <Typography variant="body2" color="text.primary">Max Drawdown</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                          {riskMetrics.maxDrawdown.toFixed(2)}%
                        </Typography>
                      </Box>
                      <LinearProgress 
                        variant="determinate" 
                        value={Math.abs(riskMetrics.maxDrawdown)} 
                        color="error"
                      />
                    </Box>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>

            <Grid item xs={12} md={6}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.8 }}
              >
                <Card sx={{ border: `1px solid ${theme.palette.divider}` }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: 'text.primary' }}>
                      Top Performers
                    </Typography>
                    {performance.bestPerformer && (
                      <Box sx={{ mb: 2 }}>
                        <Box display="flex" justifyContent="space-between" alignItems="center">
                          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary' }}>
                            {performance.bestPerformer.symbol}
                          </Typography>
                          <Chip 
                            label={`+${performance.bestPerformer.pnlPercent.toFixed(2)}%`}
                            color="success"
                            size="small"
                          />
                        </Box>
                        <Typography variant="body2" color="text.secondary">
                          {performance.bestPerformer.name}
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                          ₹{performance.bestPerformer.pnl.toLocaleString()} profit
                        </Typography>
                      </Box>
                    )}

                    <Divider sx={{ my: 2 }} />

                    {performance.worstPerformer && (
                      <Box>
                        <Box display="flex" justifyContent="space-between" alignItems="center">
                          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary' }}>
                            {performance.worstPerformer.symbol}
                          </Typography>
                          <Chip 
                            label={`${performance.worstPerformer.pnlPercent.toFixed(2)}%`}
                            color="error"
                            size="small"
                          />
                        </Box>
                        <Typography variant="body2" color="text.secondary">
                          {performance.worstPerformer.name}
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                          ₹{Math.abs(performance.worstPerformer.pnl).toLocaleString()} loss
                        </Typography>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          </Grid>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.9 }}
          >
            <Card sx={{ border: `1px solid ${theme.palette.divider}` }}>
              <CardContent>
                <Box display="flex" alignItems="center" mb={2}>
                  <Psychology sx={{ mr: 1, color: 'primary.main' }} />
                  <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
                    AI-Powered Insights
                  </Typography>
                </Box>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 1, border: `1px solid ${theme.palette.divider}` }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1, color: 'text.primary' }}>
                        Portfolio Health
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Your portfolio shows good diversification with a risk score of {riskMetrics.volatility.toFixed(1)}.
                        Consider rebalancing if any single position exceeds 20% of total value.
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 1, border: `1px solid ${theme.palette.divider}` }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1, color: 'text.primary' }}>
                        Market Outlook
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Based on current market conditions, consider increasing exposure to defensive sectors
                        and maintaining adequate cash reserves for opportunities.
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 1, border: `1px solid ${theme.palette.divider}` }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1, color: 'text.primary' }}>
                        Action Items
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Review positions with significant gains for profit-taking opportunities.
                        Monitor {performance.worstPerformer?.symbol} for potential recovery or exit.
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </motion.div>
        </Box>
      </Fade>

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

export default AnalyticsDashboard;




