// models/Category.js

const mongoose = require('mongoose');
const slugify = require('slugify');

const Schema = mongoose.Schema;
const CategorySchema = new Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    slug: {
        type: String,
        unique: true,
        lowercase: true
    },
    description: {
        type: String,
        trim: true
    },
    parentCategory: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        default: null
    },
    featuredImage: {
        type: String
    },
    isActive: {
        type: Boolean,
        default: true
    },
    order: {
        type: Number,
        default: 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    },
    meta: {
        title: String,
        description: String,
        keywords: [String]
    }
});

// Generate slug before saving
CategorySchema.pre('save', function(next) {
    if (!this.isModified('name')) return next();
    
    this.slug = slugify(this.name, {
        lower: true,
        strict: true,
        remove: /[*+~.()'"!:@]/g
    });
    next();
});

// Get category with post count
CategorySchema.statics.withPostCount = async function() {
    const Post = mongoose.model('Post');
    const categories = await this.find();
    
    const categoriesWithCount = await Promise.all(categories.map(async (category) => {
        const count = await Post.countDocuments({ category: category._id });
        return {
            ...category.toObject(),
            postCount: count
        };
    }));
    
    return categoriesWithCount;
};

module.exports = mongoose.model('Category', CategorySchema);