const { Pool } = require('pg');
const axios = require('axios');
const { getQuote } = require('../services/quoteService');

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

// Get user's watchlist
exports.getWatchlist = async (req, res) => {
  try {
    const userId = req.user.userId;
    
    // Check if watchlist table exists, if not create it
    await createWatchlistTableIfNotExists();
    
    const result = await pool.query(
      `SELECT w.*, a.company_name 
       FROM watchlist w 
       JOIN assets a ON w.symbol = a.ticker_symbol 
       WHERE w.user_id = $1 
       ORDER BY w.created_at DESC`,
      [userId]
    );

    // Get current prices for watchlist items
    const watchlistWithPrices = await Promise.all(
      result.rows.map(async (item) => {
        try {
          const quote = await getQuote(item.symbol);
          const currentPrice = Number(quote?.price || 0);
          const previousClose = Number(quote?.previousClose || currentPrice);
          const change = currentPrice - previousClose;
          const changePercent = previousClose > 0 ? (change / previousClose) * 100 : 0;
          return {
            ...item,
            currentPrice: parseFloat(currentPrice.toFixed(2)),
            change: parseFloat(change.toFixed(2)),
            changePercent: parseFloat(changePercent.toFixed(2))
          };
        } catch (_) {
          return {
            ...item,
            currentPrice: 0,
            change: 0,
            changePercent: 0
          };
        }
      })
    );

    res.json(watchlistWithPrices);
  } catch (err) {
    console.error('Get Watchlist Error:', err);
    res.status(500).json({ message: 'Failed to fetch watchlist' });
  }
};

// Add stock to watchlist
exports.addToWatchlist = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { symbol, notes } = req.body;

    if (!symbol) {
      return res.status(400).json({ message: 'Symbol is required' });
    }

    // Check if already in watchlist
    const existing = await pool.query(
      'SELECT * FROM watchlist WHERE user_id = $1 AND symbol = $2',
      [userId, symbol.toUpperCase()]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({ message: 'Stock already in watchlist' });
    }

    // Ensure asset exists in assets table
    let asset = await pool.query('SELECT * FROM assets WHERE ticker_symbol = $1', [symbol.toUpperCase()]);
    
    if (asset.rows.length === 0) {
      // Create asset if it doesn't exist
      asset = await pool.query(
        'INSERT INTO assets (ticker_symbol, company_name, asset_type) VALUES ($1, $2, $3) RETURNING *',
        [symbol.toUpperCase(), symbol.toUpperCase(), 'EQUITY']
      );
    }

    // Add to watchlist
    const result = await pool.query(
      'INSERT INTO watchlist (user_id, symbol, notes) VALUES ($1, $2, $3) RETURNING *',
      [userId, symbol.toUpperCase(), notes || '']
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Add to Watchlist Error:', err);
    res.status(500).json({ message: 'Failed to add to watchlist' });
  }
};

// Remove stock from watchlist
exports.removeFromWatchlist = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { symbol } = req.params;

    const result = await pool.query(
      'DELETE FROM watchlist WHERE user_id = $1 AND symbol = $2 RETURNING *',
      [userId, symbol.toUpperCase()]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Stock not found in watchlist' });
    }

    res.json({ message: 'Stock removed from watchlist' });
  } catch (err) {
    console.error('Remove from Watchlist Error:', err);
    res.status(500).json({ message: 'Failed to remove from watchlist' });
  }
};

// Reorder watchlist
exports.reorderWatchlist = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { symbols } = req.body; // Array of symbols in new order

    if (!Array.isArray(symbols)) {
      return res.status(400).json({ message: 'Symbols array is required' });
    }

    // Update order for each symbol
    for (let i = 0; i < symbols.length; i++) {
      await pool.query(
        'UPDATE watchlist SET display_order = $1 WHERE user_id = $2 AND symbol = $3',
        [i + 1, userId, symbols[i].toUpperCase()]
      );
    }

    res.json({ message: 'Watchlist reordered successfully' });
  } catch (err) {
    console.error('Reorder Watchlist Error:', err);
    res.status(500).json({ message: 'Failed to reorder watchlist' });
  }
};

// Get watchlist alerts
exports.getWatchlistAlerts = async (req, res) => {
  try {
    const userId = req.user.userId;
    
    const watchlist = await pool.query(
      'SELECT * FROM watchlist WHERE user_id = $1',
      [userId]
    );

    const alerts = [];
    
    for (const item of watchlist.rows) {
      try {
        const quote = await getQuote(item.symbol);
        const currentPrice = Number(quote?.price);
        const previousClose = Number(quote?.previousClose);
        if (Number.isFinite(currentPrice) && Number.isFinite(previousClose) && previousClose > 0) {
          const changePercent = ((currentPrice - previousClose) / previousClose) * 100;
          if (changePercent > 5) {
            alerts.push({
              symbol: item.symbol,
              type: 'price_increase',
              message: `${item.symbol} is up ${changePercent.toFixed(2)}% today`,
              severity: 'high',
              timestamp: new Date().toISOString()
            });
          } else if (changePercent < -5) {
            alerts.push({
              symbol: item.symbol,
              type: 'price_decrease',
              message: `${item.symbol} is down ${Math.abs(changePercent).toFixed(2)}% today`,
              severity: 'high',
              timestamp: new Date().toISOString()
            });
          }
        }
      } catch (error) {
        console.error(`Error fetching price for ${item.symbol}:`, error);
      }
    }

    res.json(alerts);
  } catch (err) {
    console.error('Watchlist Alerts Error:', err);
    res.status(500).json({ message: 'Failed to fetch watchlist alerts' });
  }
};

// Helper function to create watchlist table if it doesn't exist
async function createWatchlistTableIfNotExists() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS watchlist (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        symbol VARCHAR(10) NOT NULL,
        notes TEXT,
        display_order INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, symbol)
      )
    `);
  } catch (err) {
    console.error('Error creating watchlist table:', err);
  }
}

