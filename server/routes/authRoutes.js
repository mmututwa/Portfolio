// server/routes/authRoutes.js

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { isAuthenticated } = require('../middleware/auth');

// Public routes (no authentication required)
router.get('/admin/login', authController.getLoginPage);
router.post('/admin/login', authController.login);

// Protected routes (authentication required)
router.get('/admin/logout', isAuthenticated, authController.logout);
router.post('/admin/change-password', isAuthenticated, authController.changePassword);

module.exports = router;