// server/controllers/adminController.js

const Post = require('../models/Post');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Auth Controllers
exports.getLoginPage = async (req, res) => {
    try {
        res.render('admin/login', {
            locals: {
                title: 'Admin Login',
                description: 'Login to admin dashboard'
            }
        });
    } catch (error) {
        console.error('Error in getLoginPage:', error);
        req.flash('error', 'Something went wrong');
        res.redirect('/');
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user
        const user = await User.findOne({ email });
        if (!user || !user.isActive) {
            req.flash('error', 'Invalid credentials');
            return res.redirect('/admin/login');
        }

        // Check password
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            req.flash('error', 'Invalid credentials');
            return res.redirect('/admin/login');
        }

        // Create token
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
            expiresIn: '7d'
        });

        // Set cookie
        res.cookie('jwt', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        // Update last login
        user.lastLogin = new Date();
        await user.save();

        res.redirect('/admin');
    } catch (error) {
        console.error('Error in login:', error);
        req.flash('error', 'Login failed');
        res.redirect('/admin/login');
    }
};

exports.logout = (req, res) => {
    res.cookie('jwt', '', { maxAge: 1 });
    res.redirect('/admin/login');
};

// Dashboard Controller
exports.getDashboard = async (req, res) => {
    try {
        const stats = await getDashboardStats();
        
        res.render('admin/dashboard', {
            locals: {
                title: 'Admin Dashboard',
                description: 'Blog administration'
            },
            stats,
            user: req.user
        });
    } catch (error) {
        console.error('Error in getDashboard:', error);
        req.flash('error', 'Error loading dashboard');
        res.redirect('/admin/login');
    }
};

// Posts Controllers
exports.getPosts = async (req, res) => {
    try {
        const { page = 1, limit = 10, search = '', status = 'all', category = 'all' } = req.query;
        
        // Build query
        const query = {};
        if (status !== 'all') query.status = status;
        if (category !== 'all') query.category = category;
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { body: { $regex: search, $options: 'i' } }
            ];
        }

        // Get posts
        const posts = await Post.find(query)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        // Get total posts count
        const total = await Post.countDocuments(query);

        res.render('admin/posts', {
            locals: {
                title: 'Manage Posts',
                description: 'Manage blog posts'
            },
            posts,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            },
            search,
            status,
            category,
            user: req.user
        });
    } catch (error) {
        console.error('Error in getPosts:', error);
        req.flash('error', 'Error loading posts');
        res.redirect('/admin');
    }
};

exports.getNewPost = async (req, res) => {
    try {
        res.render('admin/create-post', {
            locals: {
                title: 'Create Post',
                description: 'Create a new blog post'
            },
            user: req.user
        });
    } catch (error) {
        console.error('Error in getNewPost:', error);
        req.flash('error', 'Error loading create post page');
        res.redirect('/admin/posts');
    }
};

exports.createPost = async (req, res) => {
    try {
        const { title, body, category, tags, status, featured } = req.body;

        const post = new Post({
            title,
            body,
            category,
            tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
            status,
            featured: featured === 'true',
            author: req.user.username,
            authorId: req.user._id,
            coverImage: req.file ? `/uploads/covers/${req.file.filename}` : undefined
        });

        await post.save();
        req.flash('success', 'Post created successfully');
        res.redirect('/admin/posts');
    } catch (error) {
        console.error('Error in createPost:', error);
        req.flash('error', 'Error creating post');
        res.redirect('/admin/posts/new');
    }
};

exports.getEditPost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) {
            req.flash('error', 'Post not found');
            return res.redirect('/admin/posts');
        }

        res.render('admin/edit-post', {
            locals: {
                title: 'Edit Post',
                description: 'Edit blog post'
            },
            post,
            user: req.user
        });
    } catch (error) {
        console.error('Error in getEditPost:', error);
        req.flash('error', 'Error loading post');
        res.redirect('/admin/posts');
    }
};

exports.updatePost = async (req, res) => {
    try {
        const { title, body, category, tags, status, featured } = req.body;
        
        const post = await Post.findById(req.params.id);
        if (!post) {
            req.flash('error', 'Post not found');
            return res.redirect('/admin/posts');
        }

        post.title = title;
        post.body = body;
        post.category = category;
        post.tags = tags ? tags.split(',').map(tag => tag.trim()) : [];
        post.status = status;
        post.featured = featured === 'true';
        
        if (req.file) {
            post.coverImage = `/uploads/covers/${req.file.filename}`;
        }

        await post.save();
        req.flash('success', 'Post updated successfully');
        res.redirect('/admin/posts');
    } catch (error) {
        console.error('Error in updatePost:', error);
        req.flash('error', 'Error updating post');
        res.redirect('/admin/posts');
    }
};

exports.deletePost = async (req, res) => {
    try {
        await Post.findByIdAndDelete(req.params.id);
        req.flash('success', 'Post deleted successfully');
        res.redirect('/admin/posts');
    } catch (error) {
        console.error('Error in deletePost:', error);
        req.flash('error', 'Error deleting post');
        res.redirect('/admin/posts');
    }
};

// Profile Controllers
exports.getProfile = async (req, res) => {
    try {
        res.render('admin/profile', {
            locals: {
                title: 'My Profile',
                description: 'Manage your profile'
            },
            user: req.user
        });
    } catch (error) {
        console.error('Error in getProfile:', error);
        req.flash('error', 'Error loading profile');
        res.redirect('/admin');
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const { firstName, lastName, email } = req.body;
        
        const user = await User.findById(req.user._id);
        user.firstName = firstName;
        user.lastName = lastName;
        user.email = email;
        
        if (req.file) {
            user.avatar = `/uploads/avatars/${req.file.filename}`;
        }

        await user.save();
        req.flash('success', 'Profile updated successfully');
        res.redirect('/admin/profile');
    } catch (error) {
        console.error('Error in updateProfile:', error);
        req.flash('error', 'Error updating profile');
        res.redirect('/admin/profile');
    }
};

exports.updatePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        
        const user = await User.findById(req.user._id);
        const isMatch = await user.comparePassword(currentPassword);
        
        if (!isMatch) {
            req.flash('error', 'Current password is incorrect');
            return res.redirect('/admin/profile');
        }

        user.password = newPassword;
        await user.save();
        
        req.flash('success', 'Password updated successfully');
        res.redirect('/admin/profile');
    } catch (error) {
        console.error('Error in updatePassword:', error);
        req.flash('error', 'Error updating password');
        res.redirect('/admin/profile');
    }
};

// API Controllers
exports.getStatsJson = async (req, res) => {
    try {
        const stats = await getDashboardStats();
        res.json(stats);
    } catch (error) {
        console.error('Error in getStatsJson:', error);
        res.status(500).json({ error: 'Error getting stats' });
    }
};

exports.searchPosts = async (req, res) => {
    try {
        const { q } = req.query;
        const posts = await Post.find({
            $or: [
                { title: { $regex: q, $options: 'i' } },
                { body: { $regex: q, $options: 'i' } }
            ]
        }).select('title slug');
        res.json(posts);
    } catch (error) {
        console.error('Error in searchPosts:', error);
        res.status(500).json({ error: 'Error searching posts' });
    }
};

exports.handleUpload = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }
        res.json({ 
            url: `/uploads/${req.file.filename}`,
            message: 'File uploaded successfully' 
        });
    } catch (error) {
        console.error('Error in handleUpload:', error);
        res.status(500).json({ error: 'Error uploading file' });
    }
};

// Helper Functions
async function getDashboardStats() {
    const [
        totalPosts,
        publishedPosts,
        draftPosts,
        recentPosts,
        popularPosts
    ] = await Promise.all([
        Post.countDocuments(),
        Post.countDocuments({ status: 'published' }),
        Post.countDocuments({ status: 'draft' }),
        Post.find().sort({ createdAt: -1 }).limit(5),
        Post.find({ status: 'published' }).sort({ views: -1 }).limit(5)
    ]);

    return {
        totalPosts,
        publishedPosts,
        draftPosts,
        recentPosts,
        popularPosts
    };
}

module.exports = exports;