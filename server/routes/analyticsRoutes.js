const express = require('express');
const router = express.Router();
const authMiddleware = require('../auth');
const analyticsController = require('../controller/analyticsController');

// All routes require authentication
router.use(authMiddleware);

// Portfolio Analytics
router.get('/portfolio/performance', analyticsController.getPortfolioPerformance);
router.get('/portfolio/risk-metrics', analyticsController.getRiskMetrics);
router.get('/portfolio/returns', analyticsController.getReturnsAnalysis);
router.get('/portfolio/correlation', analyticsController.getCorrelationMatrix);

// Stock Analytics
router.get('/stock/technical/:symbol', analyticsController.getTechnicalAnalysis);
router.get('/stock/fundamental/:symbol', analyticsController.getFundamentalAnalysis);
router.get('/stock/prediction/:symbol', analyticsController.getStockPrediction);

// Market Analytics
router.get('/market/sentiment', analyticsController.getMarketSentiment);
router.get('/market/sectors', analyticsController.getSectorPerformance);

module.exports = router;