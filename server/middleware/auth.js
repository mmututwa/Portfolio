// server/middleware/auth.js

const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.isAuthenticated = async (req, res, next) => {
    try {
        // Check for token in cookies
        const token = req.cookies.jwt;
        
        if (!token) {
            req.flash('error', 'Please log in to access this page');
            return res.redirect('/admin/login');
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Get user from token
        const user = await User.findById(decoded.id);
        
        if (!user) {
            req.flash('error', 'User not found');
            return res.redirect('/admin/login');
        }

        // Check if user is active
        if (!user.isActive) {
            req.flash('error', 'Your account has been deactivated');
            return res.redirect('/admin/login');
        }

        // Add user to request object
        req.user = user;
        
        // Update last login
        await User.findByIdAndUpdate(user._id, { lastLogin: new Date() });
        
        next();
    } catch (error) {
        console.error('Auth middleware error:', error);
        req.flash('error', 'Authentication failed');
        res.redirect('/admin/login');
    }
};

exports.isAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        req.flash('error', 'Access denied. Admin privileges required');
        res.redirect('/');
    }
};

exports.createToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    });
};

module.exports = exports;