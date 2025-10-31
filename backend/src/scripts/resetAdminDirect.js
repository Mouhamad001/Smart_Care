/**
 * Direct MongoDB Admin Reset
 * Uses direct MongoDB operations to reset admin
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '.env' });

const resetAdminDirect = async () => {
  try {
    console.log('🔌 Connecting to MongoDB...');
    const db = await mongoose.connect(
      process.env.MONGODB_URI || 'mongodb://localhost:27017/smart-care'
    );
    console.log('✅ MongoDB connected\n');

    const usersCollection = db.connection.collection('users');

    // Step 1: Find existing admin
    console.log('🔍 Checking for existing admin...');
    const existingAdmin = await usersCollection.findOne({
      email: 'admin@smartcare.com',
    });

    if (existingAdmin) {
      console.log(`   Found admin: ${existingAdmin._id}`);
      console.log(
        `   Current password hash: ${existingAdmin.password.substring(
          0,
          30
        )}...\n`
      );
    }

    // Step 2: Hash the password
    console.log('🔐 Hashing password...');
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash('Admin123!', salt);
    console.log(`   Hashed password: ${hashedPassword.substring(0, 30)}...\n`);

    // Step 3: Update or insert admin
    console.log('📝 Updating admin user in database...');
    const result = await usersCollection.updateOne(
      { email: 'admin@smartcare.com' },
      {
        $set: {
          email: 'admin@smartcare.com',
          password: hashedPassword,
          firstName: 'Admin',
          lastName: 'SmartCare',
          role: 'admin',
          phone: '+1-000-000-0000',
          isEmailVerified: true,
          isProfileComplete: true,
          isActive: true,
          updatedAt: new Date(),
        },
      },
      { upsert: true }
    );

    console.log(`   Modified: ${result.modifiedCount}`);
    console.log(`   Upserted: ${result.upsertedId ? 'Yes' : 'No'}\n`);

    // Step 4: Verify the update
    console.log('✅ Verifying update...');
    const updatedAdmin = await usersCollection.findOne({
      email: 'admin@smartcare.com',
    });
    console.log(`   Email: ${updatedAdmin.email}`);
    console.log(`   Role: ${updatedAdmin.role}`);
    console.log(`   Email Verified: ${updatedAdmin.isEmailVerified}`);
    console.log(`   Active: ${updatedAdmin.isActive}\n`);

    // Step 5: Test password match
    console.log('🧪 Testing password match...');
    const isMatch = await bcrypt.compare('Admin123!', updatedAdmin.password);
    console.log(`   Password matches: ${isMatch}\n`);

    if (isMatch) {
      console.log('✅ SUCCESS! Admin is ready to login.');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('Email: admin@smartcare.com');
      console.log('Password: Admin123!');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    } else {
      console.log('❌ Password test failed!\n');
    }

    await mongoose.disconnect();
    console.log('🔌 MongoDB disconnected');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    await mongoose.disconnect();
    process.exit(1);
  }
};

resetAdminDirect();
