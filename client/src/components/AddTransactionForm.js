import React, { useState } from 'react';
import axios from 'axios';
import { Card, CardContent, Box, TextField, Button, Typography, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import { API_BASE_URL } from '../config';

const AddTransactionForm = ({ onTransactionAdded }) => {
  const [ticker, setTicker] = useState('');
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [type, setType] = useState('BUY');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const token = localStorage.getItem('token');
    try {
      await axios.post(
        `${API_BASE_URL}/api/transactions`,
        {
          ticker_symbol: ticker,
          quantity: parseFloat(quantity),
          price_per_unit: parseFloat(price),
          transaction_type: type,
          transaction_date: date,
        },
        { headers: { 'x-auth-token': token } }
      );
      setTicker('');
      setQuantity('');
      setPrice('');
      if (onTransactionAdded) onTransactionAdded();
    } catch (err) {
      setError('Failed to add transaction. Check console for details.');
      console.error(err);
    }
  };
  
  return (
    <Card elevation={2} sx={{ borderRadius: 3, bgcolor: 'background.paper' }}>
      <CardContent>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
          Add Transaction
        </Typography>
        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            label="Company Name"
            value={ticker}
            onChange={e => setTicker(e.target.value)}
            required
            fullWidth
            size="small"
          />
          <TextField
            label="Ticker Symbol"
            value={ticker}
            onChange={e => setTicker(e.target.value)}
            required
            fullWidth
            size="small"
          />
          <TextField
            label="Quantity"
            type="number"
            value={quantity}
            onChange={e => setQuantity(e.target.value)}
            required
            fullWidth
            size="small"
            inputProps={{ min: 1 }}
          />
          <TextField
            label="Average Buy Price"
            type="number"
            value={price}
            onChange={e => setPrice(e.target.value)}
            required
            fullWidth
            size="small"
            inputProps={{ min: 0, step: 0.01 }}
          />
          <FormControl sx={{ minWidth: 120 }} size="small">
            <InputLabel>Type</InputLabel>
            <Select value={type} label="Type" onChange={e => setType(e.target.value)}>
              <MenuItem value="BUY">BUY</MenuItem>
              <MenuItem value="SELL">SELL</MenuItem>
            </Select>
          </FormControl>
          <TextField
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            required
            size="small"
          />
          <Button type="submit" variant="contained" color="primary" sx={{ mt: 1, fontWeight: 600, borderRadius: 2 }}>
            Add Transaction
          </Button>
          {error && (
            <Typography color="error" variant="body2" sx={{ mt: 1 }}>
              {error}
            </Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default AddTransactionForm;