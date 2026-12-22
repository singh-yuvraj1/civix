/**
 * Synthetic Field Worker Seeder for CIVIX
 * Generates 25 fictional demonstration workers across 5 municipal departments in Ludhiana.
 * Distinct passwords per worker (not shared).
 * Repeat-safe and idempotent.
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const Department = require('../models/Department');
const connectDB = require('../config/db');

const DEPARTMENTS_SPEC = [
  {
    code: 'RD',
    nameMatch: /Road/i,
    deptName: 'Roads & Infrastructure Department',
    specs: ['Pothole Repair', 'Road Resurfacing', 'Asphalt Patching', 'Footpath Repair', 'Divider Maintenance']
  },
  {
    code: 'WM',
    nameMatch: /Waste|Sanitation/i,
    deptName: 'Solid Waste Management & Sanitation',
    specs: ['Garbage Collection', 'Waste Compaction', 'Street Sweeping', 'Dump Yard Disposal', 'Sanitary Inspection']
  },
  {
    code: 'WS',
    nameMatch: /Water/i,
    deptName: 'Water Supply & Sewerage Board',
    specs: ['Water Leakage', 'Pipeline Joint Welding', 'Tubewell Operation', 'Water Pressure Testing', 'Valve Repair']
  },
  {
    code: 'EL',
    nameMatch: /Light|Electr/i,
    deptName: 'Street Lighting & Electrical Division',
    specs: ['Streetlight Repair', 'LED Pole Replacement', 'Cable Jointing', 'Feeder Box Maintenance', 'Electrical Surge Control']
  },
  {
    code: 'DR',
    nameMatch: /Drain/i,
    deptName: 'Stormwater Drainage & Flood Control',
    specs: ['Drainage De-silting', 'Sewer Maintenance', 'Manhole Cover Repair', 'Monsoon Waterlogging Pump', 'Underground Jetting']
  }
];

const LOCALITIES = [
  'Model Town',
  'Dugri',
  'Civil Lines',
  'Sarabha Nagar',
  'Shimlapuri',
  'Focal Point',
  'Haibowal',
  'BRS Nagar',
  'Industrial Area',
  'Pakhowal Road'
];

const WORKER_NAMES = [
  // 5 Road Maintenance
  { code: 'RD', idx: 1, name: 'Karanvir Singh (Demo Worker)', loc: 'Model Town' },
  { code: 'RD', idx: 2, name: 'Deepak Verma (Demo Worker)', loc: 'Sarabha Nagar' },
  { code: 'RD', idx: 3, name: 'Manjinder Singh (Demo Worker)', loc: 'Focal Point' },
  { code: 'RD', idx: 4, name: 'Suresh Kumar (Demo Worker)', loc: 'Dugri' },
  { code: 'RD', idx: 5, name: 'Balwant Rai (Demo Worker)', loc: 'Civil Lines' },

  // 5 Waste Management
  { code: 'WM', idx: 1, name: 'Ramesh Lal (Demo Worker)', loc: 'Pakhowal Road' },
  { code: 'WM', idx: 2, name: 'Kuldeep Gill (Demo Worker)', loc: 'Shimlapuri' },
  { code: 'WM', idx: 3, name: 'Harish Chander (Demo Worker)', loc: 'Haibowal' },
  { code: 'WM', idx: 4, name: 'Satnam Singh (Demo Worker)', loc: 'BRS Nagar' },
  { code: 'WM', idx: 5, name: 'Vinod Mehra (Demo Worker)', loc: 'Industrial Area' },

  // 5 Water Supply
  { code: 'WS', idx: 1, name: 'Taranjeet Singh (Demo Worker)', loc: 'Civil Lines' },
  { code: 'WS', idx: 2, name: 'Mohan Sharma (Demo Worker)', loc: 'Model Town' },
  { code: 'WS', idx: 3, name: 'Jagdish Kumar (Demo Worker)', loc: 'Dugri' },
  { code: 'WS', idx: 4, name: 'Amrik Singh (Demo Worker)', loc: 'Focal Point' },
  { code: 'WS', idx: 5, name: 'Sunil Dutt (Demo Worker)', loc: 'Shimlapuri' },

  // 5 Electricity
  { code: 'EL', idx: 1, name: 'Pardeep Kumar (Demo Worker)', loc: 'Sarabha Nagar' },
  { code: 'EL', idx: 2, name: 'Jaswant Singh (Demo Worker)', loc: 'Pakhowal Road' },
  { code: 'EL', idx: 3, name: 'Naresh Sharma (Demo Worker)', loc: 'BRS Nagar' },
  { code: 'EL', idx: 4, name: 'Rakesh Yadav (Demo Worker)', loc: 'Haibowal' },
  { code: 'EL', idx: 5, name: 'Avtar Singh (Demo Worker)', loc: 'Model Town' },

  // 5 Drainage
  { code: 'DR', idx: 1, name: 'Sukhwinder Singh (Demo Worker)', loc: 'Focal Point' },
  { code: 'DR', idx: 2, name: 'Vijay Kumar (Demo Worker)', loc: 'Shimlapuri' },
  { code: 'DR', idx: 3, name: 'Pritam Chand (Demo Worker)', loc: 'Industrial Area' },
  { code: 'DR', idx: 4, name: 'Balkar Singh (Demo Worker)', loc: 'Haibowal' },
  { code: 'DR', idx: 5, name: 'Rajinder Pal (Demo Worker)', loc: 'Civil Lines' }
];

async function seedWorkers() {
  try {
    console.log('[Worker Seeder] Connecting to database...');
    await connectDB();
    console.log('[Worker Seeder] Connected to database.');

    const departments = await Department.find();
    console.log(`[Worker Seeder] Found ${departments.length} departments.`);

    let createdCount = 0;
    let updatedCount = 0;

    for (const item of WORKER_NAMES) {
      const empId = `LMC-${item.code}-${String(item.idx).padStart(2, '0')}`;
      const email = `worker.${item.code.toLowerCase()}${String(item.idx).padStart(2, '0')}@civix.ludhiana.demo.gov.in`;
      const phone = `+91 98000 ${item.code === 'RD' ? '10' : item.code === 'WM' ? '20' : item.code === 'WS' ? '30' : item.code === 'EL' ? '40' : '50'}${String(item.idx).padStart(2, '0')}`;
      // Unique distinct password for each individual worker
      const password = `Tech#${item.code}${String(item.idx).padStart(2, '0')}!LMC`;

      const deptSpec = DEPARTMENTS_SPEC.find((d) => d.code === item.code);
      const specialization = deptSpec.specs[item.idx - 1] || 'General Maintenance';
      const matchedDept = departments.find((d) => deptSpec.nameMatch.test(d.name));

      let worker = await User.findOne({
        $or: [{ employeeId: empId }, { email: email.toLowerCase() }]
      });

      if (!worker) {
        worker = await User.create({
          name: item.name,
          email: email.toLowerCase(),
          phone,
          password,
          role: 'FIELD_WORKER',
          city: 'Ludhiana',
          address: `LMC Zone Depot, ${item.loc}, Ludhiana, Punjab, India`,
          employeeId: empId,
          department: matchedDept ? matchedDept._id : null,
          specialization,
          assignedCity: 'Ludhiana',
          workingArea: item.loc,
          availabilityStatus: item.idx === 2 ? 'On Assignment' : item.idx === 5 ? 'On Leave' : 'Available',
          mustChangePassword: false,
          isActive: true
        });

        if (matchedDept) {
          await Department.findByIdAndUpdate(matchedDept._id, {
            $addToSet: { assignedWorkers: worker._id }
          });
        }
        createdCount++;
      } else {
        worker.role = 'FIELD_WORKER';
        worker.employeeId = empId;
        worker.password = password;
        worker.specialization = specialization;
        worker.workingArea = item.loc;
        worker.assignedCity = 'Ludhiana';
        worker.isActive = true;
        if (matchedDept) {
          worker.department = matchedDept._id;
          await Department.findByIdAndUpdate(matchedDept._id, {
            $addToSet: { assignedWorkers: worker._id }
          });
        }
        await worker.save();
        updatedCount++;
      }
    }

    console.log(`[Worker Seeder] Completed: ${createdCount} created, ${updatedCount} updated.`);
    console.log('[Worker Seeder] All 25 demonstration field workers safely configured with distinct credentials.');
    process.exit(0);
  } catch (error) {
    console.error('[Worker Seeder] Error seeding workers:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  seedWorkers();
}

module.exports = seedWorkers;
