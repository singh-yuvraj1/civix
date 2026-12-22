const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const connectDB = require('../config/db');
const Department = require('../models/Department');
const Worker = require('../models/Worker');
const Complaint = require('../models/Complaint');
const ComplaintHistory = require('../models/ComplaintHistory');
const User = require('../models/User');

const DEPARTMENTS = [
  {
    name: 'Road Maintenance Department',
    category: 'Road Damage & Potholes',
    description: 'Responsible for municipal road infrastructure, potholes, asphalt resurfacing, and footpath maintenance.',
    city: 'Ludhiana',
    contactEmail: 'roads@ludhiana.gov.in',
    contactPhone: '+91 161 2401234'
  },
  {
    name: 'Sanitation Department',
    category: 'Garbage Collection & Sanitation',
    description: 'Handles municipal solid waste management, daily garbage collection, street sweeping, and sanitary hygiene.',
    city: 'Ludhiana',
    contactEmail: 'sanitation@ludhiana.gov.in',
    contactPhone: '+91 161 2401235'
  },
  {
    name: 'Water Supply Department',
    category: 'Water Leakage & Supply',
    description: 'Oversees municipal water distribution networks, pipeline leakage repairs, tubewells, and potable water access.',
    city: 'Ludhiana',
    contactEmail: 'watersupply@ludhiana.gov.in',
    contactPhone: '+91 161 2401236'
  },
  {
    name: 'Electrical Maintenance Department',
    category: 'Streetlight & Electrical Issues',
    description: 'Maintains street lighting grids, electrical poles, cables, transformers, and public lighting safety.',
    city: 'Ludhiana',
    contactEmail: 'electrical@ludhiana.gov.in',
    contactPhone: '+91 161 2401237'
  },
  {
    name: 'Drainage Department',
    category: 'Drainage & Sewage Problems',
    description: 'Manages stormwater drainage channels, sewerage networks, manhole covers, and monsoon waterlogging control.',
    city: 'Ludhiana',
    contactEmail: 'drainage@ludhiana.gov.in',
    contactPhone: '+91 161 2401238'
  },
  {
    name: 'Public Infrastructure Department',
    category: 'Public Infrastructure Damage',
    description: 'Repairs damaged public property, footbridges, municipal buildings, parks, and civic community structures.',
    city: 'Ludhiana',
    contactEmail: 'infrastructure@ludhiana.gov.in',
    contactPhone: '+91 161 2401239'
  }
];

const INITIAL_WORKERS = [
  // Road Maintenance
  { num: 1, deptName: 'Road Maintenance Department', spec: 'Pothole Repair', zone: 'Model Town', status: 'AVAILABLE' },
  { num: 2, deptName: 'Road Maintenance Department', spec: 'Asphalt Patching', zone: 'Civil Lines', status: 'AVAILABLE' },
  { num: 3, deptName: 'Road Maintenance Department', spec: 'Footpath Repairs', zone: 'Dugri', status: 'ON LEAVE' },

  // Sanitation
  { num: 4, deptName: 'Sanitation Department', spec: 'Garbage Collection', zone: 'Sarabha Nagar', status: 'AVAILABLE' },
  { num: 5, deptName: 'Sanitation Department', spec: 'Street Cleaning', zone: 'Pakhowal Road', status: 'AVAILABLE' },
  { num: 6, deptName: 'Sanitation Department', spec: 'Waste Compaction', zone: 'Haibowal', status: 'AVAILABLE' },

  // Water Supply
  { num: 7, deptName: 'Water Supply Department', spec: 'Pipeline Leakage', zone: 'Focal Point', status: 'AVAILABLE' },
  { num: 8, deptName: 'Water Supply Department', spec: 'Valve & Joint Repair', zone: 'BRS Nagar', status: 'AVAILABLE' },

  // Electrical
  { num: 9, deptName: 'Electrical Maintenance Department', spec: 'Streetlight Repair', zone: 'Model Town', status: 'AVAILABLE' },
  { num: 10, deptName: 'Electrical Maintenance Department', spec: 'Pole & Wiring Maintenance', zone: 'Shimlapuri', status: 'AVAILABLE' },

  // Drainage
  { num: 11, deptName: 'Drainage Department', spec: 'Sewer & Drain De-silting', zone: 'Industrial Area', status: 'AVAILABLE' },
  { num: 12, deptName: 'Drainage Department', spec: 'Waterlogging Extraction', zone: 'Dugri', status: 'AVAILABLE' },

  // Infrastructure
  { num: 13, deptName: 'Public Infrastructure Department', spec: 'Public Structure Repairs', zone: 'Civil Lines', status: 'AVAILABLE' },
  { num: 14, deptName: 'Public Infrastructure Department', spec: 'Civic Facility Maintenance', zone: 'Sarabha Nagar', status: 'AVAILABLE' }
];

async function runWithRetry(fn, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (err) {
      if (i === retries - 1) throw err;
      console.warn(`[Retry ${i + 1}] Operation encountered ${err.message}. Retrying in 2 seconds...`);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}

async function initSystemState() {
  try {
    await connectDB();
    console.log('[Init] Connected to database.');

    // 1. Wipe out any dummy complaints: initially ZERO complaints
    await runWithRetry(async () => {
      const deletedComplaints = await Complaint.deleteMany({});
      const deletedHistories = await ComplaintHistory.deleteMany({});
      console.log(`[Init] Complaints cleared: ${deletedComplaints.deletedCount} removed (Now 0 complaints).`);
      console.log(`[Init] History cleared: ${deletedHistories.deletedCount} removed.`);
    });

    // 2. Synchronize departments
    const deptMap = {};
    for (const d of DEPARTMENTS) {
      await runWithRetry(async () => {
        let dept = await Department.findOne({
          $or: [{ name: d.name }, { category: d.category }]
        });

        if (!dept) {
          dept = await Department.create(d);
          console.log(`[Init] Created department: ${dept.name}`);
        } else {
          dept.name = d.name;
          dept.category = d.category;
          dept.description = d.description;
          dept.contactEmail = d.contactEmail;
          dept.contactPhone = d.contactPhone;
          dept.isActive = true;
          await dept.save();
          console.log(`[Init] Synchronized department: ${dept.name}`);
        }
        deptMap[d.name] = dept._id;
      });
    }

    // 3. Configure generic workers
    for (const w of INITIAL_WORKERS) {
      const deptId = deptMap[w.deptName];
      if (!deptId) continue;

      const workerNumber = `Worker ${w.num}`;
      const workerId = `WRK-${String(w.num).padStart(3, '0')}`;

      await runWithRetry(async () => {
        const existingWorker = await Worker.findOne({ workerNumber });
        if (!existingWorker) {
          await Worker.create({
            workerId,
            workerNumber,
            department: deptId,
            specialization: w.spec,
            contactNumber: `+91 98140 ${String(10000 + w.num).slice(1)}`,
            workingZone: w.zone,
            availabilityStatus: w.status,
            currentAssignment: null,
            isActive: true
          });
          console.log(`[Init] Created: ${workerNumber} (${w.deptName})`);
        } else {
          existingWorker.department = deptId;
          existingWorker.specialization = w.spec;
          existingWorker.workingZone = w.zone;
          existingWorker.availabilityStatus = w.status;
          existingWorker.currentAssignment = null;
          existingWorker.isActive = true;
          await existingWorker.save();
          console.log(`[Init] Synchronized: ${workerNumber}`);
        }
      });
    }

    console.log('[Init] System initialization complete. Initial state is clean with 0 complaints.');
    process.exit(0);
  } catch (err) {
    console.error('[Init Error]', err);
    process.exit(1);
  }
}

initSystemState();
