import React from 'react';
import { Card, CardContent, Typography, List, ListItem, ListItemIcon, ListItemText, Divider } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import InfoIcon from '@mui/icons-material/Info';

const Recommendations = ({ recommendations }) => {
  if (!recommendations || recommendations.length === 0) {
    return (
      <Card elevation={2} sx={{ borderRadius: 3, minHeight: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.paper' }}>
        <CardContent>
          <Typography variant="subtitle1" color="text.secondary" align="center">
            No actionable insights at the moment.
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card elevation={2} sx={{ borderRadius: 3, minHeight: 180, bgcolor: 'background.paper' }}>
      <CardContent>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
          Actionable Insights
        </Typography>
        <List>
          {recommendations.map((rec, idx) => (
            <React.Fragment key={idx}>
              <ListItem alignItems="flex-start" sx={{ py: 1 }}>
                <ListItemIcon>
                  {rec.type === 'positive' ? (
                    <CheckCircleIcon sx={{ color: '#4caf50' }} />
                  ) : (
                    <InfoIcon sx={{ color: '#1976d2' }} />
                  )}
                </ListItemIcon>
                <ListItemText
                  primary={<Typography variant="body1" sx={{ fontWeight: 500 }}>{rec.message}</Typography>}
                />
              </ListItem>
              {idx < recommendations.length - 1 && <Divider variant="inset" component="li" />}
            </React.Fragment>
          ))}
        </List>
      </CardContent>
    </Card>
  );
};

export default Recommendations;