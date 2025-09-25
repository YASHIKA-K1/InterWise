import axios from 'axios';

// API Configuration
const API_CONFIG = {
  alphaVantage: {
    baseUrl: 'https://www.alphavantage.co/query',
    apiKey: process.env.REACT_APP_ALPHA_VANTAGE_API_KEY,
    requestsPerDay: 500
  },
  yahooFinance: {
    baseUrl: 'https://query1.finance.yahoo.com/v8/finance/chart',
    noApiKey: true
  }
};

// Request tracking for rate limiting
const requestTracker = {
  alphaVantage: { count: 0, lastReset: Date.now() }
};

// Reset counters daily
setInterval(() => {
  const now = Date.now();
  Object.keys(requestTracker).forEach(api => {
    if (now - requestTracker[api].lastReset > 24 * 60 * 60 * 1000) {
      requestTracker[api].count = 0;
      requestTracker[api].lastReset = now;
    }
  });
}, 60 * 1000); // Check every minute

class APIService {
  constructor() {
    this.currentProvider = 'alphaVantage';
  }

  // Check if API is available
  isAPIAvailable(provider) {
    if (!API_CONFIG[provider]) return false;
    if (provider === 'yahooFinance') return true; // Always available
    const config = API_CONFIG[provider];
    const tracker = requestTracker[provider];
    return tracker.count < config.requestsPerDay;
  }

  // Increment request counter
  incrementCounter(provider) {
    if (requestTracker[provider]) {
      requestTracker[provider].count++;
    }
  }

  // Get stock quote with fallback
  async getStockQuote(symbol) {
    const providers = ['alphaVantage', 'yahooFinance'];
    for (const provider of providers) {
      if (this.isAPIAvailable(provider)) {
        try {
          const data = await this.fetchStockQuote(provider, symbol);
          this.incrementCounter(provider);
          return data;
        } catch (error) {
          console.warn(`${provider} failed for ${symbol}:`, error.message);
          continue;
        }
      }
    }
    throw new Error('All stock data providers are unavailable');
  }

  // Fetch stock quote from specific provider
  async fetchStockQuote(provider, symbol) {
    switch (provider) {
      case 'alphaVantage':
        return this.getAlphaVantageQuote(symbol);
      case 'yahooFinance':
        return this.getYahooFinanceQuote(symbol);
      default:
        throw new Error(`Unknown provider: ${provider}`);
    }
  }

  // Alpha Vantage API
  async getAlphaVantageQuote(symbol) {
    const response = await axios.get(API_CONFIG.alphaVantage.baseUrl, {
      params: {
        function: 'GLOBAL_QUOTE',
        symbol: symbol,
        apikey: API_CONFIG.alphaVantage.apiKey
      }
    });

    const data = response.data['Global Quote'];
    if (!data || data['01. symbol']?.toUpperCase() !== symbol.toUpperCase()) {
      throw new Error('Invalid response from Alpha Vantage');
    }

    return {
      symbol: data['01. symbol'],
      price: parseFloat(data['05. price']),
      change: parseFloat(data['09. change']),
      changePercent: parseFloat((data['10. change percent'] || '0').replace('%', '')),
      volume: parseInt(data['06. volume'] || '0'),
      high: parseFloat(data['03. high'] || '0'),
      low: parseFloat(data['04. low'] || '0'),
      open: parseFloat(data['02. open'] || '0'),
      previousClose: parseFloat(data['08. previous close'] || '0'),
      provider: 'Alpha Vantage'
    };
  }

  // Yahoo Finance API (no API key required)
  async getYahooFinanceQuote(symbol) {
    const response = await axios.get(`${API_CONFIG.yahooFinance.baseUrl}/${symbol}`, {
      params: {
        interval: '1d',
        range: '1d'
      }
    });

    const data = response.data.chart?.result?.[0];
    if (!data) throw new Error('Invalid response from Yahoo Finance');
    const quote = data.indicators.quote[0];
    const meta = data.meta;

    return {
      symbol: symbol,
      price: meta.regularMarketPrice,
      change: meta.regularMarketPrice - meta.previousClose,
      changePercent: ((meta.regularMarketPrice - meta.previousClose) / meta.previousClose) * 100,
      volume: quote.volume[quote.volume.length - 1],
      high: meta.regularMarketDayHigh,
      low: meta.regularMarketDayLow,
      open: meta.regularMarketOpen,
      previousClose: meta.previousClose,
      provider: 'Yahoo Finance'
    };
  }

  // Get historical data
  async getHistoricalData(symbol, period = '1mo') {
    const providers = ['alphaVantage', 'yahooFinance'];
    for (const provider of providers) {
      if (this.isAPIAvailable(provider)) {
        try {
          const data = await this.fetchHistoricalData(provider, symbol, period);
          this.incrementCounter(provider);
          return data;
        } catch (error) {
          console.warn(`${provider} historical data failed for ${symbol}:`, error.message);
          continue;
        }
      }
    }
    throw new Error('All historical data providers are unavailable');
  }

  // Fetch historical data from specific provider
  async fetchHistoricalData(provider, symbol, period) {
    switch (provider) {
      case 'alphaVantage':
        return this.getAlphaVantageHistorical(symbol, period);
      case 'yahooFinance':
        return this.getYahooFinanceHistorical(symbol, period);
      default:
        throw new Error(`Unknown provider: ${provider}`);
    }
  }

  // Alpha Vantage historical data
  async getAlphaVantageHistorical(symbol, period) {
    const response = await axios.get(API_CONFIG.alphaVantage.baseUrl, {
      params: {
        function: 'TIME_SERIES_DAILY',
        symbol: symbol,
        apikey: API_CONFIG.alphaVantage.apiKey
      }
    });

    const timeSeries = response.data['Time Series (Daily)'];
    if (!timeSeries) throw new Error('Alpha Vantage historical data unavailable');
    const dates = Object.keys(timeSeries).sort().slice(-30); // Last 30 days

    return dates.map(date => ({
      date: date,
      open: parseFloat(timeSeries[date]['1. open']),
      high: parseFloat(timeSeries[date]['2. high']),
      low: parseFloat(timeSeries[date]['3. low']),
      close: parseFloat(timeSeries[date]['4. close']),
      volume: parseInt(timeSeries[date]['5. volume'])
    }));
  }

  // Yahoo Finance historical data
  async getYahooFinanceHistorical(symbol, period) {
    const response = await axios.get(`${API_CONFIG.yahooFinance.baseUrl}/${symbol}`, {
      params: {
        interval: '1d',
        range: period
      }
    });

    const data = response.data.chart?.result?.[0];
    if (!data) throw new Error('Yahoo Finance historical data unavailable');
    const timestamps = data.timestamp;
    const quote = data.indicators.quote[0];

    return timestamps.map((timestamp, index) => ({
      date: new Date(timestamp * 1000).toISOString().split('T')[0],
      open: quote.open[index],
      high: quote.high[index],
      low: quote.low[index],
      close: quote.close[index],
      volume: quote.volume[index]
    }));
  }

  // Get news using Alpha Vantage only (fallback to mock)
  async getNews(category = 'business', limit = 10) {
    try {
      const articles = await this.getAlphaVantageNews(category, limit);
      this.incrementCounter('alphaVantage');
      return articles;
    } catch (error) {
      console.warn('Alpha Vantage news failed:', error.message);
      return this.getMockNews(category, limit);
    }
  }

  // Alpha Vantage News
  async getAlphaVantageNews(category, limit) {
    const response = await axios.get(API_CONFIG.alphaVantage.baseUrl, {
      params: {
        function: 'NEWS_SENTIMENT',
        topics: category,
        apikey: API_CONFIG.alphaVantage.apiKey
      }
    });

    const articles = response.data.feed || [];
    return articles.slice(0, limit).map((article, index) => ({
      id: index + 1,
      title: article.title,
      summary: article.summary,
      source: article.source,
      publishedAt: article.time_published,
      url: article.url,
      sentiment: article.overall_sentiment_label,
      category: this.categorizeNews(article.summary || ''),
      imageUrl: article.banner_image
    }));
  }

  // Mock news data as fallback
  getMockNews(category, limit) {
    const mockData = {
      business: [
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
        }
      ],
      technology: [
        {
          id: 1,
          title: 'AI Breakthrough in Financial Markets',
          summary: 'New artificial intelligence algorithms show promise in predicting market trends.',
          source: 'TechCrunch',
          publishedAt: new Date().toISOString(),
          url: '#',
          sentiment: 'positive',
          category: 'Technology'
        }
      ]
    };

    return mockData[category] || mockData.business;
  }

  // News categorization helper
  categorizeNews(content) {
    const lowerContent = content.toLowerCase();
    if (lowerContent.includes('tech') || lowerContent.includes('software') || lowerContent.includes('ai')) return 'Technology';
    if (lowerContent.includes('health') || lowerContent.includes('medical') || lowerContent.includes('pharma')) return 'Healthcare';
    if (lowerContent.includes('bank') || lowerContent.includes('finance') || lowerContent.includes('investment')) return 'Finance';
    return 'Business';
  }

  // Get API usage statistics
  getAPIUsage() {
    return {
      alphaVantage: {
        used: requestTracker.alphaVantage.count,
        limit: API_CONFIG.alphaVantage.requestsPerDay,
        remaining: API_CONFIG.alphaVantage.requestsPerDay - requestTracker.alphaVantage.count
      }
    };
  }
}

const apiService = new APIService();
export default apiService;
