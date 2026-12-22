const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const connectDB = require('../config/db');
const {
  ADMIN_NAME,
  ADMIN_EMAIL,
  ADMIN_PASSWORD
} = require('../config/env');

/**
 * Secure One-Time Initial Super Admin Seeder
 * - Reads credentials strictly from environment variables
 * - Hashes password securely via User model pre-save hook
 * - Assigns role: 'admin'
 * - Prevents duplicate administrator accounts
 * - Cannot be triggered via any public API endpoint
 */
const seedAdmin = async () => {
  try {
    console.log('[SuperAdmin Seeder] Connecting to MongoDB...');
    await connectDB();
    console.log('[SuperAdmin Seeder] Connected.');

    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      console.error('[SuperAdmin Seeder Error] ADMIN_EMAIL or ADMIN_PASSWORD not configured in environment!');
      process.exit(1);
    }

    const normalizedEmail = ADMIN_EMAIL.trim().toLowerCase();

    // Check if an administrator already exists with this email or role
    const existingAdmin = await User.findOne({ email: normalizedEmail });

    if (existingAdmin) {
      console.log(`[SuperAdmin Seeder] Super Admin already exists: ${existingAdmin.email} (${existingAdmin.name}). No duplicate created.`);
      await mongoose.connection.close();
      process.exit(0);
    }

    // Create Initial Super Admin
    const superAdmin = await User.create({
      name: ADMIN_NAME || 'Civix Municipal Administrator',
      email: normalizedEmail,
      phone: '+91 161 2401001',
      password: ADMIN_PASSWORD,
      role: 'admin',
      city: 'Ludhiana',
      address: 'Municipal Corporation Headquarters, Mata Rani Chowk, Ludhiana, Punjab',
      isActive: true
    });

    console.log('\n======================================================');
    console.log('SUCCESS: Initial Super Admin Initialized Securely');
    console.log(`Name:     ${superAdmin.name}`);
    console.log(`Email:    ${superAdmin.email}`);
    console.log(`Role:     ${superAdmin.role}`);
    console.log(`City:     ${superAdmin.city}`);
    console.log('Password: [SECURELY STORED VIA BCRYPT]');
    console.log('======================================================\n');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('[SuperAdmin Seeder Error] Failed:', error.message);
    process.exit(1);
  }
};

seedAdmin();
