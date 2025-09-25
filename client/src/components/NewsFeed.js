import React, { useState, useEffect, useCallback } from 'react';
import apiService from '../services/apiService';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Alert,
  Tabs,
  Tab,
  IconButton,
  Tooltip,
  Divider,
  Avatar,
  useTheme,
  Container,
  Skeleton,
  Fade,
  Zoom,
  Button
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Remove,
  Refresh,
  OpenInNew,
  Schedule,
  Business,
  Memory,
  LocalHospital,
  AccountBalance,
  Error,
  Info,
  Speed
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';

const NewsFeed = () => {
  const theme = useTheme();
  const [news, setNews] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [apiUsage, setApiUsage] = useState(null);

  const tabs = [
    { label: 'Market News', value: 'market', icon: <Business /> },
    { label: 'Portfolio News', value: 'portfolio', icon: <TrendingUp /> },
    { label: 'Trending', value: 'trending', icon: <TrendingUp /> }
  ];

  const fetchNews = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [marketNews, portfolioNews, trendingNews] = await Promise.all([
        apiService.getNews('business', 12),
        apiService.getNews('technology', 12),
        apiService.getNews('business', 12)
      ]);
      setNews({
        market: marketNews,
        portfolio: portfolioNews,
        trending: trendingNews
      });
    } catch (err) {
      console.error('News Error:', err);
      setError('Failed to fetch news. Please check your internet connection.');
      setNews({
        market: getMockNews('market'),
        portfolio: getMockNews('portfolio'),
        trending: getMockNews('trending')
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNews();
    updateAPIUsage();
  }, [fetchNews]);

  

  const updateAPIUsage = () => {
    const usage = apiService.getAPIUsage();
    setApiUsage(usage);
  };

  // Mock data fallback
  const getMockNews = (type) => {
    const mockData = {
      market: [
        {
          id: 1,
          title: 'Tech Stocks Rally on Strong Earnings Reports',
          summary: 'Major technology companies report better-than-expected quarterly results, driving market optimism.',
          source: 'Financial Times',
          publishedAt: new Date().toISOString(),
          url: '#',
          sentiment: 'positive',
          category: 'Technology'
        },
        {
          id: 2,
          title: 'Federal Reserve Signals Potential Rate Cut',
          summary: 'Fed officials hint at possible interest rate reduction in upcoming meetings.',
          source: 'Reuters',
          publishedAt: new Date(Date.now() - 3600000).toISOString(),
          url: '#',
          sentiment: 'positive',
          category: 'Economy'
        }
      ],
      portfolio: [
        {
          id: 1,
          title: 'Investment Strategies for 2024',
          summary: 'Financial advisors share insights on portfolio diversification and risk management.',
          source: 'MarketWatch',
          publishedAt: new Date().toISOString(),
          url: '#',
          sentiment: 'neutral',
          category: 'Finance'
        }
      ],
      trending: [
        {
          id: 1,
          title: 'AI Stocks Surge on Breakthrough Announcements',
          summary: 'Artificial intelligence companies see significant gains following major technological developments.',
          source: 'CNBC',
          publishedAt: new Date().toISOString(),
          url: '#',
          sentiment: 'positive',
          category: 'Technology'
        }
      ]
    };
    return mockData[type] || [];
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchNews();
    updateAPIUsage();
    setRefreshing(false);
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const getSentimentIcon = (sentiment) => {
    switch (sentiment) {
      case 'positive':
        return <TrendingUp sx={{ color: theme.palette.success.main }} />;
      case 'negative':
        return <TrendingDown sx={{ color: theme.palette.error.main }} />;
      default:
        return <Remove sx={{ color: theme.palette.text.secondary }} />;
    }
  };

  const getSentimentColor = (sentiment) => {
    switch (sentiment) {
      case 'positive':
        return 'success';
      case 'negative':
        return 'error';
      default:
        return 'default';
    }
  };

  const getCategoryIcon = (category) => {
    switch (category?.toLowerCase()) {
      case 'technology':
        return <Memory />;
      case 'healthcare':
        return <LocalHospital />;
      case 'finance':
        return <AccountBalance />;
      default:
        return <Business />;
    }
  };

  const formatTime = (timestamp) => {
    try {
      return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
    } catch {
      return 'Recently';
    }
  };

  const handleArticleClick = (url) => {
    if (url && url !== '#') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  // Loading skeleton component
  const NewsSkeleton = () => (
    <Grid container spacing={3}>
      {[1, 2, 3, 4, 5, 6].map((item) => (
        <Grid item xs={12} md={6} lg={4} key={item}>
          <Card sx={{ border: `1px solid ${theme.palette.divider}` }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <Skeleton variant="circular" width={32} height={32} sx={{ mr: 1 }} />
                <Box flex={1}>
                  <Skeleton variant="text" width="60%" height={20} />
                  <Skeleton variant="text" width="40%" height={16} />
                </Box>
              </Box>
              <Skeleton variant="text" width="100%" height={24} sx={{ mb: 1 }} />
              <Skeleton variant="text" width="100%" height={16} sx={{ mb: 1 }} />
              <Skeleton variant="text" width="80%" height={16} sx={{ mb: 2 }} />
              <Box display="flex" gap={1}>
                <Skeleton variant="rectangular" width={80} height={24} />
                <Skeleton variant="rectangular" width={100} height={24} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );

  const currentNews = news[tabs[activeTab]?.value] || [];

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
                Financial News
              </Typography>
              <Typography 
                variant="body1" 
                color="text.secondary"
                sx={{ mt: 1 }}
              >
                Stay updated with real-time market insights and analysis
              </Typography>
            </Box>
            
            <Box display="flex" alignItems="center" gap={2}>
              {apiUsage && (
                <Tooltip title="API Usage Status">
                  <Box display="flex" alignItems="center" gap={1}>
                    <Speed sx={{ color: 'primary.main', fontSize: 20 }} />
                    <Typography variant="caption" color="text.secondary">
                      {apiUsage.alphaVantage?.remaining || 0} requests left
                    </Typography>
                  </Box>
                </Tooltip>
              )}
              <Tooltip title="Refresh News">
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
          </Box>

          {/* Error Alert */}
          {error && (
            <Zoom in>
              <Alert 
                severity="warning" 
                sx={{ mb: 3 }} 
                onClose={() => setError('')}
                icon={<Error />}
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

          {/* Tabs */}
          <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 4 }}>
            <Tabs 
              value={activeTab} 
              onChange={handleTabChange} 
              variant="scrollable" 
              scrollButtons="auto"
              sx={{
                '& .MuiTab-root': {
                  color: 'text.secondary',
                  minHeight: 64,
                  fontSize: '1rem',
                  fontWeight: 500,
                  '&.Mui-selected': {
                    color: 'primary.main'
                  }
                },
                '& .MuiTabs-indicator': {
                  height: 3,
                  borderRadius: '3px 3px 0 0'
                }
              }}
            >
              {tabs.map((tab, index) => (
                <Tab
                  key={tab.value}
                  label={
                    <Box display="flex" alignItems="center" gap={1}>
                      {tab.icon}
                      <Typography>{tab.label}</Typography>
                    </Box>
                  }
                />
              ))}
            </Tabs>
          </Box>

          {/* Content Section */}
          <Box sx={{ minHeight: '60vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            {loading ? (
              <Box sx={{ width: '100%' }}>
                <NewsSkeleton />
              </Box>
            ) : currentNews.length === 0 ? (
              <Fade in timeout={600}>
                <Card sx={{ 
                  border: `1px solid ${theme.palette.divider}`,
                  maxWidth: 500,
                  mx: 'auto',
                  textAlign: 'center'
                }}>
                  <CardContent sx={{ py: 6 }}>
                    <Info sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                      No news available
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                      Check back later for the latest financial news
                    </Typography>
                    <Button
                      variant="contained"
                      startIcon={<Refresh />}
                      onClick={handleRefresh}
                    >
                      Refresh
                    </Button>
                  </CardContent>
                </Card>
              </Fade>
            ) : (
              <Grid container spacing={3}>
                <AnimatePresence>
                  {currentNews.map((article, index) => (
                    <Grid item xs={12} md={6} lg={4} key={article.id}>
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
                            display: 'flex', 
                            flexDirection: 'column',
                            border: `1px solid ${theme.palette.divider}`,
                            cursor: 'pointer',
                            '&:hover': {
                              boxShadow: theme.shadows[8],
                              transform: 'translateY(-4px)',
                              transition: 'all 0.3s ease',
                              borderColor: 'primary.main'
                            }
                          }}
                          onClick={() => handleArticleClick(article.url)}
                        >
                          <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                            {/* Header */}
                            <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                              <Box display="flex" alignItems="center">
                                <Avatar sx={{ 
                                  width: 32, 
                                  height: 32, 
                                  mr: 1, 
                                  bgcolor: 'primary.main',
                                  '&:hover': {
                                    transform: 'scale(1.1)',
                                    transition: 'transform 0.2s ease'
                                  }
                                }}>
                                  {getCategoryIcon(article.category)}
                                </Avatar>
                                <Box>
                                  <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                                    {article.source}
                                  </Typography>
                                  <Box display="flex" alignItems="center">
                                    <Schedule sx={{ fontSize: 14, mr: 0.5, color: 'text.secondary' }} />
                                    <Typography variant="caption" color="text.secondary">
                                      {formatTime(article.publishedAt)}
                                    </Typography>
                                  </Box>
                                </Box>
                              </Box>
                              <Box display="flex" alignItems="center">
                                {getSentimentIcon(article.sentiment)}
                                <Chip
                                  label={article.sentiment}
                                  size="small"
                                  color={getSentimentColor(article.sentiment)}
                                  sx={{ ml: 1 }}
                                />
                              </Box>
                            </Box>

                            <Divider sx={{ mb: 2 }} />

                            {/* Content */}
                            <Typography 
                              variant="h6" 
                              sx={{ 
                                fontWeight: 600, 
                                mb: 2, 
                                lineHeight: 1.3,
                                color: 'text.primary',
                                '&:hover': {
                                  color: 'primary.main'
                                }
                              }}
                            >
                              {article.title}
                            </Typography>
                            
                            <Typography 
                              variant="body2" 
                              color="text.secondary" 
                              sx={{ 
                                mb: 2, 
                                flexGrow: 1, 
                                lineHeight: 1.6,
                                display: '-webkit-box',
                                WebkitLineClamp: 3,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden'
                              }}
                            >
                              {article.summary}
                            </Typography>

                            {/* Footer */}
                            <Box display="flex" justifyContent="space-between" alignItems="center" mt="auto">
                              {article.category && (
                                <Chip
                                  label={article.category}
                                  size="small"
                                  variant="outlined"
                                  icon={getCategoryIcon(article.category)}
                                  sx={{ borderColor: 'primary.main', color: 'primary.main' }}
                                />
                              )}
                              <Tooltip title="Read Full Article">
                                <IconButton 
                                  size="small" 
                                  color="primary"
                                  sx={{
                                    '&:hover': {
                                      transform: 'scale(1.1)',
                                      transition: 'transform 0.2s ease'
                                    }
                                  }}
                                >
                                  <OpenInNew />
                                </IconButton>
                              </Tooltip>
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

          {/* Market Sentiment Summary */}
          {activeTab === 0 && currentNews.length > 0 && (
            <Fade in timeout={800}>
              <Card sx={{ mt: 4, border: `1px solid ${theme.palette.divider}` }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: 'text.primary' }}>
                    Market Sentiment Summary
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={4}>
                      <Box display="flex" alignItems="center">
                        <TrendingUp sx={{ color: 'success.main', mr: 1 }} />
                        <Typography variant="body2" color="text.primary">
                          Positive: {currentNews.filter(n => n.sentiment === 'positive').length} articles
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Box display="flex" alignItems="center">
                        <Remove sx={{ color: 'text.secondary', mr: 1 }} />
                        <Typography variant="body2" color="text.primary">
                          Neutral: {currentNews.filter(n => n.sentiment === 'neutral').length} articles
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Box display="flex" alignItems="center">
                        <TrendingDown sx={{ color: 'error.main', mr: 1 }} />
                        <Typography variant="body2" color="text.primary">
                          Negative: {currentNews.filter(n => n.sentiment === 'negative').length} articles
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Fade>
          )}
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

export default NewsFeed;


