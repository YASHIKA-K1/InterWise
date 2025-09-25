import React, { useState } from 'react';
import { Container, Typography, Paper, Button, Table, TableBody, TableCell, TableHead, TableRow, CircularProgress, TableContainer, TextField, InputAdornment } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import axios from 'axios';
import { API_BASE_URL } from './config';


const StockScreenerPage = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const handleSearch = async () => {
    if (!query.trim() && !minPrice && !maxPrice) {
      setError('Please enter a stock symbol or price range.');
      return;
    }
    setLoading(true);
    setError('');
    setResults([]);
    const token = localStorage.getItem('token');
    try {
      let url = `${API_BASE_URL}/api/stocks/search?`;
      if (query.trim()) url += `symbol=${encodeURIComponent(query.trim())}&`;
      if (minPrice) url += `minPrice=${encodeURIComponent(minPrice)}&`;
      if (maxPrice) url += `maxPrice=${encodeURIComponent(maxPrice)}&`;
      const response = await axios.get(url, {
        headers: { 'x-auth-token': token },
      });
      setResults(Array.isArray(response.data) ? response.data : [response.data]);
    } catch (err) {
      setError('Failed to fetch stock data.');
      setResults([]);
      console.error("Failed to fetch stock data", err);
    }
    setLoading(false);
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 700, mb: 3, textAlign: 'left', letterSpacing: 1 }}>
        Stock Search
      </Typography>
      <Paper elevation={3} sx={{ p: { xs: 1, md: 3 }, borderRadius: 3, boxShadow: 4, display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
        <TextField
          label="Search by Symbol (e.g. TCS, INFY)"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') handleSearch(); }}
          size="small"
          sx={{ minWidth: 180 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
        <TextField
          label="Min Price"
          type="number"
          value={minPrice}
          onChange={e => setMinPrice(e.target.value)}
          size="small"
          sx={{ minWidth: 120 }}
        />
        <TextField
          label="Max Price"
          type="number"
          value={maxPrice}
          onChange={e => setMaxPrice(e.target.value)}
          size="small"
          sx={{ minWidth: 120 }}
        />
        <Button variant="contained" onClick={handleSearch} disabled={loading} sx={{ minWidth: 120 }}>
          {loading ? <CircularProgress size={24} /> : 'Search'}
        </Button>
      </Paper>
      {error && <Typography color="error" sx={{ mt: 2 }}>{error}</Typography>}
      <TableContainer component={Paper} sx={{ mt: 3, borderRadius: 3 }}>
        <Table size="medium">
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold', fontSize: 16 }}>Company Name</TableCell>
              <TableCell sx={{ fontWeight: 'bold', fontSize: 16 }}>Symbol</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: 16 }}>Price</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: 16 }}>Market Cap</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {results.map(stock => (
              <TableRow key={stock.symbol} hover sx={{ transition: 'background 0.2s', cursor: 'pointer' }}>
                <TableCell>{stock.longName}</TableCell>
                <TableCell>{stock.symbol}</TableCell>
                <TableCell align="right">₹{stock.regularMarketPrice?.toLocaleString()}</TableCell>
                <TableCell align="right">₹{(stock.marketCap / 10000000)?.toFixed(0).toLocaleString()} Cr</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
};

export default StockScreenerPage;