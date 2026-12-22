const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const Department = require('../models/Department');
const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');
const ComplaintHistory = require('../models/ComplaintHistory');
const connectDB = require('../config/db');

const seedData = async () => {
  try {
    console.log('[Seeder] Connecting to MongoDB...');
    await connectDB();
    console.log('[Seeder] Database connected successfully.');

    // Clear existing collections
    console.log('[Seeder] Clearing old records...');
    await Promise.all([
      User.deleteMany({}),
      Department.deleteMany({}),
      Complaint.deleteMany({}),
      Notification.deleteMany({}),
      ComplaintHistory.deleteMany({})
    ]);

    console.log('[Seeder] Creating users with hashed passwords...');

    // 1. Admin Account
    const admin = await User.create({
      name: 'Dr. Amarjit Singh',
      email: 'admin@civix.ludhiana.gov.in',
      phone: '+91 98140 12345',
      password: 'CivixAdmin@2026',
      role: 'admin',
      city: 'Ludhiana',
      address: 'Municipal Corporation Headquarters, Zone A, Mata Rani Chowk, Ludhiana',
      isActive: true
    });

    // 2. Department Officer Account
    const deptOfficer = await User.create({
      name: 'Er. Harpreet Kaur',
      email: 'dept.roads@civix.ludhiana.gov.in',
      phone: '+91 98765 43210',
      password: 'DeptOfficer@2026',
      role: 'department',
      city: 'Ludhiana',
      address: 'LMC Engineering Wing, Ferozepur Road, Ludhiana',
      isActive: true
    });

    // 3. Field Worker Account
    const fieldWorker = await User.create({
      name: 'Rajesh Kumar',
      email: 'worker.rajesh@civix.ludhiana.gov.in',
      phone: '+91 94172 67890',
      password: 'FieldWorker@2026',
      role: 'field_worker',
      city: 'Ludhiana',
      address: 'Zone D Field Office, Sarabha Nagar, Ludhiana',
      isActive: true
    });

    // 4. Field Worker 2
    const fieldWorker2 = await User.create({
      name: 'Sukhwinder Singh',
      email: 'worker.sukhwinder@civix.ludhiana.gov.in',
      phone: '+91 98555 11223',
      password: 'FieldWorker@2026',
      role: 'field_worker',
      city: 'Ludhiana',
      address: 'Zone B Field Office, Gill Road, Ludhiana',
      isActive: true
    });

    // 5. Citizen Account
    const citizen = await User.create({
      name: 'Gurpreet Singh',
      email: 'citizen.gurpreet@gmail.com',
      phone: '+91 98150 99887',
      password: 'CitizenPass@2026',
      role: 'citizen',
      city: 'Ludhiana',
      address: 'House #412, Model Town Ext., Ludhiana',
      isActive: true
    });

    // 6. Citizen 2
    const citizen2 = await User.create({
      name: 'Simran Sharma',
      email: 'simran.sharma@example.com',
      phone: '+91 97800 55443',
      password: 'CitizenPass@2026',
      role: 'citizen',
      city: 'Ludhiana',
      address: 'HIG Flat #22, BRS Nagar, Ludhiana',
      isActive: true
    });

    console.log('[Seeder] Users created successfully.');

    // Create Departments
    console.log('[Seeder] Creating Municipal Departments...');
    const departmentsData = [
      {
        name: 'Roads & Infrastructure Department',
        description:
          'Oversees construction, resurfacing, pothole remediation, and maintenance of civic roads, bridges, and footpaths in Ludhiana.',
        city: 'Ludhiana',
        contactEmail: 'dept.roads@civix.ludhiana.gov.in',
        contactPhone: '+91 161 2401234',
        assignedWorkers: [fieldWorker._id],
        isActive: true
      },
      {
        name: 'Solid Waste Management & Sanitation',
        description:
          'Responsible for door-to-door waste collection, street sweeping, dump yard management, and public hygiene.',
        city: 'Ludhiana',
        contactEmail: 'sanitation@lmc.gov.in',
        contactPhone: '+91 161 2405678',
        assignedWorkers: [fieldWorker2._id],
        isActive: true
      },
      {
        name: 'Water Supply & Sewerage Board',
        description:
          'Manages safe municipal drinking water distribution, tubewell operations, and underground sewer pipeline repairs.',
        city: 'Ludhiana',
        contactEmail: 'water.sewerage@lmc.gov.in',
        contactPhone: '+91 161 2409012',
        assignedWorkers: [],
        isActive: true
      },
      {
        name: 'Street Lighting & Electrical Division',
        description:
          'Maintenance of smart LED streetlights, high-mast lamps, power junctions, and illumination along public corridors.',
        city: 'Ludhiana',
        contactEmail: 'lighting@lmc.gov.in',
        contactPhone: '+91 161 2403456',
        assignedWorkers: [],
        isActive: true
      },
      {
        name: 'Storm Drainage & Flood Control',
        description:
          'Prevention of urban waterlogging, desilting of nullahs (Buddha Dariya corridors), and storm drainage maintenance.',
        city: 'Ludhiana',
        contactEmail: 'drainage@lmc.gov.in',
        contactPhone: '+91 161 2407890',
        assignedWorkers: [],
        isActive: true
      }
    ];

    const departments = await Department.insertMany(departmentsData);
    console.log(`[Seeder] ${departments.length} departments created successfully.`);

    // Sample complaints with full statusHistory and audit records
    console.log('[Seeder] Creating sample civic complaints for demonstration...');
    const complaintsData = [
      {
        complaintId: 'CVX-2026-A8921',
        title: 'Deep pothole cluster near Model Town Market round-about',
        description:
          'A series of dangerous deep potholes have formed on the main turn leading to Model Town Market. Two two-wheeler riders slipped yesterday in the rain. Immediate asphalt patch work needed.',
        category: 'Road Damage',
        location: {
          type: 'Point',
          coordinates: [75.8362, 30.8872] // Model Town Ludhiana
        },
        address: 'Near Gol Market, Model Town',
        landmark: 'Opposite Krishna Mandir Gate',
        city: 'Ludhiana',
        reportedBy: citizen._id,
        assignedDepartment: departments[0]._id,
        assignedWorker: fieldWorker._id,
        status: 'In Progress',
        priority: 'High',
        upvotes: 18,
        upvoters: [citizen2._id],
        resolutionNotes: 'Field inspection completed by Rajesh Kumar. Hot-mix patch scheduled for today.',
        statusHistory: [
          {
            previousStatus: null,
            newStatus: 'Submitted',
            updatedBy: citizen._id,
            updatedByName: citizen.name,
            updatedByRole: 'citizen',
            remarks: 'Complaint filed by citizen',
            timestamp: new Date(Date.now() - 36 * 60 * 60 * 1000)
          },
          {
            previousStatus: 'Submitted',
            newStatus: 'Under Review',
            updatedBy: admin._id,
            updatedByName: admin.name,
            updatedByRole: 'admin',
            remarks: 'Verified public hazard priority',
            timestamp: new Date(Date.now() - 30 * 60 * 60 * 1000)
          },
          {
            previousStatus: 'Under Review',
            newStatus: 'Assigned',
            updatedBy: admin._id,
            updatedByName: admin.name,
            updatedByRole: 'admin',
            remarks: 'Assigned to Roads & Infrastructure Division',
            timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000)
          },
          {
            previousStatus: 'Assigned',
            newStatus: 'In Progress',
            updatedBy: fieldWorker._id,
            updatedByName: fieldWorker.name,
            updatedByRole: 'field_worker',
            remarks: 'Repair team on site with asphalt roller',
            timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000)
          }
        ]
      },
      {
        complaintId: 'CVX-2026-B8922',
        title: 'Overflowing garbage container on Gill Road near ITI',
        description:
          'The secondary garbage collection point has not been cleared for 3 consecutive days. Waste is spilling onto the active traffic lane causing severe stench and stray cattle blockage.',
        category: 'Garbage Collection',
        location: {
          type: 'Point',
          coordinates: [75.8617, 30.8825] // Gill Road Ludhiana
        },
        address: 'Opposite Government ITI, Gill Road',
        landmark: 'Near Canal Crossing Bridge',
        city: 'Ludhiana',
        reportedBy: citizen._id,
        assignedDepartment: departments[1]._id,
        assignedWorker: fieldWorker2._id,
        status: 'Submitted',
        priority: 'Critical',
        upvotes: 34,
        upvoters: [citizen2._id],
        statusHistory: [
          {
            previousStatus: null,
            newStatus: 'Submitted',
            updatedBy: citizen._id,
            updatedByName: citizen.name,
            updatedByRole: 'citizen',
            remarks: 'Complaint submitted with photos',
            timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000)
          }
        ]
      },
      {
        complaintId: 'CVX-2026-C8923',
        title: 'Drinking water pipeline rupture outside BRS Nagar Block E',
        description:
          'Treated drinking water has been gushing out on the street for over 12 hours from a cracked underground pipe. Massive water wastage and low pressure in residential units.',
        category: 'Water Leakage',
        location: {
          type: 'Point',
          coordinates: [75.8087, 30.8927] // BRS Nagar Ludhiana
        },
        address: 'Street 4, Block E, Bhai Randhir Singh Nagar',
        landmark: 'Near Community Park',
        city: 'Ludhiana',
        reportedBy: citizen2._id,
        assignedDepartment: departments[2]._id,
        assignedWorker: null,
        status: 'Resolved',
        priority: 'High',
        upvotes: 12,
        resolutionNotes:
          'Pipeline valve isolated and 4-inch ductile iron collar clamp installed. Normal pressure restored.',
        statusHistory: [
          {
            previousStatus: null,
            newStatus: 'Submitted',
            updatedBy: citizen2._id,
            updatedByName: citizen2.name,
            updatedByRole: 'citizen',
            remarks: 'Citizen reported water leak',
            timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000)
          },
          {
            previousStatus: 'Submitted',
            newStatus: 'Assigned',
            updatedBy: admin._id,
            updatedByName: admin.name,
            updatedByRole: 'admin',
            remarks: 'Assigned to Water Board',
            timestamp: new Date(Date.now() - 36 * 60 * 60 * 1000)
          },
          {
            previousStatus: 'Assigned',
            newStatus: 'Resolved',
            updatedBy: deptOfficer._id,
            updatedByName: deptOfficer.name,
            updatedByRole: 'department',
            remarks: 'Water Board technician completed clamp sealing',
            timestamp: new Date(Date.now() - 10 * 60 * 60 * 1000)
          }
        ]
      },
      {
        complaintId: 'CVX-2026-D8924',
        title: 'Non-functional streetlights on Pakhowal Road flyover descent',
        description:
          'Five consecutive pole lights are completely dark along the newly opened Pakhowal road descent, leading to hazardous blind spots at night.',
        category: 'Streetlight Problems',
        location: {
          type: 'Point',
          coordinates: [75.8242, 30.8715] // Pakhowal Road Ludhiana
        },
        address: 'Pakhowal Road Flyover, Near Sidhwan Canal',
        landmark: 'Descent toward Phullanwal',
        city: 'Ludhiana',
        reportedBy: citizen._id,
        assignedDepartment: departments[3]._id,
        assignedWorker: null,
        status: 'Under Review',
        priority: 'Medium',
        upvotes: 7,
        statusHistory: [
          {
            previousStatus: null,
            newStatus: 'Submitted',
            updatedBy: citizen._id,
            updatedByName: citizen.name,
            updatedByRole: 'citizen',
            remarks: 'Reported dark flyover corridor',
            timestamp: new Date(Date.now() - 20 * 60 * 60 * 1000)
          },
          {
            previousStatus: 'Submitted',
            newStatus: 'Under Review',
            updatedBy: admin._id,
            updatedByName: admin.name,
            updatedByRole: 'admin',
            remarks: 'Checking division jurisdiction with Electrical branch',
            timestamp: new Date(Date.now() - 15 * 60 * 60 * 1000)
          }
        ]
      }
    ];

    const complaints = await Complaint.insertMany(complaintsData);
    console.log(`[Seeder] ${complaints.length} complaints created successfully.`);

    // Seed audit history documents
    for (const c of complaints) {
      for (const h of c.statusHistory) {
        await ComplaintHistory.create({
          complaint: c._id,
          previousStatus: h.previousStatus,
          newStatus: h.newStatus,
          updatedBy: h.updatedBy,
          updatedByName: h.updatedByName,
          updatedByRole: h.updatedByRole,
          remarks: h.remarks,
          createdAt: h.timestamp
        });
      }
    }

    // Seed sample in-app notifications
    console.log('[Seeder] Creating sample notifications...');
    await Notification.create([
      {
        recipient: citizen._id,
        sender: admin._id,
        complaint: complaints[0]._id,
        type: 'worker_assigned',
        title: 'Field Worker Dispatched',
        message: 'Rajesh Kumar has been dispatched to inspect your reported pothole cluster in Model Town.',
        link: `/complaints/${complaints[0]._id}`,
        isRead: false
      },
      {
        recipient: citizen._id,
        sender: citizen2._id,
        complaint: complaints[1]._id,
        type: 'complaint_upvoted',
        title: 'Citizen Supported Your Report',
        message: 'Simran Sharma upvoted your waste collection complaint on Gill Road.',
        link: `/complaints/${complaints[1]._id}`,
        isRead: false
      },
      {
        recipient: fieldWorker._id,
        sender: admin._id,
        complaint: complaints[0]._id,
        type: 'worker_assigned',
        title: 'New Incident Task Dispatched',
        message: 'You have been assigned to repair incident [CVX-2026-A8921] near Gol Market, Model Town.',
        link: `/dashboard/worker#tasks`,
        isRead: false
      },
      {
        recipient: admin._id,
        sender: citizen._id,
        complaint: complaints[1]._id,
        type: 'complaint_submitted',
        title: 'Critical Incident Reported',
        message: 'A Critical garbage overflow ticket [CVX-2026-B8922] has been submitted on Gill Road.',
        link: `/dashboard/admin#complaints`,
        isRead: false
      }
    ]);
    console.log('[Seeder] Notifications created successfully.');

    console.log('\n=============================================');
    console.log('CIVIX DATABASE SEEDING COMPLETED SUCCESSFULLY');
    console.log('=============================================');
    console.log('Demo Credentials for All 4 Roles:');
    console.log('1. ADMIN:');
    console.log('   Email:    admin@civix.ludhiana.gov.in');
    console.log('   Password: CivixAdmin@2026');
    console.log('2. DEPARTMENT OFFICER:');
    console.log('   Email:    dept.roads@civix.ludhiana.gov.in');
    console.log('   Password: DeptOfficer@2026');
    console.log('3. FIELD WORKER:');
    console.log('   Email:    worker.rajesh@civix.ludhiana.gov.in');
    console.log('   Password: FieldWorker@2026');
    console.log('4. CITIZEN:');
    console.log('   Email:    citizen.gurpreet@gmail.com');
    console.log('   Password: CitizenPass@2026');
    console.log('=============================================\n');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('[Seeder Error] Seeding failed:', error);
    process.exit(1);
  }
};

seedData();
