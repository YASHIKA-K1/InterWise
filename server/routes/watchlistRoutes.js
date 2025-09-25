const express = require('express');
const router = express.Router();
const authMiddleware = require('../auth');
const watchlistController = require('../controller/watchlistController');

// All routes require authentication
router.use(authMiddleware);

// Watchlist management
router.get('/', watchlistController.getWatchlist);
router.post('/add', watchlistController.addToWatchlist);
router.delete('/remove/:symbol', watchlistController.removeFromWatchlist);
router.put('/reorder', watchlistController.reorderWatchlist);
router.get('/alerts', watchlistController.getWatchlistAlerts);

module.exports = router;

