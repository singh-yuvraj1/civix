/**
 * Synthetic Field Worker Seeder for CIVIX (Ludhiana Deployment)
 * Generates 25 realistic demonstration field workers across 5 municipal departments.
 * NOTE: All generated worker records are fictional demonstration data and safe for testing.
 * Script is repeat-safe and uses upsert logic on employeeId/email.
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const Department = require('../models/Department');
const { MONGO_URI } = require('../config/env');

const WORKER_DEPARTMENTS = [
  {
    nameMatch: /Road/i,
    deptName: 'Roads & Infrastructure Department',
    code: 'RD',
    specializations: ['Pothole Repair', 'Road Damage', 'Road Construction']
  },
  {
    nameMatch: /Waste|Sanitation/i,
    deptName: 'Solid Waste Management & Sanitation',
    code: 'WM',
    specializations: ['Garbage Collection', 'Waste Disposal', 'Public Cleanliness']
  },
  {
    nameMatch: /Water/i,
    deptName: 'Water Supply & Sewerage Board',
    code: 'WS',
    specializations: ['Water Leakage', 'Pipeline Maintenance', 'Water Supply Problems']
  },
  {
    nameMatch: /Light|Electr/i,
    deptName: 'Street Lighting & Electrical Division',
    code: 'EL',
    specializations: ['Streetlight Repair', 'Electrical Infrastructure']
  },
  {
    nameMatch: /Drain/i,
    deptName: 'Stormwater Drainage & Flood Control',
    code: 'DR',
    specializations: ['Drainage Blockage', 'Sewer Maintenance', 'Waterlogging']
  }
];

const LOCALITIES = [
  'Model Town',
  'Sarabha Nagar',
  'Civil Lines',
  'Dugri',
  'Focal Point',
  'Shimlapuri',
  'Pakhowal Road',
  'Haibowal',
  'BRS Nagar',
  'Industrial Area'
];

const WORKER_NAMES = [
  // Road Maintenance (5)
  { name: 'Karanvir Singh (Demo)', code: 'RD', idx: 1, locality: 'Model Town', status: 'Available', spec: 'Pothole Repair' },
  { name: 'Deepak Verma (Demo)', code: 'RD', idx: 2, locality: 'Sarabha Nagar', status: 'On Assignment', spec: 'Road Damage' },
  { name: 'Manjinder Singh (Demo)', code: 'RD', idx: 3, locality: 'Focal Point', status: 'Available', spec: 'Road Construction' },
  { name: 'Suresh Kumar (Demo)', code: 'RD', idx: 4, locality: 'Dugri', status: 'Available', spec: 'Pothole Repair' },
  { name: 'Balwant Rai (Demo)', code: 'RD', idx: 5, locality: 'Civil Lines', status: 'On Leave', spec: 'Road Damage' },

  // Waste Management (5)
  { name: 'Ramesh Lal (Demo)', code: 'WM', idx: 1, locality: 'Pakhowal Road', status: 'Available', spec: 'Garbage Collection' },
  { name: 'Kuldeep Gill (Demo)', code: 'WM', idx: 2, locality: 'Shimlapuri', status: 'On Assignment', spec: 'Waste Disposal' },
  { name: 'Harish Chander (Demo)', code: 'WM', idx: 3, locality: 'Haibowal', status: 'Available', spec: 'Public Cleanliness' },
  { name: 'Satnam Singh (Demo)', code: 'WM', idx: 4, locality: 'BRS Nagar', status: 'Available', spec: 'Garbage Collection' },
  { name: 'Vinod Mehra (Demo)', code: 'WM', idx: 5, locality: 'Industrial Area', status: 'Available', spec: 'Waste Disposal' },

  // Water Department (5)
  { name: 'Taranjeet Singh (Demo)', code: 'WS', idx: 1, locality: 'Civil Lines', status: 'Available', spec: 'Water Leakage' },
  { name: 'Mohan Sharma (Demo)', code: 'WS', idx: 2, locality: 'Model Town', status: 'On Assignment', spec: 'Pipeline Maintenance' },
  { name: 'Jagdish Kumar (Demo)', code: 'WS', idx: 3, locality: 'Dugri', status: 'Available', spec: 'Water Supply Problems' },
  { name: 'Amrik Singh (Demo)', code: 'WS', idx: 4, locality: 'Focal Point', status: 'Available', spec: 'Water Leakage' },
  { name: 'Sunil Dutt (Demo)', code: 'WS', idx: 5, locality: 'Shimlapuri', status: 'On Leave', spec: 'Pipeline Maintenance' },

  // Electrical Division (5)
  { name: 'Pardeep Kumar (Demo)', code: 'EL', idx: 1, locality: 'Sarabha Nagar', status: 'Available', spec: 'Streetlight Repair' },
  { name: 'Jaswant Singh (Demo)', code: 'EL', idx: 2, locality: 'Pakhowal Road', status: 'Available', spec: 'Electrical Infrastructure' },
  { name: 'Naresh Sharma (Demo)', code: 'EL', idx: 3, locality: 'BRS Nagar', status: 'On Assignment', spec: 'Streetlight Repair' },
  { name: 'Rakesh Yadav (Demo)', code: 'EL', idx: 4, locality: 'Haibowal', status: 'Available', spec: 'Streetlight Repair' },
  { name: 'Avtar Singh (Demo)', code: 'EL', idx: 5, locality: 'Model Town', status: 'Available', spec: 'Electrical Infrastructure' },

  // Drainage Division (5)
  { name: 'Sukhwinder Singh (Demo)', code: 'DR', idx: 1, locality: 'Focal Point', status: 'Available', spec: 'Drainage Blockage' },
  { name: 'Vijay Kumar (Demo)', code: 'DR', idx: 2, locality: 'Shimlapuri', status: 'Available', spec: 'Sewer Maintenance' },
  { name: 'Pritam Chand (Demo)', code: 'DR', idx: 3, locality: 'Industrial Area', status: 'On Assignment', spec: 'Waterlogging' },
  { name: 'Balkar Singh (Demo)', code: 'DR', idx: 4, locality: 'Haibowal', status: 'Available', spec: 'Drainage Blockage' },
  { name: 'Rajinder Pal (Demo)', code: 'DR', idx: 5, locality: 'Civil Lines', status: 'Available', spec: 'Sewer Maintenance' }
];

async function seedWorkers() {
  try {
    console.log('[Worker Seeder] Connecting to database...');
    await mongoose.connect(MONGO_URI);
    console.log('[Worker Seeder] Connected successfully.');

    // Fetch or ensure departments exist
    const departments = await Department.find();
    if (departments.length === 0) {
      console.warn('[Worker Seeder] No departments found. Please run seed.js first to create municipal departments.');
    }

    console.log(`[Worker Seeder] Processing ${WORKER_NAMES.length} synthetic demonstration field workers...`);

    let createdCount = 0;
    let updatedCount = 0;

    for (const item of WORKER_NAMES) {
      const empId = `LMC-${item.code}-${String(item.idx).padStart(2, '0')}`;
      const email = `worker.${item.code.toLowerCase()}${String(item.idx).padStart(2, '0')}@civix.ludhiana.demo.gov.in`;
      const phone = `+91 98000 ${item.code === 'RD' ? '10' : item.code === 'WM' ? '20' : item.code === 'WS' ? '30' : item.code === 'EL' ? '40' : '50'}${String(item.idx).padStart(2, '0')}`;

      // Find department
      const deptConfig = WORKER_DEPARTMENTS.find((d) => d.code === item.code);
      let matchedDept = departments.find((d) => deptConfig.nameMatch.test(d.name));

      let existingWorker = await User.findOne({
        $or: [{ employeeId: empId }, { email: email.toLowerCase() }]
      });

      if (!existingWorker) {
        existingWorker = await User.create({
          name: item.name,
          email: email.toLowerCase(),
          phone,
          password: 'CivixWorker@2026',
          role: 'field_worker',
          city: 'Ludhiana',
          address: `LMC Zone Depot, ${item.locality}, Ludhiana`,
          employeeId: empId,
          department: matchedDept ? matchedDept._id : null,
          specialization: item.spec,
          assignedCity: 'Ludhiana',
          workingArea: item.locality,
          availabilityStatus: item.status,
          joiningDate: new Date(2025, 0, 1 + item.idx),
          isActive: true
        });

        if (matchedDept) {
          await Department.findByIdAndUpdate(matchedDept._id, {
            $addToSet: { assignedWorkers: existingWorker._id }
          });
        }
        createdCount++;
      } else {
        // Update existing worker details to ensure synchronization
        existingWorker.employeeId = empId;
        existingWorker.specialization = item.spec;
        existingWorker.workingArea = item.locality;
        existingWorker.availabilityStatus = item.status;
        existingWorker.assignedCity = 'Ludhiana';
        if (matchedDept) {
          existingWorker.department = matchedDept._id;
          await Department.findByIdAndUpdate(matchedDept._id, {
            $addToSet: { assignedWorkers: existingWorker._id }
          });
        }
        await existingWorker.save();
        updatedCount++;
      }
    }

    console.log(`[Worker Seeder] Completed: ${createdCount} created, ${updatedCount} synchronized/updated.`);
    console.log('[Worker Seeder] All synthetic worker accounts are safely ready.');
    process.exit(0);
  } catch (err) {
    console.error('[Worker Seeder] Execution failed:', err);
    process.exit(1);
  }
}

if (require.main === module) {
  seedWorkers();
}

module.exports = seedWorkers;
