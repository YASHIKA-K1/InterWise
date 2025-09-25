import React from 'react';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Card, CardContent, Typography, useTheme } from '@mui/material';

// Register only once at module level
ChartJS.register(ArcElement, Tooltip, Legend);

const AllocationChart = ({ portfolio }) => {
  const theme = useTheme();
  
  const data = {
    labels: portfolio.map(holding => holding.ticker_symbol),
    datasets: [
      {
        label: 'Portfolio Value',
        data: portfolio.map(holding => holding.current_value),
        backgroundColor: [
          'rgba(255, 99, 132, 0.7)',
          'rgba(54, 162, 235, 0.7)',
          'rgba(255, 206, 86, 0.7)',
          'rgba(75, 192, 192, 0.7)',
          'rgba(153, 102, 255, 0.7)',
          'rgba(255, 159, 64, 0.7)',
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
          'rgba(255, 159, 64, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: theme.palette.mode === 'dark' ? '#f1faee' : '#22223b',
          font: {
            size: 12,
            weight: '500'
          },
          padding: 15,
          usePointStyle: true,
          pointStyle: 'circle'
        },
      },
      tooltip: {
        backgroundColor: theme.palette.mode === 'dark' ? '#23272f' : '#fff',
        titleColor: theme.palette.mode === 'dark' ? '#f1faee' : '#22223b',
        bodyColor: theme.palette.mode === 'dark' ? '#b0b3b8' : '#4a4e69',
        borderColor: theme.palette.divider,
        borderWidth: 1,
        cornerRadius: 8,
        callbacks: {
          label: function(context) {
            const label = context.label || '';
            const value = context.raw || 0;
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: ₹${value.toLocaleString()} (${percentage}%)`;
          },
        },
      },
    },
  };

  return (
    <Card elevation={2} sx={{ 
      borderRadius: 3, 
      bgcolor: 'background.paper', 
      minHeight: 320, 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center',
      border: `1px solid ${theme.palette.divider}`
    }}>
      <CardContent sx={{ width: '100%', p: 3 }}>
        <Typography variant="h6" sx={{ 
          fontWeight: 700, 
          mb: 3, 
          textAlign: 'center',
          color: 'text.primary'
        }}>
          Portfolio Allocation
        </Typography>
        <div style={{ position: 'relative', width: '100%', minHeight: 220 }}>
          <Pie data={data} options={options} />
        </div>
      </CardContent>
    </Card>
  );
};

export default AllocationChart;