/**
 * Seed Script: Create Admin User
 * Usage: node src/scripts/seedAdmin.js
 */

const mongoose = require('mongoose');
require('dotenv').config({ path: '.env' });

// Import User model
const User = require('../models/User');

const seedAdmin = async () => {
  try {
    // Connect to MongoDB
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(
      process.env.MONGODB_URI || 'mongodb://localhost:27017/smart-care'
    );
    console.log('✅ MongoDB connected');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@smartcare.com' });

    if (existingAdmin) {
      console.log('⚠️  Admin user already exists, updating password...');
      console.log(`   Email: ${existingAdmin.email}`);
      console.log(`   Role: ${existingAdmin.role}`);

      // Update the admin with new password (will be hashed by pre-save middleware)
      existingAdmin.password = 'Admin123!';
      existingAdmin.isEmailVerified = true;
      existingAdmin.isProfileComplete = true;
      await existingAdmin.save();

      console.log('✅ Admin password updated successfully!');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log(`   Email: ${existingAdmin.email}`);
      console.log(`   Password: Admin123!`);
      console.log(`   Role: ${existingAdmin.role}`);
      console.log(`   ID: ${existingAdmin._id}`);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    } else {
      // Create admin user
      // Note: The User model's pre-save middleware will hash the password
      const adminUser = await User.create({
        email: 'admin@smartcare.com',
        password: 'Admin123!', // Plain password - will be hashed by model
        firstName: 'Admin',
        lastName: 'SmartCare',
        role: 'admin',
        phone: '+1-000-000-0000',
        isEmailVerified: true,
        isProfileComplete: true,
      });

      console.log('✅ Admin user created successfully!');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log(`   Email: ${adminUser.email}`);
      console.log(`   Password: Admin123!`);
      console.log(`   Role: ${adminUser.role}`);
      console.log(`   ID: ${adminUser._id}`);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    }

    // Disconnect from MongoDB
    await mongoose.disconnect();
    console.log('🔌 MongoDB disconnected');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.code === 11000) {
      console.error('   This email already exists in the database');
    }
    await mongoose.disconnect();
    process.exit(1);
  }
};

// Run the seed
seedAdmin();
