// controllers/categoryController.js

const Category = require('../models/Category');
const Post = require('../models/Post');

/**
 * Get all categories with stats
 */
exports.getCategories = async (req, res) => {
    try {
        // Get all categories and populate with parent category info
        const categories = await Category.find()
            .populate('parentCategory', 'name')
            .sort({ name: 1 });

        // Get post counts for each category
        const categoriesWithCounts = await Promise.all(categories.map(async (category) => {
            const postCount = await Post.countDocuments({ category: category._id });
            return {
                ...category.toObject(),
                postCount
            };
        }));

        // Get statistics
        const stats = await getCategoryStats();

        res.render('admin/categories', {
            locals: {
                title: 'Manage Categories',
                description: 'Manage your blog categories',
                currentUrl: req.url
            },
            categories: categoriesWithCounts,
            totalCategories: stats.totalCategories,
            totalPosts: stats.totalPosts,
            activeCategories: stats.activeCategories,
            editing: false,
            layout: 'layouts/admin'
        });
    } catch (error) {
        console.error('Error in getCategories:', error);
        req.flash('error', 'Error loading categories');
        res.redirect('/admin');
    }
};

/**
 * Create new category
 */
exports.createCategory = async (req, res) => {
    try {
        const { name, slug, description, parentCategory, isActive } = req.body;

        // Validate unique slug
        const existingCategory = await Category.findOne({ slug });
        if (existingCategory) {
            req.flash('error', 'A category with this slug already exists');
            return res.redirect('/admin/categories');
        }

        // Create category
        const category = new Category({
            name,
            slug,
            description,
            parentCategory: parentCategory || null,
            isActive: isActive === 'true'
        });

        await category.save();

        req.flash('success', 'Category created successfully');
        res.redirect('/admin/categories');
    } catch (error) {
        console.error('Error in createCategory:', error);
        req.flash('error', 'Error creating category');
        res.redirect('/admin/categories');
    }
};

/**
 * Get category for editing
 */
exports.getEditCategory = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        
        if (!category) {
            req.flash('error', 'Category not found');
            return res.redirect('/admin/categories');
        }

        // Get all categories for parent selection (excluding current category)
        const categories = await Category.find({ _id: { $ne: category._id } });
        
        // Get statistics
        const stats = await getCategoryStats();

        res.render('admin/categories', {
            locals: {
                title: 'Edit Category',
                description: 'Edit category details',
                currentUrl: req.url
            },
            categories,
            category,
            totalCategories: stats.totalCategories,
            totalPosts: stats.totalPosts,
            activeCategories: stats.activeCategories,
            editing: true,
            layout: 'layouts/admin'
        });
    } catch (error) {
        console.error('Error in getEditCategory:', error);
        req.flash('error', 'Error loading category');
        res.redirect('/admin/categories');
    }
};

/**
 * Update category
 */
exports.updateCategory = async (req, res) => {
    try {
        const { name, slug, description, parentCategory, isActive } = req.body;

        // Check if slug is unique (excluding current category)
        const existingCategory = await Category.findOne({ 
            slug, 
            _id: { $ne: req.params.id } 
        });

        if (existingCategory) {
            req.flash('error', 'A category with this slug already exists');
            return res.redirect(`/admin/categories/${req.params.id}/edit`);
        }

        // Prevent category from being its own parent
        if (parentCategory === req.params.id) {
            req.flash('error', 'A category cannot be its own parent');
            return res.redirect(`/admin/categories/${req.params.id}/edit`);
        }

        // Update category
        const category = await Category.findByIdAndUpdate(
            req.params.id,
            {
                name,
                slug,
                description,
                parentCategory: parentCategory || null,
                isActive: isActive === 'true',
                updatedAt: Date.now()
            },
            { new: true }
        );

        if (!category) {
            req.flash('error', 'Category not found');
            return res.redirect('/admin/categories');
        }

        req.flash('success', 'Category updated successfully');
        res.redirect('/admin/categories');
    } catch (error) {
        console.error('Error in updateCategory:', error);
        req.flash('error', 'Error updating category');
        res.redirect('/admin/categories');
    }
};

/**
 * Delete category
 */
exports.deleteCategory = async (req, res) => {
    try {
        // Check if category has posts
        const postsCount = await Post.countDocuments({ category: req.params.id });
        
        if (postsCount > 0) {
            req.flash('error', 'Cannot delete category with existing posts');
            return res.redirect('/admin/categories');
        }

        // Check if category has child categories
        const childCategories = await Category.countDocuments({ parentCategory: req.params.id });
        
        if (childCategories > 0) {
            req.flash('error', 'Cannot delete category with child categories');
            return res.redirect('/admin/categories');
        }

        // Delete category
        const category = await Category.findByIdAndDelete(req.params.id);
        
        if (!category) {
            req.flash('error', 'Category not found');
            return res.redirect('/admin/categories');
        }

        req.flash('success', 'Category deleted successfully');
        res.redirect('/admin/categories');
    } catch (error) {
        console.error('Error in deleteCategory:', error);
        req.flash('error', 'Error deleting category');
        res.redirect('/admin/categories');
    }
};

/**
 * Get category statistics
 */
async function getCategoryStats() {
    try {
        const [totalCategories, totalPosts, activeCategories] = await Promise.all([
            Category.countDocuments(),
            Post.countDocuments(),
            Category.countDocuments({ isActive: true })
        ]);

        return {
            totalCategories,
            totalPosts,
            activeCategories
        };
    } catch (error) {
        console.error('Error getting category stats:', error);
        throw error;
    }
}

// API Endpoints for AJAX requests

/**
 * Check if slug is available
 */
exports.checkSlug = async (req, res) => {
    try {
        const { slug, categoryId } = req.query;
        
        const query = { slug };
        if (categoryId) {
            query._id = { $ne: categoryId };
        }

        const existingCategory = await Category.findOne(query);
        
        res.json({ 
            available: !existingCategory,
            suggestion: existingCategory ? `${slug}-${Date.now().toString().slice(-4)}` : null
        });
    } catch (error) {
        console.error('Error in checkSlug:', error);
        res.status(500).json({ error: 'Error checking slug availability' });
    }
};

/**
 * Get category hierarchy
 */
exports.getCategoryHierarchy = async (req, res) => {
    try {
        const categories = await Category.find({ parentCategory: null })
            .populate({
                path: 'children',
                populate: { 
                    path: 'children',
                    populate: 'children'
                }
            });

        res.json(categories);
    } catch (error) {
        console.error('Error in getCategoryHierarchy:', error);
        res.status(500).json({ error: 'Error getting category hierarchy' });
    }
};

module.exports = exports;