/**
 * Test Password Hashing
 * Verifies that bcrypt hashing works correctly
 */

const bcrypt = require('bcryptjs');

const testPasswordHashing = async () => {
  try {
    const plainPassword = 'Admin123!';

    // Simulate what the User model does
    console.log('🧪 Testing password hashing...\n');

    // Step 1: Generate salt and hash (what User model pre-save does)
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(plainPassword, salt);

    console.log('Original password:', plainPassword);
    console.log('Generated salt:', salt);
    console.log('Hashed password:', hashedPassword);
    console.log('');

    // Step 2: Test comparison
    const isMatch = await bcrypt.compare(plainPassword, hashedPassword);
    console.log('Password matches:', isMatch);
    console.log('');

    if (isMatch) {
      console.log('✅ Password hashing and comparison works correctly!');
    } else {
      console.log('❌ Password comparison failed!');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

testPasswordHashing();
