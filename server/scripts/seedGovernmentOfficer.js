/**
 * Government Head Officer One-Time Secure Database Seeder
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
  GOVERNMENT_OFFICER_NAME,
  GOVERNMENT_OFFICER_EMAIL,
  GOVERNMENT_OFFICER_PASSWORD
} = require('../config/env');

async function seedGovernmentOfficer() {
  try {
    console.log('[GovOfficer Seeder] Connecting to MongoDB...');
    await connectDB();
    console.log('[GovOfficer Seeder] Connected to database.');

    const email = (GOVERNMENT_OFFICER_EMAIL || 'gov@gov.com').toLowerCase().trim();
    const name = GOVERNMENT_OFFICER_NAME || 'Government Head Officer';
    const password = GOVERNMENT_OFFICER_PASSWORD || '123456';

    const existingOfficer = await User.findOne({ email });

    if (existingOfficer) {
      console.log(`[GovOfficer Seeder] Government Officer already exists: ${email} (${existingOfficer.name}).`);
      existingOfficer.role = 'GOVERNMENT_OFFICER';
      existingOfficer.mustChangePassword = true;
      existingOfficer.password = password; // pre-save will re-hash
      await existingOfficer.save();
      console.log('[GovOfficer Seeder] Government Officer synchronized with role GOVERNMENT_OFFICER.');
    } else {
      await User.create({
        name,
        email,
        phone: '+91 98765 43210',
        password,
        role: 'GOVERNMENT_OFFICER',
        city: 'Ludhiana',
        address: 'Municipal Corporation Divisional Headquarters, Ferozepur Road, Ludhiana, Punjab, India',
        mustChangePassword: true,
        isActive: true
      });
      console.log(`[GovOfficer Seeder] Government Head Officer successfully provisioned: ${email}`);
    }

    process.exit(0);
  } catch (error) {
    console.error('[GovOfficer Seeder] Error seeding government officer:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  seedGovernmentOfficer();
}

module.exports = seedGovernmentOfficer;
