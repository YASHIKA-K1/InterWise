const axios = require('axios');

const API_CONFIG = {
  alphaVantage: {
    baseUrl: 'https://www.alphavantage.co/query',
    apiKey: process.env.ALPHA_VANTAGE_API_KEY,
    requestsPerDay: 500
  },
  yahooFinance: {
    baseUrl: 'https://query1.finance.yahoo.com/v8/finance/chart'
  }
};

const requestTracker = {
  alphaVantage: { count: 0, lastReset: Date.now() }
};

setInterval(() => {
  const now = Date.now();
  Object.keys(requestTracker).forEach(api => {
    if (now - requestTracker[api].lastReset > 24 * 60 * 60 * 1000) {
      requestTracker[api].count = 0;
      requestTracker[api].lastReset = now;
    }
  });
}, 60 * 1000);

function isAPIAvailable(provider) {
  if (provider === 'yahooFinance') return true;
  const tracker = requestTracker[provider];
  const limit = API_CONFIG[provider]?.requestsPerDay ?? 0;
  return tracker && tracker.count < limit;
}

function incrementCounter(provider) {
  if (requestTracker[provider]) {
    requestTracker[provider].count++;
  }
}

async function getQuote(symbol) {
  const providers = ['alphaVantage', 'yahooFinance'];
  for (const provider of providers) {
    if (!isAPIAvailable(provider)) continue;
    try {
      const data = await fetchQuoteFrom(provider, symbol);
      incrementCounter(provider);
      return data;
    } catch (_) {
      continue;
    }
  }
  throw new Error('All providers failed for quote');
}

async function fetchQuoteFrom(provider, symbol) {
  switch (provider) {
    case 'alphaVantage':
      return getAlphaVantageQuote(symbol);
    case 'yahooFinance':
      return getYahooFinanceQuote(symbol);
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}

async function getAlphaVantageQuote(symbol) {
  if (!API_CONFIG.alphaVantage.apiKey) throw new Error('Alpha Vantage API key missing');
  const response = await axios.get(API_CONFIG.alphaVantage.baseUrl, {
    params: {
      function: 'GLOBAL_QUOTE',
      symbol,
      apikey: API_CONFIG.alphaVantage.apiKey
    }
  });
  const data = response.data['Global Quote'];
  if (!data) throw new Error('Alpha Vantage quote unavailable');
  const price = parseFloat(data['05. price']);
  const previousClose = parseFloat(data['08. previous close'] || price);
  return {
    symbol: data['01. symbol'] || symbol,
    price,
    previousClose
  };
}

async function getYahooFinanceQuote(symbol) {
  const response = await axios.get(`${API_CONFIG.yahooFinance.baseUrl}/${encodeURIComponent(symbol)}`, {
    params: { interval: '1d', range: '1d' }
  });
  const result = response.data.chart?.result?.[0];
  if (!result) throw new Error('Yahoo Finance quote unavailable');
  const meta = result.meta;
  return {
    symbol,
    price: meta.regularMarketPrice,
    previousClose: meta.previousClose
  };
}

module.exports = { getQuote };








