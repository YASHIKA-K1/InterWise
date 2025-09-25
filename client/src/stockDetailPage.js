// src/StockDetailPage.js
import React, { useEffect, useState } from 'react';
import { useParams, Link as RouterLink } from 'react-router-dom';
import axios from 'axios';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import { Container, Typography, Paper, Grid, Box, CircularProgress, Link } from '@mui/material';
import { API_BASE_URL } from './config';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const StockDetailPage = () => {
  const { ticker } = useParams();
  const [stockData, setStockData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStockDetails = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${API_BASE_URL}/api/stock/${ticker}`, {
          headers: { 'x-auth-token': token }
        });
        setStockData(response.data);
      } catch (err) {
        setError('Failed to fetch stock details.');
        console.error(err);
      }
    };
    fetchStockDetails();
  }, [ticker]);

  if (error) return <Typography color="error">{error}</Typography>;
  if (!stockData) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;

  const chartData = {
    labels: stockData.chart.timestamps.map(ts => new Date(ts * 1000).toLocaleDateString()),
    datasets: [{
      label: `${ticker} Price (1Y)`,
      data: stockData.chart.prices,
      borderColor: 'rgb(75, 192, 192)',
      tension: 0.1
    }]
  };

  return (
    <Container sx={{ mt: 4, mb: 4 }}>
      <Link component={RouterLink} to="/dashboard">
        &larr; Back to Dashboard
      </Link>
      <Typography variant="h4" sx={{ mt: 2 }}>
        {stockData.summary.longName} ({ticker})
      </Typography>
      
      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 2 }}>
            <Line data={chartData} />
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, height: '100%' }}>
            <Typography variant="h6" gutterBottom>Key Statistics</Typography>
            <Typography><b>Price:</b> ₹{stockData.summary.regularMarketPrice?.toFixed(2)}</Typography>
            <Typography><b>Market Cap:</b> {(stockData.summary.marketCap / 10000000).toFixed(2)} Cr</Typography>
            <Typography><b>52-Week High:</b> ₹{stockData.summary.fiftyTwoWeekHigh?.toFixed(2)}</Typography>
            <Typography><b>52-Week Low:</b> ₹{stockData.summary.fiftyTwoWeekLow?.toFixed(2)}</Typography>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default StockDetailPage;