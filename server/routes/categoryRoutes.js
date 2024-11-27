// routes/categoryRoutes.js

const express = require('express');
const router = express.Router();
const { isAuthenticated, isAdmin } = require('../middleware/auth');
const categoryController = require('../controllers/categoryController');

// Main routes
router.get('/admin/categories', isAuthenticated, isAdmin, categoryController.getCategories);
router.post('/admin/categories', isAuthenticated, isAdmin, categoryController.createCategory);
router.get('/admin/categories/:id/edit', isAuthenticated, isAdmin, categoryController.getEditCategory);
router.put('/admin/categories/:id', isAuthenticated, isAdmin, categoryController.updateCategory);
router.delete('/admin/categories/:id', isAuthenticated, isAdmin, categoryController.deleteCategory);

// API routes
router.get('/api/categories/check-slug', isAuthenticated, isAdmin, categoryController.checkSlug);
router.get('/api/categories/hierarchy', isAuthenticated, isAdmin, categoryController.getCategoryHierarchy);

module.exports = router;