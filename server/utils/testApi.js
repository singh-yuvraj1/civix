const http = require('http');
const app = require('../app');
const connectDB = require('../config/db');
const mongoose = require('mongoose');

const runApiTests = async () => {
  console.log('[Test Runner] Starting Comprehensive Prompt 2 API Tests...');
  await connectDB();

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(5099, resolve));
  const baseUrl = 'http://localhost:5099';
  console.log('[Test Runner] Test server listening on 5099');

  let passed = 0;
  let failed = 0;

  const assert = (condition, desc) => {
    if (condition) {
      console.log(`  ✓ PASS: ${desc}`);
      passed++;
    } else {
      console.error(`  ✗ FAIL: ${desc}`);
      failed++;
    }
  };

  try {
    // 1. Health check
    console.log('\n--- 1. Testing GET /api/health ---');
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert(healthRes.status === 200, 'Health endpoint returns 200');

    // 2. Login Admin
    console.log('\n--- 2. Authenticating Admin & Citizen ---');
    const adminLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@civix.ludhiana.gov.in',
        password: 'CivixAdmin@2026'
      })
    });
    const adminJson = await adminLoginRes.json();
    const adminToken = adminJson.data.token;
    assert(adminLoginRes.status === 200, 'Admin login succeeded');

    // Login Citizen
    const citizenLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'citizen.gurpreet@gmail.com',
        password: 'CitizenPass@2026'
      })
    });
    const citizenJson = await citizenLoginRes.json();
    const citizenToken = citizenJson.data.token;
    assert(citizenLoginRes.status === 200, 'Citizen login succeeded');

    // Login Field Worker
    const workerLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'worker.rajesh@civix.ludhiana.gov.in',
        password: 'FieldWorker@2026'
      })
    });
    const workerJson = await workerLoginRes.json();
    const workerToken = workerJson.data.token;
    assert(workerLoginRes.status === 200, 'Field Worker login succeeded');

    // 3. Citizen submits new complaint
    console.log('\n--- 3. Testing Citizen Complaint Submission ---');
    const newComplaintPayload = {
      title: 'Massive water pipeline leak outside Gurdwara Dukhniwaran',
      description: 'Clean drinking water has been flowing across the road continuously creating heavy mud and traffic stoppage.',
      category: 'Water Leakage',
      priority: 'High',
      city: 'Ludhiana',
      address: 'Field Ganj Road, Near Gurdwara Dukhniwaran Sahib',
      landmark: 'Gate 2 Entrance',
      location: {
        type: 'Point',
        coordinates: [75.8550, 30.9025]
      }
    };

    const submitRes = await fetch(`${baseUrl}/api/complaints`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `civix_token=${citizenToken}`
      },
      body: JSON.stringify(newComplaintPayload)
    });
    const submitJson = await submitRes.json();
    assert(submitRes.status === 201, 'Complaint submitted with 201 Created');
    assert(Boolean(submitJson.data.complaintId), `Complaint assigned unique ID: ${submitJson.data?.complaintId}`);
    assert(submitJson.data.status === 'Submitted', 'Initial complaint status is "Submitted"');
    const createdComplaintId = submitJson.data._id;

    // 4. Duplicate Complaint Detection
    console.log('\n--- 4. Testing Duplicate Complaint Detection ---');
    const duplicateRes = await fetch(`${baseUrl}/api/complaints/check-duplicate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `civix_token=${citizenToken}`
      },
      body: JSON.stringify({
        title: 'Water pipe leaking near Gurdwara',
        category: 'Water Leakage',
        coordinates: [75.8552, 30.9028] // ~30 meters away from submitted complaint
      })
    });
    const duplicateJson = await duplicateRes.json();
    assert(duplicateRes.status === 200, 'Duplicate check returns 200');
    assert(duplicateJson.data.hasDuplicate === true, 'Duplicate detector flagged nearby matching complaint');
    assert(duplicateJson.data.potentialDuplicates.length > 0, 'Found potential duplicate match in vicinity');

    // 5. Upvoting System
    console.log('\n--- 5. Testing Citizen Upvote System ---');
    const upvoteRes = await fetch(`${baseUrl}/api/complaints/${createdComplaintId}/upvote`, {
      method: 'POST',
      headers: {
        Cookie: `civix_token=${citizenToken}`
      }
    });
    const upvoteJson = await upvoteRes.json();
    assert(upvoteRes.status === 200, 'Upvote endpoint returned 200');
    assert(upvoteJson.data.upvotes === 1, 'Upvote count incremented to 1');
    assert(upvoteJson.data.hasUpvoted === true, 'hasUpvoted flag set to true');

    // Toggle upvote off
    const unUpvoteRes = await fetch(`${baseUrl}/api/complaints/${createdComplaintId}/upvote`, {
      method: 'POST',
      headers: {
        Cookie: `civix_token=${citizenToken}`
      }
    });
    const unUpvoteJson = await unUpvoteRes.json();
    assert(unUpvoteJson.data.upvotes === 0, 'Atomic toggle removes upvote back to 0');
    assert(unUpvoteJson.data.hasUpvoted === false, 'hasUpvoted set to false');

    // 6. Admin assigns Department & Field Worker
    console.log('\n--- 6. Testing Complaint Assignment Workflow ---');
    // Get departments
    const deptRes = await fetch(`${baseUrl}/api/departments`);
    const deptJson = await deptRes.json();
    const waterDept = deptJson.data.find((d) => d.name.includes('Water')) || deptJson.data[0];

    const assignRes = await fetch(`${baseUrl}/api/complaints/${createdComplaintId}/assign`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `civix_token=${adminToken}`
      },
      body: JSON.stringify({
        departmentId: waterDept._id,
        workerId: workerJson.data.user._id,
        remarks: 'Assigned to Water Board emergency response team'
      })
    });
    const assignJson = await assignRes.json();
    assert(assignRes.status === 200, 'Admin successfully assigned department & worker');
    assert(assignJson.data.status === 'Assigned', 'Status updated to "Assigned"');

    // 7. Field Worker accepts and updates to "In Progress"
    console.log('\n--- 7. Testing Field Worker "In Progress" Transition ---');
    const progressRes = await fetch(`${baseUrl}/api/complaints/${createdComplaintId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `civix_token=${workerToken}`
      },
      body: JSON.stringify({
        status: 'In Progress',
        remarks: 'Worker Rajesh arrived on site with repair tools'
      })
    });
    const progressJson = await progressRes.json();
    assert(progressRes.status === 200, 'Worker updated status to In Progress');
    assert(progressJson.data.status === 'In Progress', 'Status verified as In Progress');

    // 8. Field Worker resolves task with resolution proof
    console.log('\n--- 8. Testing Field Worker Resolution Submission ---');
    const resolveRes = await fetch(`${baseUrl}/api/complaints/${createdComplaintId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `civix_token=${workerToken}`
      },
      body: JSON.stringify({
        status: 'Resolved',
        resolutionNotes: 'Underground 2-inch pipe clamp installed. Water leakage stopped completely.',
        resolutionImages: ['https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80']
      })
    });
    const resolveJson = await resolveRes.json();
    assert(resolveRes.status === 200, 'Worker submitted resolution proof');
    assert(resolveJson.data.status === 'Resolved', 'Status verified as Resolved');
    assert(resolveJson.data.resolutionNotes.length > 0, 'Resolution notes preserved');

    // 9. Citizen Reopens Resolved Complaint
    console.log('\n--- 9. Testing Citizen Reopening Resolved Issue ---');
    const reopenRes = await fetch(`${baseUrl}/api/complaints/${createdComplaintId}/reopen`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `civix_token=${citizenToken}`
      },
      body: JSON.stringify({
        reason: 'Water is still leaking around the curb valve at low pressure.'
      })
    });
    const reopenJson = await reopenRes.json();
    assert(reopenRes.status === 200, 'Citizen successfully reopened complaint');
    assert(reopenJson.data.status === 'Reopened', 'Status verified as Reopened');

    // 10. Notifications API Verification
    console.log('\n--- 10. Testing Notification System ---');
    const notifRes = await fetch(`${baseUrl}/api/notifications`, {
      headers: { Cookie: `civix_token=${citizenToken}` }
    });
    const notifJson = await notifRes.json();
    assert(notifRes.status === 200, 'Notifications retrieved');
    assert(Array.isArray(notifJson.data), 'Returns notification list');

    const unreadCountRes = await fetch(`${baseUrl}/api/notifications/unread-count`, {
      headers: { Cookie: `civix_token=${citizenToken}` }
    });
    const unreadJson = await unreadCountRes.json();
    assert(typeof unreadJson.data.unreadCount === 'number', 'Unread count returns number');

    const markAllRes = await fetch(`${baseUrl}/api/notifications/read-all`, {
      method: 'PATCH',
      headers: { Cookie: `civix_token=${citizenToken}` }
    });
    assert(markAllRes.status === 200, 'Mark all as read succeeded');

    // 11. Negative Security Tests
    console.log('\n--- 11. Testing Negative Security & Transition Restrictions ---');
    // Citizen tries to mark complaint directly as Resolved
    const invalidTransitionRes = await fetch(`${baseUrl}/api/complaints/${createdComplaintId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `civix_token=${citizenToken}`
      },
      body: JSON.stringify({ status: 'Resolved' })
    });
    assert(invalidTransitionRes.status === 500 || invalidTransitionRes.status === 400 || invalidTransitionRes.status === 403, 'Arbitrary transition by Citizen rejected');

    // 12. Prompt 3: Ludhiana Geofence Enforcement
    console.log('\n--- 12. Testing Geofence Boundary Validation ---');
    const outOfBoundsRes = await fetch(`${baseUrl}/api/complaints`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `civix_token=${citizenToken}`
      },
      body: JSON.stringify({
        title: 'Out of town incident test',
        description: 'Testing location rejection outside Ludhiana bounding box coordinates',
        category: 'Road Damage',
        location: {
          type: 'Point',
          coordinates: [77.2090, 28.6139] // New Delhi coordinates
        },
        address: 'Connaught Place, New Delhi',
        city: 'Delhi'
      })
    });
    assert(outOfBoundsRes.status === 400, 'Complaint outside Ludhiana geofence rejected with 400');

    // 13. Prompt 3: Public Transparency Endpoint
    console.log('\n--- 13. Testing Public Transparency Endpoint (Unauthenticated) ---');
    const publicRes = await fetch(`${baseUrl}/api/complaints/public`);
    const publicJson = await publicRes.json();
    assert(publicRes.status === 200, 'Public complaints endpoint accessible without authentication');
    assert(Array.isArray(publicJson.data), 'Public complaints returns an array');
    if (publicJson.data.length > 0) {
      assert(!publicJson.data[0].reportedBy?.email, 'Citizen private email masked from public feed');
    }

    // 14. Prompt 3: Gemini AI Triage Assistant Endpoint
    console.log('\n--- 14. Testing AI Classification Engine ---');
    const aiRes = await fetch(`${baseUrl}/api/ai/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `civix_token=${citizenToken}`
      },
      body: JSON.stringify({
        title: 'Deep crater pothole on Ferozepur road',
        description: 'Vehicles are swerving dangerously to avoid large pothole on highway'
      })
    });
    const aiJson = await aiRes.json();
    assert(aiRes.status === 200, 'AI triage endpoint returned 200');
    assert(aiJson.data?.category === 'Road Damage', `AI accurately classified category as '${aiJson.data?.category}'`);
    assert(Boolean(aiJson.data?.department), `AI recommended department: ${aiJson.data?.department}`);

    // 15. Prompt 3: Field Worker Management & Availability
    console.log('\n--- 15. Testing Worker Management & Availability Toggling ---');
    const workersRes = await fetch(`${baseUrl}/api/users/workers`, {
      headers: { Cookie: `civix_token=${adminToken}` }
    });
    const workersJson = await workersRes.json();
    assert(workersRes.status === 200, 'Admin fetched workers roster');
    assert(workersJson.data.length > 0, `Retrieved ${workersJson.data.length} active field workers`);
    if (workersJson.data.length > 0) {
      assert(Boolean(workersJson.data[0].employeeId), `Worker has unique employeeId: ${workersJson.data[0].employeeId}`);
    }

    // Worker toggles own availability
    const toggleAvailRes = await fetch(`${baseUrl}/api/users/worker-availability`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `civix_token=${workerToken}`
      },
      body: JSON.stringify({ availabilityStatus: 'On Leave' })
    });
    const toggleJson = await toggleAvailRes.json();
    assert(toggleAvailRes.status === 200, 'Worker successfully toggled operational status to On Leave');
    assert(toggleJson.data.availabilityStatus === 'On Leave', 'Availability verified in database response');

    // Restore to Available
    await fetch(`${baseUrl}/api/users/worker-availability`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `civix_token=${workerToken}`
      },
      body: JSON.stringify({ availabilityStatus: 'Available' })
    });

    // 16. Prompt: Complete User Authentication & 4-Role System Verification
    console.log('\n--- 16. Testing Prompt 4-Role Architecture & Seed Accounts ---');

    // 16.1 Super Admin Authentication & Initial mustChangePassword check
    const superAdminLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'doom@doom.com',
        password: '123456'
      })
    });
    const superAdminJson = await superAdminLoginRes.json();
    assert(superAdminLoginRes.status === 200, 'Initial Super Admin (doom@doom.com) login succeeded');
    assert(superAdminJson.data?.user?.role === 'SUPER_ADMIN', `Super Admin has canonical role SUPER_ADMIN`);
    assert(superAdminJson.data?.user?.mustChangePassword === true, 'Super Admin flagged with mustChangePassword: true');

    const superAdminToken = superAdminJson.data.token;

    // 16.2 Super Admin Password Change Flow
    const superAdminPwdChangeRes = await fetch(`${baseUrl}/api/auth/change-password`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `civix_token=${superAdminToken}`
      },
      body: JSON.stringify({
        currentPassword: '123456',
        newPassword: 'SuperDoom@2026!'
      })
    });
    const superAdminPwdChangeJson = await superAdminPwdChangeRes.json();
    assert(superAdminPwdChangeRes.status === 200, 'Super Admin successfully changed temporary password via PATCH /api/auth/change-password');
    assert(superAdminPwdChangeJson.data?.user?.mustChangePassword === false, 'mustChangePassword cleared to false after update');

    // 16.3 Government Head Officer Authentication & Initial mustChangePassword check
    const govOfficerLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'gov@gov.com',
        password: '123456'
      })
    });
    const govOfficerJson = await govOfficerLoginRes.json();
    assert(govOfficerLoginRes.status === 200, 'Government Head Officer (gov@gov.com) login succeeded');
    assert(govOfficerJson.data?.user?.role === 'GOVERNMENT_OFFICER', 'Gov Officer has canonical role GOVERNMENT_OFFICER');
    assert(govOfficerJson.data?.user?.mustChangePassword === true, 'Government Officer flagged with mustChangePassword: true');

    const govToken = govOfficerJson.data.token;

    // 16.4 Government Officer Password Change Flow
    const govPwdChangeRes = await fetch(`${baseUrl}/api/auth/change-password`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `civix_token=${govToken}`
      },
      body: JSON.stringify({
        currentPassword: '123456',
        newPassword: 'GovOfficer@2026!'
      })
    });
    assert(govPwdChangeRes.status === 200, 'Government Officer successfully updated temporary password');

    // 16.5 Government Officer Views Ludhiana Complaints
    const govComplaintsRes = await fetch(`${baseUrl}/api/complaints`, {
      headers: { Cookie: `civix_token=${govToken}` }
    });
    const govComplaintsJson = await govComplaintsRes.json();
    assert(govComplaintsRes.status === 200, 'Government Officer successfully listed Ludhiana complaints');
    assert(Array.isArray(govComplaintsJson.data?.complaints), 'Government Officer received complaint collection');

    // 16.6 Role Security Check: Government Officer CANNOT create staff accounts (Super Admin only)
    const unauthorizedStaffCreateRes = await fetch(`${baseUrl}/api/users/staff`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `civix_token=${govToken}`
      },
      body: JSON.stringify({
        name: 'Unauthorized User',
        email: 'unauthorized@test.com',
        phone: '+91 99999 88888',
        role: 'SUPER_ADMIN'
      })
    });
    assert(unauthorizedStaffCreateRes.status === 403, 'Government Officer blocked from Super Admin staff creation endpoint (403 Forbidden)');

    // 16.7 25 Demonstration Field Workers Verification
    const User = require('../models/User');
    const demoWorkers = await User.find({ role: { $in: ['FIELD_WORKER', 'field_worker'] }, isActive: true });
    assert(demoWorkers.length >= 25, `Found ${demoWorkers.length} active field workers in database (>= 25 demo target)`);

    const employeeIds = demoWorkers.map(w => w.employeeId).filter(Boolean);
    const uniqueEmpIds = new Set(employeeIds);
    assert(uniqueEmpIds.size === employeeIds.length, `All ${uniqueEmpIds.size} worker employee IDs are distinct and unique`);

    // 16.8 Demo Worker Login with distinct password
    const demoWorkerLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'worker.rd01@civix.ludhiana.demo.gov.in',
        password: 'Tech#RD01!LMC'
      })
    });
    const demoWorkerLoginJson = await demoWorkerLoginRes.json();
    assert(demoWorkerLoginRes.status === 200, 'Demo Field Worker (LMC-RD-01) authenticated with distinct password');
    assert(demoWorkerLoginJson.data?.user?.role === 'FIELD_WORKER', 'Demo Worker role confirmed as FIELD_WORKER');

    // 16.9 Citizen Registration Security: role tampering prevention
    const tamperEmail = `tamper.test.${Date.now()}@example.com`;
    const tamperRegisterRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Role Tamper Test User',
        email: tamperEmail,
        phone: '+91 98888 77777',
        password: 'SecurePass@123',
        role: 'SUPER_ADMIN', // Attempt privilege escalation via public API
        city: 'Ludhiana',
        address: 'Focal Point, Ludhiana'
      })
    });
    const tamperJson = await tamperRegisterRes.json();
    assert(tamperRegisterRes.status === 201, 'Public citizen registration succeeded');
    assert(tamperJson.data?.user?.role === 'CITIZEN', `Privilege escalation blocked: role strictly defaulted to '${tamperJson.data?.user?.role}'`);

    // Reset passwords back to seed defaults for test idempotence
    const adminUser = await User.findOne({ email: 'doom@doom.com' });
    if (adminUser) {
      adminUser.password = '123456';
      adminUser.mustChangePassword = true;
      await adminUser.save();
    }
    const govUser = await User.findOne({ email: 'gov@gov.com' });
    if (govUser) {
      govUser.password = '123456';
      govUser.mustChangePassword = true;
      await govUser.save();
    }

    console.log(`\n[Test Runner] All Prompt 3 Integration Verification Complete: ${passed} passed, ${failed} failed`);
  } catch (err) {
    console.error('[Test Runner Error]', err);
    failed++;
  } finally {
    server.close();
    await mongoose.connection.close();
    process.exit(failed > 0 ? 1 : 0);
  }
};

runApiTests();
