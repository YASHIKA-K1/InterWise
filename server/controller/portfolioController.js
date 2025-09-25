const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');
const axios = require('axios');
const { getQuote } = require('../services/quoteService');
const recommendationService = require('../services/recommendationService');

// Database Pool
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

// --- AUTH CONTROLLERS ---
exports.register = async (req, res) => {
  try {
    const { email, password, risk_profile } = req.body;
    const user = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (user.rows.length > 0) {
      return res.status(400).json({ message: 'User with that email already exists.' });
    }
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const newUser = await pool.query(
      'INSERT INTO users (email, password_hash, risk_profile) VALUES ($1, $2, $3) RETURNING id, email',
      [email, passwordHash, risk_profile]
    );
    res.status(201).json({
      message: 'User registered successfully!',
      user: newUser.rows[0],
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (user.rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const isPasswordValid = await bcrypt.compare(password, user.rows[0].password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const token = jwt.sign(
      { userId: user.rows[0].id },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    res.status(200).json({ token });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// --- TRANSACTION CONTROLLER ---
exports.addTransaction = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { ticker_symbol, quantity, price_per_unit, transaction_type, transaction_date } = req.body;
    let asset;
    const existingAsset = await pool.query('SELECT id FROM assets WHERE ticker_symbol = $1', [ticker_symbol.toUpperCase()]);
    if (existingAsset.rows.length > 0) {
      asset = existingAsset.rows[0];
    } else {
      const newAsset = await pool.query(
        'INSERT INTO assets (ticker_symbol, company_name, asset_type) VALUES ($1, $2, $3) RETURNING id',
        [ticker_symbol.toUpperCase(), ticker_symbol.toUpperCase(), 'EQUITY']
      );
      asset = newAsset.rows[0];
    }
    const assetId = asset.id;
    const newTransaction = await pool.query(
      `INSERT INTO transactions (user_id, asset_id, transaction_type, quantity, price_per_unit, transaction_date) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [userId, assetId, transaction_type, quantity, price_per_unit, transaction_date]
    );
    res.status(201).json(newTransaction.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// --- PORTFOLIO CONTROLLER ---
exports.getPortfolio = async (req, res) => {
  try {
    const userId = req.user.userId;
    const transactions = await pool.query(
      `SELECT t.*, a.ticker_symbol, a.company_name FROM transactions t 
       JOIN assets a ON t.asset_id = a.id WHERE t.user_id = $1 
       ORDER BY t.transaction_date ASC`,
      [userId]
    );

    if (transactions.rows.length === 0) {
      return res.json([]);
    }

    const holdings = {};
    transactions.rows.forEach(tx => {
      const { ticker_symbol, transaction_type, quantity, price_per_unit, company_name } = tx;
      if (!holdings[ticker_symbol]) {
        holdings[ticker_symbol] = {
          ticker_symbol, company_name, quantity: 0, total_cost: 0,
        };
      }
      if (transaction_type === 'BUY') {
        holdings[ticker_symbol].quantity += Number(quantity);
        holdings[ticker_symbol].total_cost += Number(quantity) * Number(price_per_unit);
      } else if (transaction_type === 'SELL') {
        const avgCost = holdings[ticker_symbol].total_cost / holdings[ticker_symbol].quantity;
        holdings[ticker_symbol].total_cost -= Number(quantity) * avgCost;
        holdings[ticker_symbol].quantity -= Number(quantity);
      }
    });

    const portfolio = [];
    const holdingsToProcess = Object.values(holdings).filter(h => h.quantity > 0.000001);

    for (const holding of holdingsToProcess) {
      const avg_buy_price = holding.total_cost / holding.quantity;
      let current_market_price = avg_buy_price;

      try {
        const quote = await getQuote(holding.ticker_symbol);
        if (quote?.price) current_market_price = Number(quote.price);
      } catch (apiError) {
        console.error(`Failed to fetch price for ${holding.ticker_symbol}:`, apiError.message);
      }

      const current_value = holding.quantity * current_market_price;
      const profit_loss = current_value - holding.total_cost;

      portfolio.push({
        ...holding,
        avg_buy_price: parseFloat(avg_buy_price.toFixed(2)),
        current_market_price: parseFloat(current_market_price.toFixed(2)),
        current_value: parseFloat(current_value.toFixed(2)),
        profit_loss: parseFloat(profit_loss.toFixed(2)),
      });
    }
    
    res.json(portfolio);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// --- RECOMMENDATIONS CONTROLLER ---
exports.getRecommendations = async (req, res) => {
  try {
    const userId = req.user.userId;
    const recommendations = await recommendationService.generateRecommendations(userId);
    res.json({ recommendations });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// --- STOCK SCREENER CONTROLLER ---
exports.screenStocks = async (req, res) => {
  try {
    const screenerParams = {
      region: 'IN',
      sector: 'Technology',
      marketcap_more_than: 1000000000000,
    };

    const options = {
      method: 'GET',
      url: `https://${process.env.RAPIDAPI_HOST}/api/v1/markets/screener`,
      params: screenerParams,
      headers: {
        'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
        'X-RapidAPI-Host': process.env.RAPIDAPI_HOST
      }
    };
    
    const response = await axios.request(options);
    const results = response.data?.body?.quotes || [];
    res.json(results);

  } catch (err) {
    console.error('API Error in screenStocks:', err.message);
    res.status(500).json({ message: 'Failed to fetch screener data from provider.' });
  }
};

// --- STOCK DETAIL CONTROLLER ---
exports.getStockDetails = async (req, res) => {
  try {
    const { ticker } = req.params;
    let summaryData, chartData;

    try {
      const summaryRes = await axios.request({
        method: 'GET',
        url: `https://${process.env.RAPIDAPI_HOST}/api/v1/markets/stock/quotes`,
        params: { symbol: ticker },
        headers: {
          'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
          'X-RapidAPI-Host': process.env.RAPIDAPI_HOST
        }
      });
      summaryData = summaryRes.data?.body[0];
    } catch (err) {
      console.error(`Failed to fetch summary for ${ticker}:`, err.message);
      summaryData = null;
    }

    try {
      const chartRes = await axios.request({
        method: 'GET',
        url: `https://${process.env.RAPIDAPI_HOST}/api/v1/markets/stock/v2/get-chart`,
        params: { symbol: ticker, interval: '1d', range: '1y' },
        headers: {
          'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
          'X-RapidAPI-Host': process.env.RAPIDAPI_HOST
        }
      });
      chartData = chartRes.data?.body;
    } catch (err) {
      console.error(`Failed to fetch chart for ${ticker}:`, err.message);
      chartData = null;
    }

    if (!summaryData) {
      return res.status(404).json({ message: 'Stock data not found.' });
    }

    const responseData = {
      summary: {
        longName: summaryData.longName,
        regularMarketPrice: summaryData.regularMarketPrice,
        marketCap: summaryData.marketCap,
        fiftyTwoWeekHigh: summaryData.fiftyTwoWeekHigh,
        fiftyTwoWeekLow: summaryData.fiftyTwoWeekLow,
      },
      chart: {
        timestamps: chartData?.chart?.result[0]?.timestamp || [],
        prices: chartData?.chart?.result[0]?.indicators?.quote[0]?.close || [],
      }
    };

    res.json(responseData);

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};