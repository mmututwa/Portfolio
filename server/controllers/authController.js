// server/controllers/authController.js

const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

/**
 * Get login page
 */
exports.getLoginPage = (req, res) => {
    res.render('admin/login', {
        locals: {
            title: 'Login | Admin',
            description: 'Login to BluPrintInc admin panel'
        }
    });
};

/**
 * Handle login
 */
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            req.flash('error', 'Please provide email and password');
            return res.redirect('/admin/login');
        }

        // Find user
        const user = await User.findOne({ email });

        if (!user || !(await user.comparePassword(password))) {
            req.flash('error', 'Invalid credentials');
            return res.redirect('/admin/login');
        }

        // Check if user is active
        if (!user.isActive) {
            req.flash('error', 'Your account has been deactivated');
            return res.redirect('/admin/login');
        }

        // Create token
        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        // Set cookie
        res.cookie('jwt', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        // Update last login
        await User.findByIdAndUpdate(user._id, {
            lastLogin: new Date()
        });

        res.redirect('/admin');
    } catch (error) {
        console.error('Login error:', error);
        req.flash('error', 'An error occurred during login');
        res.redirect('/admin/login');
    }
};

/**
 * Handle logout
 */
exports.logout = (req, res) => {
    res.cookie('jwt', '', {
        expires: new Date(Date.now() + 1000),
        httpOnly: true
    });
    req.flash('success', 'Successfully logged out');
    res.redirect('/admin/login');
};

/**
 * Create initial admin user
 */
exports.createInitialAdmin = async () => {
    try {
        const adminExists = await User.findOne({ role: 'admin' });
        
        if (!adminExists) {
            await User.create({
                username: 'admin',
                email: 'admin@blueprintinc.com',
                password: 'admin123',
                role: 'admin',
                firstName: 'Admin',
                lastName: 'User',
                isActive: true
            });
            
            console.log('Initial admin user created');
        }
    } catch (error) {
        console.error('Error creating initial admin:', error);
    }
};

/**
 * Change password
 */
exports.changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body;

        // Check if passwords match
        if (newPassword !== confirmPassword) {
            req.flash('error', 'New passwords do not match');
            return res.redirect('/admin/profile');
        }

        // Get user
        const user = await User.findById(req.user.id);

        // Verify current password
        if (!(await user.comparePassword(currentPassword))) {
            req.flash('error', 'Current password is incorrect');
            return res.redirect('/admin/profile');
        }

        // Update password
        user.password = newPassword;
        await user.save();

        req.flash('success', 'Password updated successfully');
        res.redirect('/admin/profile');
    } catch (error) {
        console.error('Change password error:', error);
        req.flash('error', 'Error changing password');
        res.redirect('/admin/profile');
    }
};

/**
 * Forgot password
 */
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });

        if (!user) {
            req.flash('error', 'No user found with that email address');
            return res.redirect('/admin/forgot-password');
        }

        // Generate password reset token
        const resetToken = jwt.sign(
            { id: user._id },
            process.env.JWT_RESET_SECRET,
            { expiresIn: '1h' }
        );

        // TODO: Send reset email
        // This should be implemented based on your email service provider
        
        req.flash('success', 'Password reset instructions sent to your email');
        res.redirect('/admin/login');
    } catch (error) {
        console.error('Forgot password error:', error);
        req.flash('error', 'Error processing password reset request');
        res.redirect('/admin/forgot-password');
    }
};

// controllers/authController.js
exports.getLoginPage = (req, res) => {
    console.log('Rendering login page');  // Debug log
    res.render('admin/login', {
        layout: false,  // Temporarily disable layout
        messages: req.flash(),
        locals: {
            title: 'Login | Admin',
            description: 'Login to BluPrintInc admin panel'
        }
    });
};

exports.login = async (req, res) => {
    console.log('Login attempt received:', req.body);  // Debug log
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            console.log('Missing credentials');  // Debug log
            req.flash('error', 'Please provide email and password');
            return res.redirect('/admin/login');
        }

        // Find user
        const user = await User.findOne({ email });
        console.log('User found:', !!user);  // Debug log

        if (!user) {
            console.log('No user found with email:', email);  // Debug log
            req.flash('error', 'Invalid credentials');
            return res.redirect('/admin/login');
        }

        // Check password
        const isMatch = await user.comparePassword(password);
        console.log('Password match:', isMatch);  // Debug log

        if (!isMatch) {
            console.log('Invalid password');  // Debug log
            req.flash('error', 'Invalid credentials');
            return res.redirect('/admin/login');
        }

        // Rest of your login logic...
    } catch (error) {
        console.error('Login error:', error);
        req.flash('error', 'An error occurred during login');
        res.redirect('/admin/login');
    }
};

// In authController.js
exports.getLoginPage = (req, res) => {
    // Make sure you're rendering the correct view
    res.render('admin/login', { 
      messages: req.flash() // If you're using flash messages
    });
  };

module.exports = exports;