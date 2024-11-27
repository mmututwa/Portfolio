// components/insertPosts.js
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const Post = require('../server/models/Post');
const posts = require('./insertDummyBlog'); // Changed from dummyPosts to insertDummyBlog

console.log('Current directory:', __dirname);
console.log('Looking for .env in:', path.resolve(__dirname, '../.env'));
console.log('MONGODB_URI:', process.env.MONGODB_URI ? 'Defined' : 'Not defined');

async function connectDB() {
   try {
       if (!process.env.MONGODB_URI) {
           throw new Error('MONGODB_URI is not defined in environment variables');
       }
       
       await mongoose.connect(process.env.MONGODB_URI);
       console.log('✅ Connected to MongoDB successfully');
       return true;
   } catch (err) {
       console.error('❌ Database connection error:', err.message);
       return false;
   }
}

async function insertPosts() {
   try {
       // Count existing posts
       const existingCount = await Post.countDocuments();
       console.log(`Found ${existingCount} existing posts`);

       // Clear existing posts
       if (existingCount > 0) {
           await Post.deleteMany({});
           console.log('✅ Cleared existing posts');
       }

       // Validate posts data
       if (!Array.isArray(posts) || posts.length === 0) {
           throw new Error('Invalid or empty posts data');
       }

       // Process posts data
       const processedPosts = posts.map(post => {
           // Process coverImage path
           let coverImage = post.coverImage;
           if (coverImage.startsWith('/public/')) {
               coverImage = coverImage.replace('/public/', '/');
           }

           // Calculate readTime if not provided
           const readTime = post.readTime || Math.ceil(post.body.split(' ').length / 200);

           // Process comments
           const comments = (post.comments || []).map(comment => ({
               author: comment.author,
               text: comment.text,
               createdAt: comment.createdAt || new Date()
           }));

           return {
               ...post,
               coverImage,
               readTime,
               comments,
               status: post.status || 'draft',
               views: post.views || 0,
               featured: post.featured || false,
               createdAt: post.createdAt || new Date(),
               updatedAt: post.updatedAt || new Date()
           };
       });

       // Insert processed posts
       const result = await Post.insertMany(processedPosts);
       console.log(`✅ Successfully inserted ${result.length} posts\n`);

       // Print detailed summary
       console.log('Posts Summary:');
       result.forEach((post, index) => {
           console.log(`\n${index + 1}. ${post.title}`);
           console.log(`   Category: ${post.category}`);
           console.log(`   Author: ${post.author}`);
           console.log(`   Status: ${post.status}`);
           console.log(`   Read Time: ${post.readTime} minutes`);
           console.log(`   Tags: ${post.tags.join(', ')}`);
           console.log(`   Featured: ${post.featured}`);
           console.log(`   Comments: ${post.comments.length}`);
           console.log(`   Created: ${post.createdAt.toLocaleDateString()}`);
       });

       return result;
   } catch (error) {
       if (error.name === 'ValidationError') {
           console.error('❌ Validation Error:', error.message);
           Object.keys(error.errors).forEach(key => {
               console.error(`Field "${key}":`, error.errors[key].message);
           });
       } else if (error.code === 11000) {
           console.error('❌ Duplicate Key Error:', error.message);
           console.error('Duplicate field:', Object.keys(error.keyPattern)[0]);
       } else {
           console.error('❌ Error inserting posts:', error.message);
       }
       throw error;
   }
}

async function main() {
   try {
       const isConnected = await connectDB();
       if (!isConnected) {
           throw new Error('Failed to connect to database');
       }

       const result = await insertPosts();
       console.log('\n✅ Data insertion completed successfully');
       console.log(`Total posts inserted: ${result.length}`);
   } catch (error) {
       console.error('\n❌ Script execution failed:', error.message);
       process.exitCode = 1;
   } finally {
       if (mongoose.connection.readyState !== 0) {
           await mongoose.connection.close();
           console.log('📌 Database connection closed');
       }
       process.exit();
   }
}

// Handle process termination
process.on('SIGINT', async () => {
   try {
       await mongoose.connection.close();
       console.log('\n📌 Database connection closed through app termination');
       process.exit(0);
   } catch (err) {
       console.error('\n❌ Error during cleanup:', err);
       process.exit(1);
   }
});

// Start the script
main();