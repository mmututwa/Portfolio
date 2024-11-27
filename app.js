// app.js

require('dotenv').config();
const express = require('express');
const expressLayout = require('express-ejs-layouts');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const methodOverride = require('method-override');
const flash = require('connect-flash');
const connectDB = require('./server/config/db');
const Post = require('./server/models/Post');
// const { getPostsWithFeatured } = require('./server/controllers/postController');

// Import routes
const mainRoutes = require('./server/routes/main');
const adminRoutes = require('./server/routes/adminRoutes');
const categoryRoutes = require('./server/routes/categoryRoutes');
const authRoutes = require('./server/routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to DB
connectDB();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(methodOverride('_method'));

// Session Configuration
app.use(session({
    secret: process.env.SESSION_SECRET || 'keyboard cat',
    resave: false,
    saveUninitialized: true,
    store: MongoStore.create({
        mongoUrl: process.env.MONGODB_URI,
        ttl: 24 * 60 * 60 // Session TTL (1 day)
    }),
    cookie: {
        maxAge: 24 * 60 * 60 * 1000, // 1 day
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true
    }
}));

// Flash messages
app.use(flash());

// Static Files
app.use(express.static('public'));

// Global Variables Middleware
app.use((req, res, next) => {
    res.locals.messages = req.flash();
    res.locals.user = req.session.user || null;
    next();
});

// Templating Engine
app.use(expressLayout);
app.set('layout', './layouts/main');
app.set('view engine', 'ejs');

// Routes
app.use('/', mainRoutes);
app.use('/', adminRoutes);
app.use('/', categoryRoutes);
app.use('/', authRoutes);

// Home route
app.get('/', async (req, res) => {
    try {
        const { featuredPosts, allPosts } = await getPostsWithFeatured();
        
        const page = parseInt(req.query.page) || 1;
        const perPage = 10;
        const regularPosts = allPosts.filter(post => !post.featured);
        const totalPages = Math.ceil(regularPosts.length / perPage);
        const paginatedPosts = regularPosts.slice((page - 1) * perPage, page * perPage);

        const pagination = {
            currentPage: page,
            totalPages,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1,
            nextPage: page < totalPages ? page + 1 : null,
            prevPage: page > 1 ? page - 1 : null,
            totalPosts: regularPosts.length
        };

        res.render('index', {
            locals: {
                title: "BluPrintInc | Blog",
                description: "Cybersecurity Blog"
            },
            featuredPosts,
            posts: paginatedPosts,
            pagination,
            currentUrl: req.originalUrl,
            error: null
        });
    } catch (error) {
        console.error('Error in home route:', error);
        res.status(500).render('error', { error });
    }
});

// API Test Routes
app.get('/api/check-posts', async (req, res) => {
    try {
        const posts = await Post.find().lean();
        res.json({
            success: true,
            total: posts.length,
            posts: posts.map(post => ({
                title: post.title,
                featured: post.featured,
                status: post.status
            }))
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/check-featured-posts', async (req, res) => {
    try {
        const { featuredPosts } = await getPostsWithFeatured();
        res.json({
            success: true,
            total: featuredPosts.length,
            featuredPosts: featuredPosts
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Create initial admin user
const authController = require('./server/controllers/authController');
authController.createInitialAdmin();

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).render('index', {
        locals: {
            title: 'Error | BluPrintInc Blog',
            description: 'An error occurred'
        },
        error: {
            message: 'Something went wrong!',
            status: 500
        },
        featuredPosts: [],
        posts: [],
        pagination: {
            currentPage: 1,
            totalPages: 1,
            hasNextPage: false,
            hasPrevPage: false,
            nextPage: null,
            prevPage: null,
            totalPosts: 0
        }
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).render('index', {
        locals: {
            title: '404 | BluPrintInc Blog',
            description: 'Page not found'
        },
        error: {
            message: 'Page not found',
            status: 404
        },
        featuredPosts: [],
        posts: [],
        pagination: {
            currentPage: 1,
            totalPages: 1,
            hasNextPage: false,
            hasPrevPage: false,
            nextPage: null,
            prevPage: null,
            totalPosts: 0
        }
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`App Listening on Port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

// Error handlers
process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
    process.exit(1);
});

process.on('unhandledRejection', (err) => {
    console.error('Unhandled Rejection:', err);
    process.exit(1);
});

module.exports = app;