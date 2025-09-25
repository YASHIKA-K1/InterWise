// client/src/RegisterPage.js
import React, { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import axios from 'axios';
import { Container, Box, TextField, Button, Typography, Alert, Link, Grid } from '@mui/material';
import RiskQuestionnaire from './components/RiskQuestionnaire';
import { API_BASE_URL } from './config';

const RegisterPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [riskProfile, setRiskProfile] = useState(null);
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleProfileComplete = (profile) => {
    setRiskProfile(profile);
    setStep(2);
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await axios.post(`${API_BASE_URL}/api/auth/register`, {
        email,
        password,
        risk_profile: riskProfile,
      });
      setSuccess('Registration successful! Please log in.');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
      console.error('Registration error', err.response?.data);
    }
  };

  return (
    <Container component="main" maxWidth="xs">
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Typography component="h1" variant="h5">
          Sign Up for InvestWise
        </Typography>
        
        {step === 1 && (
          <Box sx={{ mt: 3, width: '100%' }}>
            <RiskQuestionnaire onProfileComplete={handleProfileComplete} />
          </Box>
        )}

        {step === 2 && (
          <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 1 }}>
            <Typography align="center" sx={{ mb: 2 }}>
              Your profile: <strong>{riskProfile}</strong>
            </Typography>
            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label="Email Address"
              name="email"
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {error && <Alert severity="error" sx={{ width: '100%', mt: 2 }}>{error}</Alert>}
            {success && <Alert severity="success" sx={{ width: '100%', mt: 2 }}>{success}</Alert>}
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
            >
              Complete Sign Up
            </Button>
            <Grid container justifyContent="flex-end">
              <Grid item>
                <Link component={RouterLink} to="/login" variant="body2">
                  Already have an account? Sign in
                </Link>
              </Grid>
            </Grid>
          </Box>
        )}
      </Box>
    </Container>
  );
};

export default RegisterPage;