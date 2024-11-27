const express = require('express');
const { getPostsWithFeatured } = require('../controllers/postController');
const { getBlogPost } = require('../controllers/postController'); // Import the getBlogPost function

const router = express.Router();

// Route to get all blog posts with pagination and featured posts
router.get('/', async (req, res) => {
    try {
        const { featuredPosts, allPosts } = await getPostsWithFeatured();
        console.log('Total posts:', allPosts.length);
        console.log('Featured posts:', featuredPosts.length);

        // Implement pagination
        const page = parseInt(req.query.page) || 1;
        const limit = 10; // Number of posts per page
        const startIndex = (page - 1) * limit;
        const endIndex = page * limit;

        const paginatedPosts = allPosts.slice(startIndex, endIndex);
        console.log('Paginated posts:', paginatedPosts.length);

        const pagination = {
            currentPage: page,
            totalPages: Math.ceil(allPosts.length / limit),
            hasNextPage: endIndex < allPosts.length,
            hasPrevPage: startIndex > 0
        };

        res.render('index', { 
            featuredPosts: featuredPosts,
            posts: paginatedPosts,
            allPosts: allPosts, // Add this line
            pagination: pagination,
            totalPosts: allPosts.length
        });
    } catch (error) {
        console.error('Error in blog route:', error);
        res.status(500).render('error', { error });
    }
});

// Route to get a single blog post by slug
router.get('/:slug', getBlogPost); // Add this line

module.exports = router;
