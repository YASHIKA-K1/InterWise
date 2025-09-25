const express = require('express');
const router = express.Router();
const authMiddleware = require('../auth');
const settingsController = require('../controller/settingsController');

// All routes require authentication
router.use(authMiddleware);

// User settings endpoints
router.get('/profile', settingsController.getUserProfile);
router.put('/profile', settingsController.updateUserProfile);
router.get('/preferences', settingsController.getUserPreferences);
router.put('/preferences', settingsController.updateUserPreferences);
router.get('/notifications', settingsController.getNotificationSettings);
router.put('/notifications', settingsController.updateNotificationSettings);
router.get('/security', settingsController.getSecuritySettings);
router.put('/security', settingsController.updateSecuritySettings);

module.exports = router;