// server/routes/adminRoutes.js

const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { isAuthenticated, isAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload'); // For handling file uploads if needed

// Auth routes
router.get('/admin/login', adminController.getLoginPage);
router.post('/admin/login', adminController.login);
router.get('/admin/logout', adminController.logout);

// Dashboard routes
router.get('/admin', isAuthenticated, isAdmin, adminController.getDashboard);

// Posts management routes
router.get('/admin/posts', isAuthenticated, isAdmin, adminController.getPosts);
router.get('/admin/posts/new', isAuthenticated, isAdmin, adminController.getNewPost);
router.post('/admin/posts', isAuthenticated, isAdmin, upload.single('coverImage'), adminController.createPost);
router.get('/admin/posts/:id/edit', isAuthenticated, isAdmin, adminController.getEditPost);
router.put('/admin/posts/:id', isAuthenticated, isAdmin, upload.single('coverImage'), adminController.updatePost);
router.delete('/admin/posts/:id', isAuthenticated, isAdmin, adminController.deletePost);

// User profile routes
router.get('/admin/profile', isAuthenticated, adminController.getProfile);
router.put('/admin/profile', isAuthenticated, upload.single('avatar'), adminController.updateProfile);
router.put('/admin/password', isAuthenticated, adminController.updatePassword);

// API routes for AJAX requests
router.get('/admin/api/stats', isAuthenticated, isAdmin, adminController.getStatsJson);
router.get('/admin/api/posts/search', isAuthenticated, isAdmin, adminController.searchPosts);
router.post('/admin/api/upload', isAuthenticated, isAdmin, upload.single('file'), adminController.handleUpload);

module.exports = router;