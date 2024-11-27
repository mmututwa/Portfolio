const mongoose = require('mongoose');

const authorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    match: [/.+@.+\..+/, 'Please enter a valid email address']
  },
  bio: {
    type: String,
    maxLength: 500,
    default: 'An author on the platform.'
  },
  profilePicture: {
    type: String,
    default: 'default-profile-pic-url.png'
  },
  socialLinks: {
    twitter: {
      type: String,
      validate: {
        validator: function(v) {
          return !v || /^https?:\/\/.*/.test(v);
        },
        message: 'Please enter a valid URL'
      }
    },
    linkedin: {
      type: String,
      validate: {
        validator: function(v) {
          return !v || /^https?:\/\/.*/.test(v);
        },
        message: 'Please enter a valid URL'
      }
    },
    website: {
      type: String,
      validate: {
        validator: function(v) {
          return !v || /^https?:\/\/.*/.test(v);
        },
        message: 'Please enter a valid URL'
      }
    }
  },
  joinedAt: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  },
  role: {
    type: String,
    enum: ['author', 'editor', 'admin'],
    default: 'author'
  }
});

const Author = mongoose.model('Author', authorSchema);
module.exports = Author;