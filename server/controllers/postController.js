const Post = require('../models/Post');

async function getPostsWithFeatured() {
    try {
        console.log('Starting posts fetch...');
        
        // Get all published posts
        const allPosts = await Post.find({ 
            status: 'published' 
        }).sort({ createdAt: -1 });
        
        console.log(`Total published posts found: ${allPosts.length}`);

        // Get featured posts
        const featuredPosts = allPosts.filter(post => post.featured);
        console.log(`Featured posts found: ${featuredPosts.length}`);

        // Process featured posts
        const processedFeaturedPosts = featuredPosts.map(post => ({
            title: post.title,
            slug: post.slug,
            coverImageUrl: post.coverImageUrl || getPostCoverImageUrl(post),
            excerpt: post.excerpt,
            author: post.author,
            createdAt: post.createdAt,
            readTime: post.readTime
        }));

        // Process all posts
        const processedPosts = allPosts.map(post => ({
            title: post.title,
            slug: post.slug,
            coverImageUrl: post.coverImageUrl || getPostCoverImageUrl(post),
            excerpt: post.excerpt,
            author: post.author,
            createdAt: post.createdAt,
            readTime: post.readTime,
            featured: post.featured
        }));

        console.log(`Processed ${processedPosts.length} posts`);
        return {
            featuredPosts: processedFeaturedPosts,
            allPosts: processedPosts
        };

    } catch (error) {
        console.error('Error in getPostsWithFeatured:', error);
        throw error;
    }
}

function getPostCoverImageUrl(post) {
    if (!post.coverImage) return '/Images/Cybersecurity/default-cover.png';
    
    if (typeof post.coverImage === 'string') {
        return post.coverImage;
    }
    
    return post.coverImage?.url || '/Images/Cybersecurity/default-cover.png';
}

// This function is no longer needed, but kept for reference
// function getCategoryIcon(categoryName) {
//     const icons = {
//         'Security Updates': 'bx-shield-quarter',
//         'Best Practices': 'bx-check-shield',
//         'Industry Insights': 'bx-trending-up',
//         'Tutorials': 'bx-book-open',
//         'News': 'bx-news',
//         'Analysis': 'bx-analyse'
//     };
//     return icons[categoryName] || 'bx-folder';
// }


// Then update your PostController.js
// controllers/PostController.js
exports.getBlogPost = async (req, res) => {
    try {
        const post = await Post.findOne({ 
            slug: req.params.slug,
            status: 'published'
        }).populate('author', 'name');

        if (!post) {
            return res.status(404).render('error', { 
                error: 'Post not found' 
            });
        }

        // Increment views
        post.views += 1;
        await post.save();

        // Render the post template
        res.render('post', { post });
    } catch (error) {
        console.error('Error fetching post:', error);
        res.status(500).render('error', { 
            error: 'Error loading post' 
        });
    }
};

module.exports = {
    getPostsWithFeatured
}