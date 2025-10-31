/**
 * Delete Admin User Script
 * Usage: node src/scripts/deleteAdmin.js
 */

const mongoose = require('mongoose');
require('dotenv').config({ path: '.env' });

// Import User model
const User = require('../models/User');

const deleteAdmin = async () => {
  try {
    // Connect to MongoDB
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(
      process.env.MONGODB_URI || 'mongodb://localhost:27017/smart-care'
    );
    console.log('✅ MongoDB connected');

    // Delete admin user
    const result = await User.deleteOne({ email: 'admin@smartcare.com' });

    if (result.deletedCount > 0) {
      console.log('✅ Admin user deleted successfully!');
    } else {
      console.log('⚠️  No admin user found to delete');
    }

    // Disconnect from MongoDB
    await mongoose.disconnect();
    console.log('🔌 MongoDB disconnected');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    await mongoose.disconnect();
    process.exit(1);
  }
};

// Run the delete
deleteAdmin();
