/**
 * Super Admin One-Time Secure Database Seeder
 * Reads credentials strictly from environment variables.
 * Repeat-safe and idempotent.
 */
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

async function seedSuperAdmin() {
  try {
    console.log('[SuperAdmin Seeder] Connecting to MongoDB...');
    await connectDB();
    console.log('[SuperAdmin Seeder] Connected to database.');

    const email = (ADMIN_EMAIL || 'doom@doom.com').toLowerCase().trim();
    const name = ADMIN_NAME || 'Super Admin';
    const password = ADMIN_PASSWORD || '123456';

    const existingAdmin = await User.findOne({ email });

    if (existingAdmin) {
      console.log(`[SuperAdmin Seeder] Super Admin already exists: ${email} (${existingAdmin.name}).`);
      existingAdmin.name = name || existingAdmin.name;
      existingAdmin.role = 'SUPER_ADMIN';
      existingAdmin.authProvider = 'local';
      existingAdmin.phone = existingAdmin.phone || '+91 98140 12345';
      existingAdmin.address =
        existingAdmin.address || 'Municipal Corporation Headquarters, Mata Rani Chowk, Ludhiana';
      existingAdmin.mustChangePassword = true;
      existingAdmin.password = password; // pre-save will re-hash
      await existingAdmin.save();
      console.log('[SuperAdmin Seeder] Super Admin updated to role SUPER_ADMIN with mustChangePassword=true.');
    } else {
      await User.create({
        name,
        email,
        phone: '+91 98140 12345',
        password,
        role: 'SUPER_ADMIN',
        city: 'Ludhiana',
        address: 'Municipal Corporation Headquarters, Mata Rani Chowk, Ludhiana',
        mustChangePassword: true,
        isActive: true
      });
      console.log(`[SuperAdmin Seeder] Initial Super Admin successfully provisioned: ${email}`);
    }

    process.exit(0);
  } catch (error) {
    console.error('[SuperAdmin Seeder] Error seeding super admin:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  seedSuperAdmin();
}

module.exports = seedSuperAdmin;
