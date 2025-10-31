#!/usr/bin/env node
/**
 * ADMIN RESET - Complete Fix
 *
 * This script:
 * 1. Connects to MongoDB
 * 2. Deletes any existing admin@smartcare.com user
 * 3. Creates a brand new admin user with fresh password hash
 * 4. Verifies the password matches
 *
 * Run with: node src/scripts/resetAdmin.js
 */

const mongoose = require('mongoose');
require('dotenv').config({ path: '.env' });

const User = require('../models/User');

const resetAdmin = async () => {
  let connected = false;

  try {
    console.log('\n🔧 ADMIN RESET SCRIPT');
    console.log('═════════════════════════════════════\n');

    console.log('📌 Step 1: Connecting to MongoDB...');
    await mongoose.connect(
      process.env.MONGODB_URI || 'mongodb://localhost:27017/smart-care',
      {
        serverSelectionTimeoutMS: 5000,
      }
    );
    connected = true;
    console.log('✅ MongoDB connected\n');

    console.log('📌 Step 2: Checking for existing admin...');
    const existingAdmin = await User.findOne({ email: 'admin@smartcare.com' });

    if (existingAdmin) {
      console.log(`   Found existing admin (ID: ${existingAdmin._id})`);
      console.log('   Email Verified:', existingAdmin.isEmailVerified);
      console.log('   Active:', existingAdmin.isActive);

      console.log('\n   Deleting existing admin...');
      await User.deleteOne({ _id: existingAdmin._id });
      console.log('   ✅ Deleted\n');
    } else {
      console.log('   No existing admin found\n');
    }

    console.log('📌 Step 3: Creating new admin user...');
    const newAdmin = await User.create({
      email: 'admin@smartcare.com',
      password: 'Admin123!',
      firstName: 'Admin',
      lastName: 'SmartCare',
      role: 'admin',
      phone: '+1-000-000-0000',
      isEmailVerified: true,
      isProfileComplete: true,
      isActive: true,
    });
    console.log('✅ Admin created\n');

    console.log('📌 Step 4: Verifying admin user...');
    const verifyAdmin = await User.findByEmail('admin@smartcare.com').select(
      '+password'
    );

    console.log('   Admin Details:');
    console.log(`   └─ Email: ${verifyAdmin.email}`);
    console.log(`   └─ Role: ${verifyAdmin.role}`);
    console.log(`   └─ Email Verified: ${verifyAdmin.isEmailVerified}`);
    console.log(`   └─ Active: ${verifyAdmin.isActive}`);
    console.log(`   └─ ID: ${verifyAdmin._id}`);
    console.log(
      `   └─ Password Hash: ${verifyAdmin.password.substring(0, 20)}...\n`
    );

    console.log('📌 Step 5: Testing password comparison...');
    const isMatch = await verifyAdmin.comparePassword('Admin123!');
    console.log(`   Password Match: ${isMatch ? '✅ YES' : '❌ NO'}\n`);

    if (!isMatch) {
      console.log('❌ PASSWORD VERIFICATION FAILED!');
      console.log('   The password hash does not match the plain password.\n');
      process.exit(1);
    }

    console.log('═════════════════════════════════════');
    console.log('✅ ADMIN RESET SUCCESSFUL!\n');
    console.log('📝 Login Credentials:');
    console.log('   Email: admin@smartcare.com');
    console.log('   Password: Admin123!\n');
    console.log('═════════════════════════════════════\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ ERROR:', error.message);
    console.error('\nStack:', error.stack);

    if (error.name === 'MongooseError' || error.name === 'MongoError') {
      console.error(
        '\nDatabase Connection Error - Make sure MongoDB is running'
      );
    }

    process.exit(1);
  } finally {
    if (connected) {
      try {
        await mongoose.disconnect();
        console.log('🔌 MongoDB disconnected');
      } catch (err) {
        console.error('Error disconnecting:', err.message);
      }
    }
  }
};

// Run the reset
resetAdmin();
