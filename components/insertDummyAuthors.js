const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const Author = require('./author');
const authors = require('./dummyAuthors');

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');
    
    // Clear existing data
    await Author.deleteMany({});
    console.log('Cleared existing authors');
    
    // Insert new authors
    const result = await Author.insertMany(authors);
    console.log('Successfully inserted authors:');
    result.forEach(author => {
      console.log(`- ${author.name} (${author.role})`);
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      Object.keys(error.errors).forEach(key => {
        console.error(`Validation error for ${key}:`, error.errors[key].message);
      });
    } else {
      console.error('Error:', error.message);
    }
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
}

connectDB();