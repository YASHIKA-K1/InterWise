const express = require('express');
const router = express.Router();
const authMiddleware = require('../auth');
const newsController = require('../controller/newsController');

// All routes require authentication
router.use(authMiddleware);

// News endpoints
router.get('/market', newsController.getMarketNews);
router.get('/stock/:symbol', newsController.getStockNews);
router.get('/portfolio', newsController.getPortfolioNews);
router.get('/trending', newsController.getTrendingNews);

module.exports = router;

