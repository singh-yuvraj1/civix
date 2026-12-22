import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import { complaintService } from '../../services/complaintService';
import { userService } from '../../services/userService';
import { departmentService } from '../../services/departmentService';
import { workerService } from '../../services/workerService';
import { StatCard } from '../../components/common/StatCard';
import {
  AnimatedCounter,
  AnimatedModal,
  LetterBounceText,
  MaskRiseText,
  SpotlightCard,
  MagneticWrapper,
  BoxMarquee
} from '../../components/common/MotionPrimitives';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { Alert } from '../../components/common/Alert';
import { SlaCountdownBadge } from '../../components/common/SlaCountdownBadge';
import { ComplaintsMap } from '../../components/common/ComplaintsMap';
import {
  ISSUE_CATEGORIES,
  COMPLAINT_STATUSES,
  WORKER_AVAILABILITY_CONFIG
} from '../../constants/categories';
import {
  Users,
  FileText,
  Clock,
  CheckCircle2,
  Building2,
  HardHat,
  Search,
  Filter,
  Check,
  Ban,
  TrendingUp,
  MapPin,
  RefreshCw,
  PlusCircle,
  AlertTriangle,
  ChevronRight,
  UserPlus,
  BarChart3,
  Calendar,
  Layers,
  Flame,
  Award,
  Sparkles,
  Phone,
  ShieldAlert,
  ArrowRight,
  Edit2,
  Trash2,
  X
} from 'lucide-react';

export const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Active Management Tab: overview | complaints | workers | departments | citizens | analytics | map
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (location.hash) {
      const hash = location.hash.replace('#', '');
      if (['overview', 'complaints', 'workers', 'departments', 'citizens', 'analytics', 'map'].includes(hash)) {
        setActiveTab(hash);
      }
    }
  }, [location.hash]);

  // Core Data States
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState(null);

  // Filters for Complaints tab
  const [searchComplaint, setSearchComplaint] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');

  // Filters for Workers tab
  const [workerSearch, setWorkerSearch] = useState('');
  const [workerDeptFilter, setWorkerDeptFilter] = useState('all');
  const [workerStatusFilter, setWorkerStatusFilter] = useState('all');

  // Filters for Citizens tab
  const [searchUser, setSearchUser] = useState('');

  // Add Worker Modal State
  const [workerModalOpen, setWorkerModalOpen] = useState(false);
  const [nextWorkerInfo, setNextWorkerInfo] = useState({ workerNumber: 'Worker ...', workerId: 'WRK-...' });
  const [workerForm, setWorkerForm] = useState({
    departmentId: '',
    specialization: '',
    workingZone: 'Model Town',
    contactNumber: '',
    availabilityStatus: 'AVAILABLE'
  });
  const [creatingWorker, setCreatingWorker] = useState(false);

  // Edit Worker Modal State
  const [editWorkerModalOpen, setEditWorkerModalOpen] = useState(false);
  const [editingWorker, setEditingWorker] = useState(null);
  const [savingEditWorker, setSavingEditWorker] = useState(false);

  // Complaint Assignment Modal State
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [targetDeptId, setTargetDeptId] = useState('');
  const [assigningWorker, setAssigningWorker] = useState(false);

  // Create Department Modal
  const [deptModalOpen, setDeptModalOpen] = useState(false);
  const [deptForm, setDeptForm] = useState({
    name: '',
    category: 'Road Damage & Potholes',
    description: '',
    city: 'Ludhiana',
    contactEmail: '',
    contactPhone: ''
  });
  const [creatingDept, setCreatingDept] = useState(false);

  // Load all data
  const loadData = async () => {
    try {
      setLoading(true);
      const [statsRes, analyticsRes, complaintsRes, usersRes, deptsRes, workersRes] =
        await Promise.all([
          complaintService.getPlatformStats(),
          userService.getAdminAnalytics(),
          complaintService.getComplaints({ limit: 150 }),
          userService.getAllUsers(),
          departmentService.getAllDepartments(),
          workerService.getWorkers()
        ]);

      if (statsRes?.data) setStats(statsRes.data);
      if (analyticsRes?.data) setAnalytics(analyticsRes.data);
      if (complaintsRes?.data?.complaints) setComplaints(complaintsRes.data.complaints);
      if (usersRes?.data) setUsers(usersRes.data);
      if (deptsRes?.data) setDepartments(deptsRes.data);
      if (workersRes?.data) setWorkers(workersRes.data);
    } catch (err) {
      console.error('Failed to load admin dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Open Add Worker modal and fetch next auto-incremented number
  const handleOpenAddWorker = async () => {
    try {
      const res = await workerService.getNextWorkerNumber();
      if (res?.data) {
        setNextWorkerInfo(res.data);
      }
    } catch (e) {
      setNextWorkerInfo({
        workerNumber: `Worker ${workers.length + 1}`,
        workerId: `WRK-${String(workers.length + 1).padStart(3, '0')}`
      });
    }

    setWorkerForm({
      departmentId: departments[0]?._id || '',
      specialization: '',
      workingZone: 'Model Town',
      contactNumber: '',
      availabilityStatus: 'AVAILABLE'
    });
    setWorkerModalOpen(true);
  };

  // Submit Add Worker
  const handleCreateWorker = async (e) => {
    e.preventDefault();
    if (!workerForm.departmentId) {
      alert('Please select a department');
      return;
    }
    if (!workerForm.specialization.trim()) {
      alert('Please enter worker specialization');
      return;
    }

    try {
      setCreatingWorker(true);
      const res = await workerService.createWorker(workerForm);
      if (res?.data) {
        setActionMessage(`Successfully added ${res.data.workerNumber} (${res.data.specialization})!`);
        setWorkerModalOpen(false);
        loadData();
      }
    } catch (err) {
      alert('Error creating worker: ' + (err.message || 'Server error'));
    } finally {
      setCreatingWorker(false);
    }
  };

  // Open Edit Worker Modal
  const handleOpenEditWorker = (worker) => {
    setEditingWorker({
      _id: worker._id,
      workerNumber: worker.workerNumber,
      workerId: worker.workerId,
      departmentId: worker.department?._id || worker.department || '',
      specialization: worker.specialization || '',
      workingZone: worker.workingZone || 'Ludhiana',
      contactNumber: worker.contactNumber || '',
      availabilityStatus: worker.availabilityStatus || 'AVAILABLE'
    });
    setEditWorkerModalOpen(true);
  };

  // Submit Edit Worker
  const handleSaveEditWorker = async (e) => {
    e.preventDefault();
    try {
      setSavingEditWorker(true);
      await workerService.updateWorker(editingWorker._id, {
        departmentId: editingWorker.departmentId,
        specialization: editingWorker.specialization,
        workingZone: editingWorker.workingZone,
        contactNumber: editingWorker.contactNumber,
        availabilityStatus: editingWorker.availabilityStatus
      });
      setActionMessage(`Updated details for ${editingWorker.workerNumber}`);
      setEditWorkerModalOpen(false);
      loadData();
    } catch (err) {
      alert('Error updating worker: ' + err.message);
    } finally {
      setSavingEditWorker(false);
    }
  };

  // Update Worker Availability directly
  const handleUpdateAvailability = async (workerId, newStatus) => {
    try {
      await workerService.updateAvailability(workerId, newStatus);
      setWorkers((prev) =>
        prev.map((w) => (w._id === workerId ? { ...w, availabilityStatus: newStatus } : w))
      );
      setActionMessage(`Worker availability changed to ${newStatus}`);
      loadData();
    } catch (err) {
      alert('Error updating availability: ' + err.message);
    }
  };

  // Deactivate Worker
  const handleDeactivateWorker = async (worker) => {
    if (!window.confirm(`Are you sure you want to deactivate ${worker.workerNumber}?`)) return;
    try {
      await workerService.deleteWorker(worker._id);
      setActionMessage(`${worker.workerNumber} has been deactivated.`);
      loadData();
    } catch (err) {
      alert('Error deactivating worker: ' + err.message);
    }
  };

  // Open Assignment Modal for a Complaint
  const handleOpenAssignModal = (complaint) => {
    setSelectedComplaint(complaint);
    // Find matching department by complaint category
    const matchingDept = departments.find(
      (d) =>
        d.category?.toLowerCase() === complaint.category?.toLowerCase() ||
        complaint.category?.toLowerCase().includes(d.name?.toLowerCase().split(' ')[0])
    );
    setTargetDeptId(matchingDept?._id || departments[0]?._id || '');
    setAssignModalOpen(true);
  };

  // Execute Worker Assignment
  const handleAssignWorkerToComplaint = async (worker) => {
    if (!selectedComplaint) return;
    if (worker.availabilityStatus !== 'AVAILABLE') {
      alert(`Cannot assign: Worker is currently ${worker.availabilityStatus}. Only AVAILABLE workers can receive assignments.`);
      return;
    }

    try {
      setAssigningWorker(true);
      await complaintService.assignComplaint(selectedComplaint._id, {
        departmentId: targetDeptId || selectedComplaint.assignedDepartment?._id,
        workerId: worker._id,
        remarks: `Assigned to ${worker.workerNumber} (${worker.specialization}) by Administrator.`
      });

      setActionMessage(`Successfully assigned ${worker.workerNumber} to ${selectedComplaint.complaintId}. Status is now In Progress.`);
      setAssignModalOpen(false);
      setSelectedComplaint(null);
      loadData();
    } catch (err) {
      alert('Assignment failed: ' + (err.message || 'Server error'));
    } finally {
      setAssigningWorker(false);
    }
  };

  // Create Department
  const handleCreateDept = async (e) => {
    e.preventDefault();
    try {
      setCreatingDept(true);
      const res = await departmentService.createDepartment(deptForm);
      if (res?.data) {
        setActionMessage(`Department '${deptForm.name}' created successfully!`);
        setDeptModalOpen(false);
        setDeptForm({
          name: '',
          category: 'Road Damage & Potholes',
          description: '',
          city: 'Ludhiana',
          contactEmail: '',
          contactPhone: ''
        });
        loadData();
      }
    } catch (err) {
      alert('Error creating department: ' + err.message);
    } finally {
      setCreatingDept(false);
    }
  };

  // Toggle Citizen Active Status
  const handleToggleStatus = async (targetUser) => {
    try {
      const newStatus = !targetUser.isActive;
      await userService.updateUserStatus(targetUser._id, newStatus);
      setUsers((prev) =>
        prev.map((u) => (u._id === targetUser._id ? { ...u, isActive: newStatus } : u))
      );
      setActionMessage(`Citizen account '${targetUser.name}' set to ${newStatus ? 'Active' : 'Deactivated'}`);
    } catch (err) {
      setActionMessage('Error: ' + err.message);
    }
  };

  // Priority Change
  const handlePriorityChange = async (complaintId, newPriority) => {
    try {
      await complaintService.updateStatus(complaintId, {
        status: complaints.find((c) => c._id === complaintId)?.status || 'Submitted',
        priority: newPriority,
        remarks: `Priority altered to ${newPriority} by Super Admin.`
      });
      setComplaints((prev) =>
        prev.map((c) => (c._id === complaintId ? { ...c, priority: newPriority } : c))
      );
      setActionMessage(`Complaint priority updated to ${newPriority}`);
    } catch (err) {
      setActionMessage('Error: ' + err.message);
    }
  };

  // Filtered Workers
  const filteredWorkers = workers.filter((w) => {
    const matchesSearch =
      w.workerNumber?.toLowerCase().includes(workerSearch.toLowerCase()) ||
      w.workerId?.toLowerCase().includes(workerSearch.toLowerCase()) ||
      w.specialization?.toLowerCase().includes(workerSearch.toLowerCase()) ||
      w.workingZone?.toLowerCase().includes(workerSearch.toLowerCase());

    const matchesDept =
      workerDeptFilter === 'all' ||
      w.department?._id === workerDeptFilter ||
      w.department === workerDeptFilter;

    const matchesStatus =
      workerStatusFilter === 'all' ||
      (w.availabilityStatus || '').toUpperCase() === workerStatusFilter.toUpperCase();

    return matchesSearch && matchesDept && matchesStatus;
  });

  // Filtered Complaints
  const filteredComplaints = complaints.filter((c) => {
    const matchesSearch =
      c.title?.toLowerCase().includes(searchComplaint.toLowerCase()) ||
      c.address?.toLowerCase().includes(searchComplaint.toLowerCase()) ||
      c.complaintId?.toLowerCase().includes(searchComplaint.toLowerCase());

    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    const matchesCategory =
      categoryFilter === 'all' ||
      c.category?.toLowerCase().includes(categoryFilter.toLowerCase());
    const matchesPriority =
      priorityFilter === 'all' || c.priority?.toLowerCase() === priorityFilter.toLowerCase();
    const matchesDept =
      deptFilter === 'all' ||
      c.assignedDepartment?._id === deptFilter ||
      c.assignedDepartment === deptFilter;

    return matchesSearch && matchesStatus && matchesCategory && matchesPriority && matchesDept;
  });

  // Filtered Citizens
  const citizenUsers = users.filter((u) => (u.role || '').toLowerCase() === 'citizen');
  const filteredCitizens = citizenUsers.filter(
    (u) =>
      u.name?.toLowerCase().includes(searchUser.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchUser.toLowerCase()) ||
      u.phone?.includes(searchUser)
  );

  // Workforce availability counts
  const availableWorkersCount = workers.filter(
    (w) => (w.availabilityStatus || '').toUpperCase() === 'AVAILABLE'
  ).length;
  const onSiteWorkersCount = workers.filter(
    (w) => (w.availabilityStatus || '').toUpperCase() === 'ON SITE'
  ).length;
  const onLeaveWorkersCount = workers.filter(
    (w) => (w.availabilityStatus || '').toUpperCase() === 'ON LEAVE'
  ).length;

  return (
    <div className="space-y-8 transition-colors">
      {/* 1. Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="bg-gradient-to-r from-navy-950 via-slate-900 to-navy-900 rounded-2xl p-6 sm:p-8 text-white shadow-md flex flex-col md:flex-row md:items-start justify-between gap-6"
      >
        <div className="space-y-3 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Super Admin Portal
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-left font-serif leading-tight">
            <MaskRiseText text="Administrative" delay={0.05} duration={0.9} />{' '}
            <LetterBounceText
              text="Command Center"
              delay={0.25}
              stagger={0.045}
              charClassName="text-emerald-400"
            />
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
            Monitor civic complaints, manage municipal workforce, and coordinate city operations.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          <MagneticWrapper>
            <button
              onClick={handleOpenAddWorker}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add New Worker</span>
            </button>
          </MagneticWrapper>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={loadData}
            title="Refresh Data"
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 shadow-sm cursor-pointer transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </motion.button>
        </div>
      </motion.div>

      {actionMessage && (
        <Alert
          type="info"
          message={actionMessage}
          onClose={() => setActionMessage(null)}
        />
      )}

      {/* 2. Dynamic 9-Stat Counters Marquee (Speed 0.5) */}
      <BoxMarquee speed={0.5}>
        <div className="w-60 sm:w-64 flex-shrink-0">
          <StatCard
            title="Total Citizens"
            value={loading ? 0 : stats?.totalCitizens ?? 0}
            subtitle="Registered accounts"
            icon={Users}
            color="navy"
          />
        </div>
        <div className="w-60 sm:w-64 flex-shrink-0">
          <StatCard
            title="Total Complaints"
            value={loading ? 0 : stats?.totalComplaints ?? 0}
            subtitle="All reported issues"
            icon={FileText}
            color="blue"
          />
        </div>
        <div className="w-60 sm:w-64 flex-shrink-0">
          <StatCard
            title="Pending Complaints"
            value={loading ? 0 : stats?.pendingComplaints ?? 0}
            subtitle="Awaiting dispatch"
            icon={Clock}
            color="amber"
          />
        </div>
        <div className="w-60 sm:w-64 flex-shrink-0">
          <StatCard
            title="In Progress"
            value={loading ? 0 : stats?.inProgressComplaints ?? 0}
            subtitle="Active on-site tasks"
            icon={HardHat}
            color="blue"
          />
        </div>
        <div className="w-60 sm:w-64 flex-shrink-0">
          <StatCard
            title="Resolved Complaints"
            value={loading ? 0 : stats?.resolvedComplaints ?? 0}
            subtitle="Verified & closed"
            icon={CheckCircle2}
            color="emerald"
          />
        </div>
      </BoxMarquee>

      {/* Workforce Sub-counters Marquee (Speed 0.5) */}
      <BoxMarquee speed={0.5}>
        <motion.div
          whileHover={{ y: -3 }}
          transition={{ duration: 0.16 }}
          className="w-60 sm:w-64 flex-shrink-0 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between shadow-xs hover:shadow-md transition-shadow"
        >
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Workers</p>
            <p className="text-2xl font-black text-navy-950 dark:text-white mt-1 tabular-nums">
              <AnimatedCounter value={loading ? 0 : workers.length} />
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">Municipal roster</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center">
            <HardHat className="w-5 h-5" />
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -3 }}
          transition={{ duration: 0.16 }}
          className="w-60 sm:w-64 flex-shrink-0 p-4 rounded-xl border border-emerald-200/80 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 flex items-center justify-between shadow-xs hover:shadow-md transition-shadow"
        >
          <div>
            <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">Available Workers</p>
            <p className="text-2xl font-black text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
              <AnimatedCounter value={loading ? 0 : availableWorkersCount} />
            </p>
            <p className="text-[11px] text-emerald-600/80 dark:text-emerald-400/80 mt-0.5">Ready for assignment</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -3 }}
          transition={{ duration: 0.16 }}
          className="w-60 sm:w-64 flex-shrink-0 p-4 rounded-xl border border-blue-200/80 dark:border-blue-900/60 bg-blue-50/40 dark:bg-blue-950/20 flex items-center justify-between shadow-xs hover:shadow-md transition-shadow"
        >
          <div>
            <p className="text-xs font-semibold text-blue-800 dark:text-blue-300">Workers On Site</p>
            <p className="text-2xl font-black text-blue-700 dark:text-blue-400 mt-1 tabular-nums">
              <AnimatedCounter value={loading ? 0 : onSiteWorkersCount} />
            </p>
            <p className="text-[11px] text-blue-600/80 dark:text-blue-400/80 mt-0.5">Active on incidents</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -3 }}
          transition={{ duration: 0.16 }}
          className="w-60 sm:w-64 flex-shrink-0 p-4 rounded-xl border border-amber-200/80 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/20 flex items-center justify-between shadow-xs hover:shadow-md transition-shadow"
        >
          <div>
            <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">Workers On Leave</p>
            <p className="text-2xl font-black text-amber-700 dark:text-amber-400 mt-1 tabular-nums">
              <AnimatedCounter value={loading ? 0 : onLeaveWorkersCount} />
            </p>
            <p className="text-[11px] text-amber-600/80 dark:text-amber-400/80 mt-0.5">Unavailable for dispatch</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 flex items-center justify-center">
            <Ban className="w-5 h-5" />
          </div>
        </motion.div>
      </BoxMarquee>

      {/* 3. Administrative Navigation Tabs */}
      <div className="border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto pb-1 text-xs font-bold">
        {[
          { id: 'overview', label: 'Admin Overview', icon: Layers },
          { id: 'complaints', label: `All Complaints (${complaints.length})`, icon: FileText },
          { id: 'workers', label: `Workers Management (${workers.length})`, icon: HardHat },
          { id: 'departments', label: `Departments (${departments.length})`, icon: Building2 },
          { id: 'citizens', label: `Citizens (${citizenUsers.length})`, icon: Users },
          { id: 'analytics', label: 'Analytics', icon: BarChart3 },
          { id: 'map', label: 'City Map View', icon: MapPin }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex items-center gap-2 px-4 py-2.5 rounded-t-xl transition-colors whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'text-emerald-800 dark:text-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/30 font-extrabold'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100/50 dark:hover:bg-slate-800/50 font-semibold'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {isActive && (
                <motion.div
                  layoutId="adminTabUnderline"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600 dark:bg-emerald-400 rounded-full"
                />
              )}
            </button>
          );
        })}
      </div>

      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      >

      {/* TAB: ADMIN OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Quick Actions & Workforce Health */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm">
              <h3 className="text-base font-bold text-navy-950 dark:text-white flex items-center gap-2">
                <HardHat className="w-5 h-5 text-emerald-600" />
                <span>Workforce Operations</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Quick workforce triage and deployment readiness across 6 municipal departments.
              </p>
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between text-xs p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Available Technicians</span>
                  <span className="font-black text-emerald-600 dark:text-emerald-400 text-sm">{availableWorkersCount}</span>
                </div>
                <div className="flex items-center justify-between text-xs p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Active On Site Tasks</span>
                  <span className="font-black text-blue-600 dark:text-blue-400 text-sm">{onSiteWorkersCount}</span>
                </div>
                <div className="flex items-center justify-between text-xs p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Workers On Leave</span>
                  <span className="font-black text-amber-600 dark:text-amber-400 text-sm">{onLeaveWorkersCount}</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleOpenAddWorker}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow cursor-pointer transition-colors"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Add New Worker to Roster</span>
                </button>
              </div>
            </div>

            {/* Recent Complaints Summary */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-navy-950 dark:text-white">Recent Complaints</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Latest public issues filed by Ludhiana citizens</p>
                </div>
                <button
                  onClick={() => setActiveTab('complaints')}
                  className="text-emerald-600 dark:text-emerald-400 font-bold text-xs hover:underline cursor-pointer flex items-center gap-1"
                >
                  <span>View All</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {complaints.length === 0 ? (
                <EmptyState
                  title="No complaints in system"
                  description="When citizens report infrastructure issues, they will appear here in real time."
                />
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {complaints.slice(0, 5).map((c) => (
                    <div key={c._id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                            {c.complaintId}
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                            {c.category}
                          </span>
                          <StatusBadge status={c.status} />
                        </div>
                        <p className="font-bold text-navy-950 dark:text-white text-sm">{c.title}</p>
                        <p className="text-slate-400 text-[11px] truncate">📍 {c.address}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        {(!c.assignedWorker && c.status !== 'Resolved') && (
                          <button
                            onClick={() => handleOpenAssignModal(c)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs cursor-pointer"
                          >
                            Assign Worker
                          </button>
                        )}
                        <button
                          onClick={() => navigate(`/complaints/${c._id}`)}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-xs cursor-pointer"
                        >
                          Details
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB: ALL COMPLAINTS */}
      {activeTab === 'complaints' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5 shadow-sm transition-colors">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-base font-bold text-navy-950 dark:text-white">All Complaints Register</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Supervise, prioritize, and dispatch municipal complaints across Ludhiana
              </p>
            </div>

            {/* Filter controls */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                <input
                  type="text"
                  placeholder="Search ID, title, street..."
                  value={searchComplaint}
                  onChange={(e) => setSearchComplaint(e.target.value)}
                  className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 text-xs w-44 sm:w-56"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-xs py-1.5 px-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
              >
                <option value="all">All Statuses</option>
                {COMPLAINT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="text-xs py-1.5 px-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
              >
                <option value="all">All Categories</option>
                {ISSUE_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="text-xs py-1.5 px-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
              >
                <option value="all">All Priorities</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>

              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="text-xs py-1.5 px-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
              >
                <option value="all">All Departments</option>
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredComplaints.length === 0 ? (
            <EmptyState
              title="No complaints found"
              description="No complaints match your active filter criteria."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Complaint ID & Title</th>
                    <th className="px-4 py-3">Citizen</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Assigned Worker</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredComplaints.map((c) => (
                    <tr key={c._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3">
                        <p className="font-mono font-bold text-emerald-800 dark:text-emerald-400 text-[11px]">
                          {c.complaintId}
                        </p>
                        <p className="font-bold text-navy-950 dark:text-white text-xs mt-0.5 line-clamp-1">{c.title}</p>
                        <p className="text-[11px] text-slate-400 truncate">📍 {c.address}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                        <p className="font-semibold">{c.reportedBy?.name || 'Citizen'}</p>
                        <p className="text-[10px] text-slate-400">{c.reportedBy?.phone || ''}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-300 font-medium">
                        {c.category}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={c.priority}
                          onChange={(e) => handlePriorityChange(c._id, e.target.value)}
                          className="text-[11px] font-bold p-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                        >
                          <option value="Low">Low</option>
                          <option value="Medium">Medium</option>
                          <option value="High">High</option>
                          <option value="Critical">Critical</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-[11px]">
                        {c.assignedWorker ? (
                          <div className="font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                            <HardHat className="w-3.5 h-3.5" />
                            <span>{c.assignedWorker.workerNumber || c.assignedWorker.name}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">Unassigned</span>
                        )}
                        <p className="text-[10px] text-slate-400">{c.assignedDepartment?.name || ''}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-400 text-[11px]">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                        {!c.assignedWorker && c.status !== 'Resolved' && (
                          <button
                            onClick={() => handleOpenAssignModal(c)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] cursor-pointer"
                          >
                            <span>Assign</span>
                          </button>
                        )}
                        <button
                          onClick={() => navigate(`/complaints/${c._id}`)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-[11px] cursor-pointer"
                        >
                          <span>Manage</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB: WORKERS MANAGEMENT (Section 6) */}
      {activeTab === 'workers' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5 shadow-sm transition-colors">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-base font-bold text-navy-950 dark:text-white">Municipal Workforce Force ({workers.length})</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Manage worker availability, department assignments, and specializations
              </p>
            </div>
            <button
              onClick={handleOpenAddWorker}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add New Worker</span>
            </button>
          </div>

          {/* Worker Filters */}
          <div className="flex flex-wrap items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search worker number, ID (e.g. Worker 1, WRK-001), specialization..."
                value={workerSearch}
                onChange={(e) => setWorkerSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs"
              />
            </div>

            <select
              value={workerDeptFilter}
              onChange={(e) => setWorkerDeptFilter(e.target.value)}
              className="text-xs py-1.5 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
            >
              <option value="all">All Departments</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </select>

            <select
              value={workerStatusFilter}
              onChange={(e) => setWorkerStatusFilter(e.target.value)}
              className="text-xs py-1.5 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
            >
              <option value="all">All Availability</option>
              <option value="AVAILABLE">Available (Green)</option>
              <option value="ON SITE">On Site (Blue)</option>
              <option value="ON LEAVE">On Leave (Orange)</option>
            </select>
          </div>

          {filteredWorkers.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              No workers match your filter criteria.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredWorkers.map((w, idx) => {
                const normStatus = (w.availabilityStatus || 'AVAILABLE').toUpperCase();
                const config = WORKER_AVAILABILITY_CONFIG[normStatus] || WORKER_AVAILABILITY_CONFIG.AVAILABLE;

                return (
                  <SpotlightCard
                    key={w._id}
                    delay={Math.min(idx * 0.06, 0.35)}
                    className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-md transition-colors shadow-xs"
                  >
                    <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-800/50 flex items-center justify-center font-bold text-xs">
                          <HardHat className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-extrabold text-sm text-navy-950 dark:text-white">
                              {w.workerNumber || w.name}
                            </h4>
                            <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                              {w.workerId || 'WRK-000'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {w.department?.name || 'Department Staff'}
                          </p>
                        </div>
                      </div>

                      {/* Status Badge */}
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border flex items-center gap-1.5 ${config.color}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
                        <span>{normStatus}</span>
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 text-[11px] space-y-1.5">
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Specialization:</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">{w.specialization}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Working Zone:</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">📍 {w.workingZone || 'Ludhiana'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Contact:</span>
                        <span className="font-mono text-slate-700 dark:text-slate-300">{w.contactNumber || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
                        <span className="text-slate-500 dark:text-slate-400">Current Assignment:</span>
                        {w.currentAssignment ? (
                          <span
                            onClick={() => navigate(`/complaints/${w.currentAssignment._id || w.currentAssignment}`)}
                            className="font-bold text-blue-600 dark:text-blue-400 cursor-pointer hover:underline"
                          >
                            {w.currentAssignment.complaintId || 'Assigned Task'}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">None</span>
                        )}
                      </div>
                    </div>

                    {/* Quick Availability Switcher & Actions */}
                    <div className="pt-2 flex items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800">
                      <select
                        value={normStatus}
                        onChange={(e) => handleUpdateAvailability(w._id, e.target.value)}
                        className="text-[11px] font-bold py-1 px-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                      >
                        <option value="AVAILABLE">Available</option>
                        <option value="ON SITE">On Site</option>
                        <option value="ON LEAVE">On Leave</option>
                      </select>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleOpenEditWorker(w)}
                          title="Edit Worker Details"
                          className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeactivateWorker(w)}
                          title="Deactivate Worker"
                          className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    </div>
                  </SpotlightCard>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB: DEPARTMENTS MANAGEMENT (Section 8) */}
      {activeTab === 'departments' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5 shadow-sm transition-colors">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-base font-bold text-navy-950 dark:text-white">Municipal Departments ({departments.length})</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Supervise divisions, worker allocations, and incident assignments
              </p>
            </div>
            <button
              onClick={() => setDeptModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 shadow-sm cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Add Department</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {departments.map((d, idx) => (
              <SpotlightCard
                key={d._id}
                delay={idx * 0.08}
                className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/40 hover:shadow-md shadow-xs transition-shadow"
              >
                <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="w-9 h-9 rounded-xl bg-navy-900 dark:bg-slate-700 text-emerald-400 flex items-center justify-center font-bold">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-full">
                    Active
                  </span>
                </div>

                <div>
                  <h4 className="text-sm font-extrabold text-navy-950 dark:text-white">{d.name}</h4>
                  <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">
                    Category: {d.category}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 line-clamp-2 leading-relaxed">
                    {d.description}
                  </p>
                </div>

                {/* Real-time Workforce & Complaint Stats for this department */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px]">
                  <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    <span className="text-[10px] text-slate-400 block">Total Workers:</span>
                    <strong className="text-navy-950 dark:text-white text-sm">{d.totalWorkers ?? 0}</strong>
                  </div>
                  <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300">
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 block">Available:</span>
                    <strong className="text-emerald-700 dark:text-emerald-300 text-sm">{d.availableWorkers ?? 0}</strong>
                  </div>
                  <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/30 text-blue-800 dark:text-blue-300">
                    <span className="text-[10px] text-blue-600 dark:text-blue-400 block">On Site:</span>
                    <strong className="text-blue-700 dark:text-blue-300 text-sm">{d.workersOnSite ?? 0}</strong>
                  </div>
                  <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300">
                    <span className="text-[10px] text-amber-600 dark:text-amber-400 block">On Leave:</span>
                    <strong className="text-amber-700 dark:text-amber-300 text-sm">{d.workersOnLeave ?? 0}</strong>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Assigned Complaints:</span>
                  <strong className="text-navy-950 dark:text-white font-black">{d.totalAssignedComplaints ?? 0}</strong>
                </div>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>
      )}

      {/* TAB: CITIZENS DIRECTORY */}
      {activeTab === 'citizens' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5 shadow-sm transition-colors">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-base font-bold text-navy-950 dark:text-white">Registered Citizens Directory</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Manage citizen account statuses and platform access privileges
              </p>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search citizen name, email, phone..."
                value={searchUser}
                onChange={(e) => setSearchUser(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs w-60"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3">Citizen</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Address</th>
                  <th className="px-4 py-3">Account Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredCitizens.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3">
                      <p className="font-bold text-navy-950 dark:text-white">{c.name}</p>
                      <p className="text-[11px] text-slate-400">{c.email}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300 font-mono text-[11px]">
                      {c.phone}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {c.address}, {c.city}
                    </td>
                    <td className="px-4 py-3">
                      {c.isActive ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                          <Check className="w-3 h-3" /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 px-2.5 py-0.5 rounded-full border border-rose-200 dark:border-rose-800">
                          <Ban className="w-3 h-3" /> Deactivated
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleToggleStatus(c)}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          c.isActive
                            ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 hover:bg-rose-100'
                            : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100'
                        }`}
                      >
                        {c.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm">
              <h3 className="text-base font-bold text-navy-950 dark:text-white flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-emerald-600" />
                <span>Category Distribution</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Complaints grouped by category</p>
              <div className="space-y-3 pt-2">
                {analytics?.categoryStats?.map((c) => (
                  <div key={c._id} className="space-y-1">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-700 dark:text-slate-300">{c._id}</span>
                      <span className="text-slate-900 dark:text-white font-bold">{c.count} complaints</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-emerald-500 h-2 rounded-full"
                        style={{
                          width: `${Math.min(100, (c.count / (stats?.totalComplaints || 1)) * 100)}%`
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-sm">
              <h3 className="text-base font-bold text-navy-950 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <span>Municipal Performance & SLA Compliance</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Resolution Rate</p>
                  <p className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
                    {analytics?.resolutionRate || 0}%
                  </p>
                  <p className="text-[11px] text-slate-400">Successfully closed</p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Overdue SLA</p>
                  <p className="text-2xl font-extrabold text-amber-600 dark:text-amber-400">
                    {analytics?.overdueComplaints || 0}
                  </p>
                  <p className="text-[11px] text-slate-400">Past target date</p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Total Workforce</p>
                  <p className="text-2xl font-extrabold text-navy-950 dark:text-white">
                    {workers.length}
                  </p>
                  <p className="text-[11px] text-slate-400">Active personnel</p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Departments</p>
                  <p className="text-2xl font-extrabold text-navy-950 dark:text-white">
                    {departments.length}
                  </p>
                  <p className="text-[11px] text-slate-400">City divisions</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: CITY MAP VIEW */}
      {activeTab === 'map' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm transition-colors">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-base font-bold text-navy-950 dark:text-white flex items-center gap-2">
                <MapPin className="w-5 h-5 text-emerald-600" />
                <span>Ludhiana Civic Geospatial Map</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Interactive spatial distribution of reported complaints
              </p>
            </div>
          </div>
          <ComplaintsMap complaints={complaints} height="600px" />
        </div>
      )}
      </motion.div>

      {/* MODAL: ADD NEW WORKER (Section 6) */}
      <AnimatedModal
        isOpen={workerModalOpen}
        onClose={() => setWorkerModalOpen(false)}
        maxWidth="max-w-lg"
      >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                  <HardHat className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-navy-950 dark:text-white">Add New Worker</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Auto-assigned identifier: <strong className="text-emerald-600 dark:text-emerald-400">{nextWorkerInfo.workerNumber}</strong> ({nextWorkerInfo.workerId})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setWorkerModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateWorker} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Department *
                </label>
                <select
                  required
                  value={workerForm.departmentId}
                  onChange={(e) => setWorkerForm({ ...workerForm, departmentId: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium"
                >
                  <option value="">Select Department...</option>
                  {departments.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name} ({d.category})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Worker Specialization *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Pothole Repair, Streetlight Repair, Garbage Collection..."
                  value={workerForm.specialization}
                  onChange={(e) => setWorkerForm({ ...workerForm, specialization: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Working Zone *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Model Town, Civil Lines..."
                    value={workerForm.workingZone}
                    onChange={(e) => setWorkerForm({ ...workerForm, workingZone: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Contact Number (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="+91 98140 XXXXX"
                    value={workerForm.contactNumber}
                    onChange={(e) => setWorkerForm({ ...workerForm, contactNumber: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Initial Availability Status *
                </label>
                <select
                  value={workerForm.availabilityStatus}
                  onChange={(e) => setWorkerForm({ ...workerForm, availabilityStatus: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold"
                >
                  <option value="AVAILABLE">AVAILABLE (Green badge - Ready for tasks)</option>
                  <option value="ON SITE">ON SITE (Blue badge - Currently assigned)</option>
                  <option value="ON LEAVE">ON LEAVE (Orange badge - Unavailable)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setWorkerModalOpen(false)}
                  className="px-4 py-2 font-semibold text-slate-600 dark:text-slate-400 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingWorker}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow cursor-pointer disabled:opacity-50"
                >
                  {creatingWorker ? 'Creating...' : `Add ${nextWorkerInfo.workerNumber}`}
                </button>
              </div>
            </form>
      </AnimatedModal>

      {/* MODAL: EDIT WORKER */}
      <AnimatedModal
        isOpen={Boolean(editWorkerModalOpen && editingWorker)}
        onClose={() => setEditWorkerModalOpen(false)}
        maxWidth="max-w-lg"
      >
        {editingWorker && (
          <>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-navy-950 dark:text-white">
                  Edit {editingWorker.workerNumber} ({editingWorker.workerId})
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Update worker profile and parameters</p>
              </div>
              <button
                onClick={() => setEditWorkerModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditWorker} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Department
                </label>
                <select
                  value={editingWorker.departmentId}
                  onChange={(e) => setEditingWorker({ ...editingWorker, departmentId: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium"
                >
                  {departments.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Specialization
                </label>
                <input
                  type="text"
                  required
                  value={editingWorker.specialization}
                  onChange={(e) => setEditingWorker({ ...editingWorker, specialization: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Working Zone
                  </label>
                  <input
                    type="text"
                    required
                    value={editingWorker.workingZone}
                    onChange={(e) => setEditingWorker({ ...editingWorker, workingZone: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Contact Number
                  </label>
                  <input
                    type="text"
                    value={editingWorker.contactNumber}
                    onChange={(e) => setEditingWorker({ ...editingWorker, contactNumber: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Availability Status
                </label>
                <select
                  value={editingWorker.availabilityStatus}
                  onChange={(e) => setEditingWorker({ ...editingWorker, availabilityStatus: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold"
                >
                  <option value="AVAILABLE">AVAILABLE (Green)</option>
                  <option value="ON SITE">ON SITE (Blue)</option>
                  <option value="ON LEAVE">ON LEAVE (Orange)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditWorkerModalOpen(false)}
                  className="px-4 py-2 font-semibold text-slate-600 dark:text-slate-400 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEditWorker}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow cursor-pointer disabled:opacity-50"
                >
                  {savingEditWorker ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </>
        )}
      </AnimatedModal>

      {/* MODAL: COMPLAINT ASSIGNMENT (Section 7) */}
      <AnimatedModal
        isOpen={Boolean(assignModalOpen && selectedComplaint)}
        onClose={() => setAssignModalOpen(false)}
        maxWidth="max-w-2xl"
      >
        {selectedComplaint && (
          <>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  {selectedComplaint.complaintId}
                </span>
                <h3 className="text-base font-extrabold text-navy-950 dark:text-white">
                  Assign Worker to Incident
                </h3>
              </div>
              <button
                onClick={() => setAssignModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Complaint Summary */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-navy-950 dark:text-white text-sm">
                  {selectedComplaint.title}
                </span>
                <PriorityBadge priority={selectedComplaint.priority} />
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {selectedComplaint.description}
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px] text-slate-500 dark:text-slate-400">
                <div>
                  <span>Category:</span> <strong className="text-slate-800 dark:text-slate-200">{selectedComplaint.category}</strong>
                </div>
                <div>
                  <span>Location:</span> <strong className="text-slate-800 dark:text-slate-200">{selectedComplaint.address}</strong>
                </div>
              </div>
            </div>

            {/* Department Selection & Category Filter */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Assigned Department
              </label>
              <select
                value={targetDeptId}
                onChange={(e) => setTargetDeptId(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold"
              >
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name} ({d.category})
                  </option>
                ))}
              </select>
            </div>

            {/* Workers in Department: Filtered by Category / Department with Availability Status Enforced */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Available Workers in Department
                </label>
                <span className="text-[11px] text-slate-400">
                  Only <strong>AVAILABLE</strong> workers can receive assignments
                </span>
              </div>

              {(() => {
                const deptWorkers = workers.filter(
                  (w) => w.department?._id === targetDeptId || w.department === targetDeptId
                );

                if (deptWorkers.length === 0) {
                  return (
                    <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                      No workers found in this department. Please add workers from Workers Management.
                    </div>
                  );
                }

                return (
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {deptWorkers.map((w) => {
                      const normStatus = (w.availabilityStatus || 'AVAILABLE').toUpperCase();
                      const isAvailable = normStatus === 'AVAILABLE';
                      const config = WORKER_AVAILABILITY_CONFIG[normStatus] || WORKER_AVAILABILITY_CONFIG.AVAILABLE;

                      return (
                        <div
                          key={w._id}
                          className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center justify-center font-bold">
                              <HardHat className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-extrabold text-navy-950 dark:text-white">
                                  {w.workerNumber || w.name}
                                </span>
                                <span className="font-mono text-[10px] text-slate-400 font-bold">
                                  {w.workerId}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                {w.specialization} • Zone: {w.workingZone}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span
                              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border flex items-center gap-1.5 ${config.color}`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
                              <span>{normStatus}</span>
                            </span>

                            <button
                              disabled={!isAvailable || assigningWorker}
                              onClick={() => handleAssignWorkerToComplaint(w)}
                              className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-colors cursor-pointer ${
                                isAvailable
                                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                                  : 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              {isAvailable ? 'Assign Worker' : 'Unavailable'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setAssignModalOpen(false)}
                className="px-4 py-2 font-semibold text-slate-600 dark:text-slate-400 text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </>
        )}
      </AnimatedModal>

      {/* MODAL: CREATE DEPARTMENT */}
      <AnimatedModal
        isOpen={deptModalOpen}
        onClose={() => setDeptModalOpen(false)}
        maxWidth="max-w-md"
      >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-navy-950 dark:text-white">Add Municipal Department</h3>
              <button
                onClick={() => setDeptModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateDept} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Department Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Roads & Transport Department"
                  value={deptForm.name}
                  onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Assigned Category *
                </label>
                <select
                  value={deptForm.category}
                  onChange={(e) => setDeptForm({ ...deptForm, category: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium"
                >
                  {ISSUE_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Description *
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Department scope and responsibilities..."
                  value={deptForm.description}
                  onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Contact Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={deptForm.contactEmail}
                    onChange={(e) => setDeptForm({ ...deptForm, contactEmail: e.target.value })}
                    className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Contact Phone *
                  </label>
                  <input
                    type="text"
                    required
                    value={deptForm.contactPhone}
                    onChange={(e) => setDeptForm({ ...deptForm, contactPhone: e.target.value })}
                    className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setDeptModalOpen(false)}
                  className="px-4 py-2 font-semibold text-slate-600 dark:text-slate-400 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingDept}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer disabled:opacity-50"
                >
                  {creatingDept ? 'Creating...' : 'Create Department'}
                </button>
              </div>
            </form>
      </AnimatedModal>
    </div>
  );
};
