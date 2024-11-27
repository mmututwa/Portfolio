// models/Post.js
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const PostSchema = new Schema({
    title: {
        type: String,
        required: true
    },
    body: {
        type: String,
        required: true
    },
    featured: {
        type: Boolean,
        default: false
    },
    category: {
        type: String,
        required: true,
        enum: ['Security Updates', 'Best Practices', 'Industry Insights', 'Tutorials', 'News', 'Analysis']
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    },
    author: {
        type: String,
        required: true,
    },
    slug: {
        type: String,
        required: true,
        unique: true
    },
    tags: {
        type: [String],
        default: []
    },
    excerpt: {
        type: String,
        maxLength: 200
    },
    views: {
        type: Number,
        default: 0
    },
    comments: [
        {
            author: String,
            text: String,
            createdAt: {
                type: Date,
                default: Date.now
            }
        }
    ],
    status: {
        type: String,
        enum: ['draft', 'published', 'archived'],
        default: 'draft'
    },
    readTime: {
        type: Number
    },
    authorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Author'
    },
    // Modified coverImage to handle both string and object formats
    coverImage: {
        type: Schema.Types.Mixed,
        get: function(v) {
            if (typeof v === 'string') {
                return {
                    url: v,
                    alt: this.title || 'Blog post image'
                };
            }
            return v;
        },
        set: function(v) {
            if (typeof v === 'string') {
                return {
                    url: v,
                    alt: this.title || 'Blog post image'
                };
            }
            return v;
        },
        default: '/Images/Cybersecurity/default-cover.png'
    }
});

// Add a virtual for getting the cover image URL
PostSchema.virtual('coverImageUrl').get(function() {
    if (typeof this.coverImage === 'string') {
        return this.coverImage;
    }
    return this.coverImage?.url || '/Images/Cybersecurity/default-cover.png';
});

module.exports = mongoose.model('Post', PostSchema);