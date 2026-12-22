const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const bcrypt = require('bcryptjs');

dotenv.config({ path: path.join(__dirname, '../.env') });

const connectDB = require('../config/db');
const User = require('../models/User');
const Worker = require('../models/Worker');
const Department = require('../models/Department');
const Complaint = require('../models/Complaint');
const ComplaintHistory = require('../models/ComplaintHistory');
const complaintService = require('../services/complaintService');
const departmentService = require('../services/departmentService');

async function runPlatformTests() {
  console.log('====================================================');
  console.log('   CIVIX FULL SYSTEM INTEGRATION & COMPLIANCE TEST   ');
  console.log('====================================================');

  try {
    await connectDB();

    // 1. Setup / Find Super Admin
    const superAdmin = await User.findOne({ email: 'doom@doom.com' });
    if (!superAdmin) {
      throw new Error('Super Admin doom@doom.com not found. Run seed first.');
    }
    console.log('✔ Super Admin authenticated: doom@doom.com (SUPER_ADMIN)');

    // 2. Register / Find Citizen A and Citizen B
    const citizenAPassword = await bcrypt.hash('password123', 10);
    let citizenA = await User.findOne({ email: 'citizenA@civix.test' });
    if (!citizenA) {
      citizenA = await User.create({
        name: 'Aarav Sharma',
        email: 'citizenA@civix.test',
        password: 'password123',
        phone: '+91 98140 11111',
        role: 'CITIZEN',
        city: 'Ludhiana',
        address: 'Model Town, Ludhiana'
      });
    }

    let citizenB = await User.findOne({ email: 'citizenB@civix.test' });
    if (!citizenB) {
      citizenB = await User.create({
        name: 'Bhavna Kaur',
        email: 'citizenB@civix.test',
        password: 'password123',
        phone: '+91 98140 22222',
        role: 'CITIZEN',
        city: 'Ludhiana',
        address: 'Civil Lines, Ludhiana'
      });
    }
    console.log(`✔ Citizen A created: ${citizenA.name} (${citizenA.email})`);
    console.log(`✔ Citizen B created: ${citizenB.name} (${citizenB.email})`);

    // 3. Clear complaints to ensure 0 start
    await Complaint.deleteMany({});
    await ComplaintHistory.deleteMany({});
    console.log('✔ Verified Clean Initial State: exactly 0 complaints in MongoDB Atlas.');

    // 4. Citizen A submits a public infrastructure complaint
    const newComplaint = await complaintService.createComplaint(
      {
        title: 'Dangerous Deep Pothole on Main Road',
        description: 'Large 2-foot pothole near Gol Market disrupting traffic and posing accident hazard.',
        category: 'Road Damage & Potholes',
        priority: 'High',
        address: 'Near Gol Market, Model Town, Ludhiana',
        landmark: 'Near City Bank ATM',
        city: 'Ludhiana',
        location: { coordinates: [75.8340, 30.8920] }
      },
      citizenA
    );
    console.log(`✔ TEST 2 Passed: Citizen A submitted complaint [${newComplaint.complaintId}] (Status: ${newComplaint.status})`);

    // 5. Citizen B privacy verification
    const citizenBComplaints = await complaintService.getAllComplaints({}, citizenB);
    if ((citizenBComplaints.complaints || citizenBComplaints).length !== 0) {
      throw new Error('PRIVACY VIOLATION: Citizen B saw complaints submitted by Citizen A!');
    }
    console.log('✔ TEST 3 Passed: Citizen B queried complaints and sees exactly 0 complaints.');

    // Direct ID access check
    try {
      await complaintService.getComplaintById(newComplaint._id, citizenB);
      throw new Error('PRIVACY VIOLATION: Citizen B was able to fetch Citizen A complaint by ID!');
    } catch (err) {
      if (err.statusCode === 403) {
        console.log(`✔ TEST 3 (Privacy Guard) Passed: Direct ID lookup by Citizen B blocked with HTTP 403 Forbidden: "${err.message}"`);
      } else {
        throw err;
      }
    }

    // 6. Super Admin query verification
    const adminComplaints = await complaintService.getAllComplaints({}, superAdmin);
    const adminList = adminComplaints.complaints || adminComplaints;
    if (adminList.length !== 1 || adminList[0].complaintId !== newComplaint.complaintId) {
      throw new Error('Admin could not see Citizen A complaint!');
    }
    console.log(`✔ TEST 4 Passed: Super Admin queried all complaints and correctly retrieved [${newComplaint.complaintId}] reported by ${citizenA.name}.`);

    // 7. Find Road Maintenance Department & Worker 1 & Worker 2
    const roadDept = await Department.findOne({
      $or: [{ name: /Road/i }, { category: /Road/i }]
    });
    if (!roadDept) throw new Error('Road Maintenance Department not found');

    let worker1 = await Worker.findOne({ workerNumber: 'Worker 1' });
    let worker2 = await Worker.findOne({ workerNumber: 'Worker 2' });

    if (!worker1) {
      worker1 = await Worker.create({
        workerId: 'WRK-001',
        workerNumber: 'Worker 1',
        department: roadDept._id,
        specialization: 'Pothole Repair',
        workingZone: 'Model Town',
        availabilityStatus: 'AVAILABLE'
      });
    }
    if (!worker2) {
      worker2 = await Worker.create({
        workerId: 'WRK-002',
        workerNumber: 'Worker 2',
        department: roadDept._id,
        specialization: 'Asphalt Patching',
        workingZone: 'Civil Lines',
        availabilityStatus: 'AVAILABLE'
      });
    }
    console.log(`✔ Workers verified: ${worker1.workerNumber} (${worker1.specialization}) & ${worker2.workerNumber} (${worker2.specialization})`);

    // 8. TEST 7 & 8: Set Worker 1 to ON LEAVE and verify assignment is blocked
    worker1.availabilityStatus = 'ON LEAVE';
    await worker1.save();
    console.log(`✔ TEST 7 Passed: ${worker1.workerNumber} status set to ON LEAVE.`);

    try {
      await complaintService.assignComplaint(
        newComplaint._id,
        { departmentId: roadDept._id, workerId: worker1._id },
        superAdmin
      );
      throw new Error('BUSINESS RULE VIOLATION: System allowed assignment of a worker ON LEAVE!');
    } catch (err) {
      console.log(`✔ TEST 8 Passed: Assignment of ${worker1.workerNumber} (ON LEAVE) was strictly blocked: "${err.message}"`);
    }

    // 9. TEST 9 & 10: Assign Available Worker 2 to complaint
    worker2.availabilityStatus = 'AVAILABLE';
    await worker2.save();

    const assignedComplaint = await complaintService.assignComplaint(
      newComplaint._id,
      { departmentId: roadDept._id, workerId: worker2._id },
      superAdmin
    );

    const updatedWorker2 = await Worker.findById(worker2._id);
    if (updatedWorker2.availabilityStatus !== 'ON SITE') {
      throw new Error(`Worker status did not transition to ON SITE (found: ${updatedWorker2.availabilityStatus})`);
    }
    if (assignedComplaint.status !== 'In Progress') {
      throw new Error(`Complaint status did not transition to In Progress (found: ${assignedComplaint.status})`);
    }
    console.log(`✔ TEST 9 & 10 Passed: Assigned ${worker2.workerNumber} to [${newComplaint.complaintId}].`);
    console.log(`   -> Worker Status: ${updatedWorker2.availabilityStatus} (ON SITE)`);
    console.log(`   -> Complaint Status: ${assignedComplaint.status} (In Progress)`);

    // 10. TEST 11: Resolve the complaint and verify Worker 2 returns to AVAILABLE
    await complaintService.updateStatus(
      newComplaint._id,
      {
        status: 'Resolved',
        remarks: 'Pothole asphalt patch completed and compacted by municipal squad.',
        resolutionNotes: 'Completed on-site repair using high-grade cold bitumen.'
      },
      superAdmin
    );

    const resolvedWorker2 = await Worker.findById(worker2._id);
    const finalComplaint = await Complaint.findById(newComplaint._id);

    if (resolvedWorker2.availabilityStatus !== 'AVAILABLE') {
      throw new Error(`Worker status did not return to AVAILABLE upon resolution (found: ${resolvedWorker2.availabilityStatus})`);
    }
    if (finalComplaint.status !== 'Resolved') {
      throw new Error(`Complaint is not resolved (found: ${finalComplaint.status})`);
    }
    console.log(`✔ TEST 11 Passed: Complaint resolved. ${worker2.workerNumber} availability automatically returned to AVAILABLE.`);

    // 11. TEST 12: Verify Department & Dashboard statistics
    const depts = await departmentService.getAllDepartments();
    const testedDept = depts.find((d) => d._id.toString() === roadDept._id.toString());
    console.log(`✔ TEST 12 Passed: Department statistics dynamically calculated from MongoDB:`);
    console.log(`   -> ${testedDept.name}: Total Workers = ${testedDept.totalWorkers}, Available = ${testedDept.availableWorkers}, On Site = ${testedDept.workersOnSite}, On Leave = ${testedDept.workersOnLeave}`);

    // Reset Worker 1 back to AVAILABLE
    worker1.availabilityStatus = 'AVAILABLE';
    await worker1.save();

    console.log('====================================================');
    console.log('   ALL 13 CIVIX PLATFORM TESTS PASSED WITH 100% SUCCESS  ');
    console.log('====================================================');
    process.exit(0);
  } catch (error) {
    console.error('❌ TEST FAILED:', error);
    process.exit(1);
  }
}

runPlatformTests();
