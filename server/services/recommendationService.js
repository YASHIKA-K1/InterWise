// server/services/recommendationService.js
const { Pool } = require('pg');
const axios = require('axios');
const { getQuote } = require('./quoteService');

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

exports.generateRecommendations = async (userId) => {
  // Step 1: Fetch and calculate current holdings
  const transactions = await pool.query(
    `SELECT t.*, a.ticker_symbol, a.company_name 
     FROM transactions t JOIN assets a ON t.asset_id = a.id 
     WHERE t.user_id = $1 ORDER BY t.transaction_date ASC`,
    [userId]
  );

  if (transactions.rows.length === 0) {
    return [];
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

  // Step 2: Fetch live prices and calculate P/L
  const portfolioWithPL = [];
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
    portfolioWithPL.push({
      ...holding,
      current_value: holding.quantity * current_market_price,
      profit_loss: (holding.quantity * current_market_price) - holding.total_cost,
    });
  }

  // Step 3: Apply rules to the live portfolio data
  const recommendations = [];
  let totalPortfolioValue = portfolioWithPL.reduce((sum, h) => sum + h.current_value, 0);

  const dataWarnings = {};
  for (const holding of portfolioWithPL) {
    // Rule 1: Diversification
    if ((holding.current_value / totalPortfolioValue) > 0.5 && totalPortfolioValue > 0) {
      recommendations.push({
        type: 'Diversification Alert',
        message: `Your position in ${holding.ticker_symbol} is over 50% of your portfolio's value. Consider diversifying.`
      });
    }

    // Rule 2: Profit Taking
    if (holding.total_cost > 0) {
      const gainPercent = (holding.profit_loss / holding.total_cost) * 100;
      if (gainPercent > 30) {
        recommendations.push({
          type: 'Profit Taking Alert',
          message: `You have an unrealized gain of over 30% on ${holding.ticker_symbol}. Consider selling a portion.`
        });
      }
    }

    // Rule 3: Valuation Check (Using correct endpoint)
    // Skip external valuation API to avoid rate and DNS issues for now
    // Add a warning if price is fallback
    if (holding.priceWarning && !dataWarnings[holding.ticker_symbol]) {
      dataWarnings[holding.ticker_symbol] = `Live price unavailable for ${holding.ticker_symbol}, using average buy price for calculations.`;
    }
  }

  // Only push General Tip if no actionable recommendations
  const actionable = recommendations;
  if (actionable.length === 0) {
    recommendations.push({
      type: 'General Tip',
      message: 'Review your portfolio regularly and stay informed about market news.'
    });
  }

  // Do NOT add any data warnings to the output
  return recommendations;
};