/**
 * Force Reset Admin User
 * Deletes and recreates admin with force flag
 */

const mongoose = require('mongoose');
require('dotenv').config({ path: '.env' });

const User = require('../models/User');

const forceResetAdmin = async () => {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(
      process.env.MONGODB_URI || 'mongodb://localhost:27017/smart-care'
    );
    console.log('✅ MongoDB connected\n');

    // Step 1: Delete existing admin
    console.log('🗑️  Deleting existing admin user...');
    const deleteResult = await User.deleteOne({ email: 'admin@smartcare.com' });
    console.log(`   Deleted: ${deleteResult.deletedCount} user(s)\n`);

    // Step 2: Wait a moment for deletion to complete
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Step 3: Create new admin
    console.log('➕ Creating new admin user...');
    const adminUser = await User.create({
      email: 'admin@smartcare.com',
      password: 'Admin123!', // Plain password - will be hashed by pre-save middleware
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
    console.log(`   Email Verified: ${adminUser.isEmailVerified}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // Step 4: Verify the password by fetching and checking
    console.log('🔐 Verifying password...');
    const fetchedAdmin = await User.findByEmail('admin@smartcare.com').select(
      '+password'
    );
    const isPasswordValid = await fetchedAdmin.comparePassword('Admin123!');
    console.log(`   Password matches: ${isPasswordValid}\n`);

    if (isPasswordValid) {
      console.log(
        '✅ Password verification successful! Admin is ready to login.\n'
      );
    } else {
      console.log('❌ Password verification failed!\n');
    }

    await mongoose.disconnect();
    console.log('🔌 MongoDB disconnected');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.code === 11000) {
      console.error('   Duplicate key error - email already exists');
    }
    await mongoose.disconnect();
    process.exit(1);
  }
};

forceResetAdmin();
