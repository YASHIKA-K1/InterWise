const express = require('express');
const router = express.Router();
const authMiddleware = require('../auth'); // Your auth middleware
const controller = require('../controller/portfolioController');

// Auth Routes
router.post('/auth/register', controller.register);
router.post('/auth/login', controller.login);

// Transaction Route (Protected)
router.post('/transactions', authMiddleware, controller.addTransaction);

// Portfolio & Recommendations Routes (Protected)
router.get('/portfolio', authMiddleware, controller.getPortfolio);
router.get('/recommendations', authMiddleware, controller.getRecommendations);

// NEW: Stock Screener Route (Protected)
router.get('/stocks/screen', authMiddleware, controller.screenStocks);


module.exports = router;