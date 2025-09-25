import React, { useState } from 'react';
import { Box, Typography, Radio, RadioGroup, FormControlLabel, FormControl, Button, Alert } from '@mui/material';

const RiskQuestionnaire = ({ onProfileComplete }) => {
  const [answers, setAnswers] = useState({
    q1: '', // Time horizon
    q2: '', // Volatility
    q3: '', // Emergency savings
    q4: '', // Reaction to loss
  });
  const [error, setError] = useState('');

  const handleChange = (event) => {
    setAnswers({ ...answers, [event.target.name]: event.target.value });
  };

  const calculateProfile = () => {
    let score = 0;
    // Q1: Time Horizon (max 2)
    if (answers.q1 === 'long') score += 2;
    if (answers.q1 === 'mid') score += 1;

    // Q2: Volatility Comfort (max 2)
    if (answers.q2 === 'high') score += 2;
    if (answers.q2 === 'mid') score += 1;

    // Q3: Emergency Savings (Ability to take risk) (max 2)
    if (answers.q3 === 'over6') score += 2;
    if (answers.q3 === '3to6') score += 1;

    // Q4: Reaction to Loss (Psychological tolerance) (max 2)
    if (answers.q4 === 'buy') score += 2;
    if (answers.q4 === 'hold') score += 1;

    // Total score is out of 8
    if (score >= 6) return 'Aggressive';
    if (score >= 3) return 'Moderate';
    return 'Conservative';
  };

  const handleSubmit = () => {
    // Check if all questions are answered
    if (Object.values(answers).some(ans => ans === '')) {
      setError('Please answer all questions to determine your profile.');
      return;
    }
    setError('');
    const profile = calculateProfile();
    onProfileComplete(profile);
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Determine Your Investor Profile
      </Typography>
      
      {/* Question 1 */}
      <FormControl component="fieldset" sx={{ mt: 2, width: '100%' }}>
        <Typography component="legend">1. What is your investment time horizon?</Typography>
        <RadioGroup name="q1" value={answers.q1} onChange={handleChange}>
          <FormControlLabel value="short" control={<Radio />} label="Short-term (< 3 years)" />
          <FormControlLabel value="mid" control={<Radio />} label="Mid-term (3-10 years)" />
          <FormControlLabel value="long" control={<Radio />} label="Long-term (> 10 years)" />
        </RadioGroup>
      </FormControl>

      {/* Question 2 */}
      <FormControl component="fieldset" sx={{ mt: 3, width: '100%' }}>
        <Typography component="legend">2. How comfortable are you with market volatility?</Typography>
        <RadioGroup name="q2" value={answers.q2} onChange={handleChange}>
          <FormControlLabel value="low" control={<Radio />} label="Not comfortable (prefer safety)" />
          <FormControlLabel value="mid" control={<Radio />} label="Somewhat comfortable (balanced risk)" />
          <FormControlLabel value="high" control={<Radio />} label="Very comfortable (seek high growth)" />
        </RadioGroup>
      </FormControl>

      {/* Question 3 */}
      <FormControl component="fieldset" sx={{ mt: 3, width: '100%' }}>
        <Typography component="legend">3. How much do you have in emergency savings?</Typography>
        <RadioGroup name="q3" value={answers.q3} onChange={handleChange}>
          <FormControlLabel value="0to3" control={<Radio />} label="Less than 3 months of expenses" />
          <FormControlLabel value="3to6" control={<Radio />} label="3 to 6 months of expenses" />
          <FormControlLabel value="over6" control={<Radio />} label="More than 6 months of expenses" />
        </RadioGroup>
      </FormControl>
      
      {/* Question 4 */}
      <FormControl component="fieldset" sx={{ mt: 3, width: '100%' }}>
        <Typography component="legend">4. If your portfolio lost 20% in a month, you would:</Typography>
        <RadioGroup name="q4" value={answers.q4} onChange={handleChange}>
          <FormControlLabel value="sell" control={<Radio />} label="Sell to prevent further losses" />
          <FormControlLabel value="hold" control={<Radio />} label="Hold and wait for it to recover" />
          <FormControlLabel value="buy" control={<Radio />} label="Buy more at a lower price" />
        </RadioGroup>
      </FormControl>

      {error && <Alert severity="warning" sx={{ mt: 2 }}>{error}</Alert>}

      <Button onClick={handleSubmit} variant="contained" fullWidth sx={{ mt: 3 }}>
        Calculate My Profile
      </Button>
    </Box>
  );
};

export default RiskQuestionnaire;