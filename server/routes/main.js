const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const { getPostsWithFeatured } = require('../controllers/postController');

// Debug route to check post status (unchanged)
router.get('/api/post-status', async (req, res) => {
    // ... (keep this route as is)
});

// Home route
router.get('/', async (req, res) => {
    try {
        const locals = {
            title: "BluPrintInc | Blog",
            description: "Cybersecurity Blog"
        };

        // Get posts with featured posts
        const { featuredPosts, allPosts } = await getPostsWithFeatured();

        console.log(`Found ${featuredPosts.length} featured posts`);
        console.log(`Total posts: ${allPosts.length}`);

        // Process featured posts
        const processedFeaturedPosts = featuredPosts.map((post, index) => ({
            ...post,
            excerpt: post.excerpt || (post.body ? `${post.body.substring(0, 150)}...` : ''),
            author: post.author || 'Anonymous',
            readTime: post.readTime || '5 min read',
            views: post.views || 0,
            coverImageUrl: post.coverImageUrl || `/Images/BlogImages/slide_${index + 1}.png`
        }));

        // Pagination for all posts
        const perPage = 10;
        const page = Math.max(1, parseInt(req.query.page || "1", 10));
        const totalPages = Math.ceil(allPosts.length / perPage);
        const currentPage = Math.min(page, totalPages);

        const paginatedPosts = allPosts
            .slice((currentPage - 1) * perPage, currentPage * perPage)
            .map(post => ({
                ...post,
                excerpt: post.excerpt || (post.body ? `${post.body.substring(0, 150)}...` : ''),
                author: post.author || 'Anonymous',
                readTime: post.readTime || '5 min read'
            }));

        const pagination = {
            currentPage,
            totalPages,
            hasNextPage: currentPage < totalPages,
            hasPrevPage: currentPage > 1,
            nextPage: currentPage < totalPages ? currentPage + 1 : null,
            prevPage: currentPage > 1 ? currentPage - 1 : null,
            totalPosts: allPosts.length
        };

        // Log final counts
        console.log({
            featuredPostsCount: processedFeaturedPosts.length,
            paginatedPostsCount: paginatedPosts.length,
            totalPostsCount: allPosts.length
        });

        res.render('index', {
            locals,
            featuredPosts: processedFeaturedPosts,
            posts: paginatedPosts,
            allPosts: allPosts,
            pagination,
            currentUrl: req.originalUrl,
            error: null
        });

    } catch (error) {
        console.error("Error retrieving posts:", error);
        res.render('index', {
            locals: {
                title: "BluPrintInc | Blog",
                description: "Cybersecurity Blog"
            },
            featuredPosts: [],
            posts: [],
            allPosts: [],
            pagination: {
                currentPage: 1,
                totalPages: 1,
                hasNextPage: false,
                hasPrevPage: false,
                nextPage: null,
                prevPage: null,
                totalPosts: 0
            },
            currentUrl: req.originalUrl,
            error: {
                message: "Sorry, we're experiencing technical difficulties. Please try again later.",
                status: 500
            }
        });
    }
});

// Test basic post fetching
router.get('/test/posts', async (req, res) => {
    try {
        const posts = await Post.find().lean();
        res.json({
            total: posts.length,
            posts: posts.map(post => ({
                title: post.title,
                slug: post.slug,
                status: post.status,
                id: post._id
            }))
        });
    } catch (error) {
        res.json({ error: error.message });
    }
});

// Test single post fetching
router.get('/test/post/:slug', async (req, res) => {
    try {
        const post = await Post.findOne({ slug: req.params.slug });
        res.json({
            found: !!post,
            slug: req.params.slug,
            post: post ? {
                title: post.title,
                body: post.body.substring(0, 100) + '...',
                status: post.status
            } : null
        });
    } catch (error) {
        res.json({ error: error.message });
    }
});

// Add this route to handle /blog/:slug
router.get('/blog/:slug', async (req, res) => {
    try {
        console.log('Accessing blog post with slug:', req.params.slug);
        
        const post = await Post.findOne({ 
            slug: req.params.slug,
            status: 'published'
        });

        if (!post) {
            console.log('Post not found for slug:', req.params.slug);
            return res.status(404).render('error', {
                locals: {
                    title: '404 | Post Not Found',
                    description: 'The requested post could not be found'
                },
                error: {
                    message: 'Post not found',
                    status: 404
                }
            });
        }

        // Increment views
        post.views += 1;
        await post.save();

        // Process the post data
        const processedPost = {
            ...post.toObject(),
            author: post.author || 'Anonymous',
            readTime: post.readTime || '5 min read',
            views: post.views || 0,
            coverImageUrl: post.coverImageUrl || '/Images/Cybersecurity/default-cover.png',
            tags: post.tags || []
        };

        // Render the post
        res.render('post', {
            locals: {
                title: `${post.title} | BluPrintInc Blog`,
                description: post.excerpt || post.title
            },
            post: processedPost,
            currentUrl: req.originalUrl
        });

    } catch (error) {
        console.error('Error fetching post:', error);
        res.status(500).render('error', {
            locals: {
                title: 'Error | BluPrintInc Blog',
                description: 'An error occurred'
            },
            error: {
                message: 'Error loading post',
                status: 500
            }
        });
    }
});

module.exports = router;