const axios = require('axios');
const { Pool } = require('pg');

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

// Get market news
exports.getMarketNews = async (req, res) => {
  try {
    // Mock market news data
    const news = [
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
      },
      {
        id: 3,
        title: 'Oil Prices Decline Amid Supply Concerns',
        summary: 'Crude oil prices fall as global supply exceeds demand expectations.',
        source: 'Bloomberg',
        publishedAt: new Date(Date.now() - 7200000).toISOString(),
        url: '#',
        sentiment: 'negative',
        category: 'Energy'
      }
    ];

    res.json(news);
  } catch (err) {
    console.error('Market News Error:', err);
    res.status(500).json({ message: 'Failed to fetch market news' });
  }
};

// Get stock-specific news
exports.getStockNews = async (req, res) => {
  try {
    const { symbol } = req.params;
    
    // Mock stock-specific news
    const news = [
      {
        id: 1,
        title: `${symbol} Reports Strong Q3 Earnings`,
        summary: `${symbol} exceeds analyst expectations with robust quarterly performance.`,
        source: 'MarketWatch',
        publishedAt: new Date().toISOString(),
        url: '#',
        sentiment: 'positive'
      },
      {
        id: 2,
        title: `${symbol} Announces New Product Launch`,
        summary: 'Company reveals innovative product line expected to drive growth.',
        source: 'TechCrunch',
        publishedAt: new Date(Date.now() - 3600000).toISOString(),
        url: '#',
        sentiment: 'positive'
      }
    ];

    res.json(news);
  } catch (err) {
    console.error('Stock News Error:', err);
    res.status(500).json({ message: 'Failed to fetch stock news' });
  }
};

// Get portfolio-related news
exports.getPortfolioNews = async (req, res) => {
  try {
    const userId = req.user.userId;
    
    // Get user's portfolio holdings
    const portfolio = await getPortfolioHoldings(userId);
    const symbols = portfolio.map(holding => holding.ticker_symbol);
    
    // Mock portfolio news based on holdings
    const news = symbols.map(symbol => ({
      id: Math.random(),
      title: `${symbol} in Focus: Market Analysis`,
      summary: `Analysts provide insights on ${symbol} performance and future outlook.`,
      source: 'Financial Analysis',
      publishedAt: new Date().toISOString(),
      url: '#',
      sentiment: 'neutral',
      symbol: symbol
    }));

    res.json(news);
  } catch (err) {
    console.error('Portfolio News Error:', err);
    res.status(500).json({ message: 'Failed to fetch portfolio news' });
  }
};

// Get trending news
exports.getTrendingNews = async (req, res) => {
  try {
    const trending = [
      {
        id: 1,
        title: 'AI Stocks Surge on Breakthrough Announcements',
        summary: 'Artificial intelligence companies see significant gains following major technological developments.',
        source: 'CNBC',
        publishedAt: new Date().toISOString(),
        url: '#',
        sentiment: 'positive',
        trending: true
      },
      {
        id: 2,
        title: 'Cryptocurrency Market Volatility Continues',
        summary: 'Digital assets experience sharp price movements amid regulatory uncertainty.',
        source: 'CoinDesk',
        publishedAt: new Date(Date.now() - 1800000).toISOString(),
        url: '#',
        sentiment: 'negative',
        trending: true
      },
      {
        id: 3,
        title: 'ESG Investing Gains Momentum',
        summary: 'Environmental, Social, and Governance funds attract record inflows.',
        source: 'ESG Today',
        publishedAt: new Date(Date.now() - 3600000).toISOString(),
        url: '#',
        sentiment: 'positive',
        trending: true
      }
    ];

    res.json(trending);
  } catch (err) {
    console.error('Trending News Error:', err);
    res.status(500).json({ message: 'Failed to fetch trending news' });
  }
};

// Helper function to get portfolio holdings
async function getPortfolioHoldings(userId) {
  const transactions = await pool.query(
    `SELECT DISTINCT a.ticker_symbol, a.company_name 
     FROM transactions t 
     JOIN assets a ON t.asset_id = a.id 
     WHERE t.user_id = $1`,
    [userId]
  );
  
  return transactions.rows;
}

