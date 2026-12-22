const Complaint = require('../models/Complaint');
const User = require('../models/User');
const Department = require('../models/Department');
const notificationService = require('./notificationService');
const { emitToRole, emitToUser, broadcast } = require('../socket');
const { ADMIN_ROLES } = require('../utils/roleHelper');

class SlaService {
  /**
   * Determine next escalated priority tier
   */
  getNextPriority(priority = 'Medium') {
    const p = priority.toLowerCase();
    if (p === 'low') return 'Medium';
    if (p === 'medium') return 'High';
    if (p === 'high') return 'Critical';
    return 'Critical';
  }

  /**
   * Scan database for overdue unresolved complaints and trigger escalation
   */
  async checkAndEscalateComplaints() {
    try {
      const now = new Date();

      // Find complaints past deadline that haven't been escalated yet
      const overdueComplaints = await Complaint.find({
        slaDeadline: { $lt: now },
        status: { $nin: ['Resolved', 'resolved', 'Rejected', 'rejected'] },
        isEscalated: false
      }).populate('assignedDepartment');

      if (overdueComplaints.length === 0) {
        return { escalatedCount: 0 };
      }

      console.log(`[SLA Monitor] Found ${overdueComplaints.length} overdue complaint(s) exceeding SLA.`);

      let escalatedCount = 0;

      for (const complaint of overdueComplaints) {
        const prevPriority = complaint.priority;
        const newPriority = this.getNextPriority(prevPriority);

        complaint.isEscalated = true;
        complaint.priority = newPriority;

        complaint.escalationHistory.push({
          escalatedAt: now,
          reason: `SLA resolution timeframe breached. Deadline was ${complaint.slaDeadline?.toISOString()}`,
          previousPriority: prevPriority,
          newPriority
        });

        complaint.statusHistory.push({
          previousStatus: complaint.status,
          newStatus: complaint.status,
          updatedByName: 'CIVIX SLA Engine',
          updatedByRole: 'system',
          remarks: `Automatic SLA Escalation: Priority upgraded to ${newPriority} due to resolution delay.`,
          timestamp: now
        });

        await complaint.save();
        escalatedCount++;

        // Notify Admins
        const admins = await User.find({ role: { $in: ADMIN_ROLES }, isActive: true });
        for (const admin of admins) {
          await notificationService.createNotification({
            recipient: admin._id,
            complaint: complaint._id,
            type: 'sla_breach',
            title: 'SLA Escalation Alert',
            message: `[${complaint.complaintId}] Overdue in Ludhiana! Escalated to ${newPriority}.`,
            link: `/dashboard/admin#complaints`
          });
        }

        // Notify Department if assigned
        if (complaint.assignedDepartment) {
          const deptOfficer = await User.findOne({
            email: complaint.assignedDepartment.contactEmail,
            isActive: true
          });
          if (deptOfficer) {
            await notificationService.createNotification({
              recipient: deptOfficer._id,
              complaint: complaint._id,
              type: 'sla_breach',
              title: 'Urgent: Issue Escalated',
              message: `[${complaint.complaintId}] "${complaint.title}" has breached resolution SLA and is escalated to ${newPriority}.`,
              link: `/dashboard/department#complaints`
            });
          }
        }

        // Emit real-time socket events
        broadcast('complaint_escalated', {
          complaintId: complaint.complaintId,
          _id: complaint._id,
          priority: newPriority,
          isEscalated: true
        });
      }

      console.log(`[SLA Monitor] Successfully auto-escalated ${escalatedCount} complaint(s).`);
      return { escalatedCount };
    } catch (err) {
      console.error('[SLA Monitor] Error running escalation checks:', err.message);
      return { error: err.message };
    }
  }

  /**
   * Start recurring background auto-escalation job
   */
  startSlaJob(intervalMs = 5 * 60 * 1000) { // Check every 5 minutes by default
    console.log('[SLA Monitor] Starting automated background SLA escalation scheduler...');
    
    // Initial run on boot
    this.checkAndEscalateComplaints();

    const timer = setInterval(() => {
      this.checkAndEscalateComplaints();
    }, intervalMs);

    // Prevent blocking node shutdown
    if (timer.unref) timer.unref();

    return timer;
  }
}

module.exports = new SlaService();
