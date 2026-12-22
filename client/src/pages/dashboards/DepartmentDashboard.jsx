import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import { complaintService } from '../../services/complaintService';
import { departmentService } from '../../services/departmentService';
import { userService } from '../../services/userService';
import { StatCard } from '../../components/common/StatCard';
import { AnimatedModal, MaskRiseText, BoxMarquee } from '../../components/common/MotionPrimitives';
import { EmptyState } from '../../components/common/EmptyState';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { Alert } from '../../components/common/Alert';
import {
  Building2,
  FileText,
  Clock,
  CheckCircle2,
  HardHat,
  MapPin,
  Calendar,
  AlertCircle,
  Search,
  Filter,
  ChevronRight,
  UserCheck,
  Send,
  MessageSquare
} from 'lucide-react';

export const DepartmentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [actionSuccess, setActionSuccess] = useState(null);

  // Quick dispatch modal state
  const [dispatchModalOpen, setDispatchModalOpen] = useState(false);
  const [activeComplaint, setActiveComplaint] = useState(null);
  const [selectedWorkerId, setSelectedWorkerId] = useState('');
  const [dispatchRemarks, setDispatchRemarks] = useState('');
  const [dispatching, setDispatching] = useState(false);

  const loadDeptData = async () => {
    try {
      setLoading(true);
      const [complaintsRes, deptsRes, workersRes] = await Promise.all([
        complaintService.getComplaints({ limit: 100 }),
        departmentService.getAllDepartments(),
        userService.getWorkers()
      ]);

      if (complaintsRes?.data?.complaints) setComplaints(complaintsRes.data.complaints);
      if (deptsRes?.data) setDepartments(deptsRes.data);
      if (workersRes?.data) setWorkers(workersRes.data);
    } catch (err) {
      console.error('Error fetching department data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDeptData();
  }, []);

  // Department info matching this user or primary demo department
  const currentDept =
    departments.find((d) => d.contactEmail === user?.email) ||
    departments[0] || {
      name: 'Roads & Infrastructure Department',
      city: 'Ludhiana',
      contactEmail: 'dept.roads@civix.ludhiana.gov.in',
      contactPhone: '+91 161 2401234',
      assignedWorkers: []
    };

  const handleDispatchWorker = async (e) => {
    e.preventDefault();
    if (!activeComplaint || !selectedWorkerId) return;

    try {
      setDispatching(true);
      const res = await complaintService.assignComplaint(activeComplaint._id, {
        workerId: selectedWorkerId,
        remarks: dispatchRemarks || 'Field technician dispatched by Department Officer'
      });
      if (res?.data) {
        setComplaints((prev) =>
          prev.map((c) => (c._id === activeComplaint._id ? res.data : c))
        );
        setActionSuccess(`Dispatched task [${res.data.complaintId}] to field worker`);
        setDispatchModalOpen(false);
        setActiveComplaint(null);
        setSelectedWorkerId('');
        setDispatchRemarks('');
      }
    } catch (err) {
      alert('Dispatch failed: ' + err.message);
    } finally {
      setDispatching(false);
    }
  };

  const pendingComplaints = complaints.filter((c) =>
    ['Submitted', 'Under Review', 'Assigned', 'pending'].includes(c.status)
  );
  const inProgressComplaints = complaints.filter((c) =>
    ['In Progress', 'in_progress'].includes(c.status)
  );
  const completedComplaints = complaints.filter((c) =>
    ['Resolved', 'resolved'].includes(c.status)
  );

  const filteredComplaints = complaints.filter((c) => {
    const matchesSearch =
      c.title?.toLowerCase().includes(search.toLowerCase()) ||
      c.address?.toLowerCase().includes(search.toLowerCase()) ||
      c.complaintId?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-8 transition-colors">
      {/* Department Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-4 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 flex items-center justify-center font-bold">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-3xl sm:text-4xl font-bold text-navy-950 dark:text-white text-left font-serif">
                  <MaskRiseText text={currentDept.name || ''} delay={0.05} />
                </h1>
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-950/60 px-2 py-0.5 rounded">
                  Divisional Command
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Officer In-Charge: <strong>{user?.name}</strong> • Municipal Corporation Ludhiana
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
            <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
            <span>Zone A-D Dispatch Jurisdiction</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-600 dark:text-slate-300">
          <div>
            <span className="text-slate-400 dark:text-slate-500">Official Dispatch Email:</span>
            <p className="font-semibold text-slate-800 dark:text-slate-200">{currentDept.contactEmail}</p>
          </div>
          <div>
            <span className="text-slate-400 dark:text-slate-500">Emergency Helpline:</span>
            <p className="font-semibold text-slate-800 dark:text-slate-200">{currentDept.contactPhone}</p>
          </div>
          <div>
            <span className="text-slate-400 dark:text-slate-500">Assigned Field Crew:</span>
            <p className="font-semibold text-emerald-700 dark:text-emerald-400">
              {workers.length} Field Technicians Available
            </p>
          </div>
        </div>
      </div>

      {actionSuccess && (
        <Alert
          type="success"
          message={actionSuccess}
          onClose={() => setActionSuccess(null)}
        />
      )}

      {/* Metrics Marquee Row (Speed 0.5) */}
      <BoxMarquee speed={0.5}>
        <div className="w-72 flex-shrink-0">
          <StatCard
            title="Assigned Department Tickets"
            value={loading ? 0 : complaints.length}
            subtitle="Total routed to this division"
            icon={FileText}
            color="navy"
          />
        </div>
        <div className="w-72 flex-shrink-0">
          <StatCard
            title="Pending Action"
            value={loading ? 0 : pendingComplaints.length + inProgressComplaints.length}
            subtitle="Requires field technician dispatch"
            icon={Clock}
            color="amber"
          />
        </div>
        <div className="w-72 flex-shrink-0">
          <StatCard
            title="Completed & Verified"
            value={loading ? 0 : completedComplaints.length}
            subtitle="Fixed civic issues"
            icon={CheckCircle2}
            color="emerald"
          />
        </div>
      </BoxMarquee>

      {/* Assigned Complaints Section */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5 shadow-sm transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-navy-950 dark:text-white">Divisional Complaints Queue</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Manage incoming civic complaints routed to {currentDept.name}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search ticket, location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs w-48"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs py-1.5 px-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
            >
              <option value="all">All Statuses ({complaints.length})</option>
              <option value="Submitted">Submitted</option>
              <option value="Under Review">Under Review</option>
              <option value="Assigned">Assigned</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400">Loading complaints...</div>
        ) : filteredComplaints.length === 0 ? (
          <EmptyState
            title="No complaints in this queue"
            description="There are currently no civic complaints matching this filter."
          />
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredComplaints.map((item) => (
              <div key={item._id} className="py-4 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono font-bold text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded">
                      {item.complaintId || `#${item._id.slice(-5).toUpperCase()}`}
                    </span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                      {item.category}
                    </span>
                    <StatusBadge status={item.status} />
                    <PriorityBadge priority={item.priority} />
                  </div>

                  <span className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-navy-950 dark:text-white">{item.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">{item.description}</p>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>{item.address}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    {item.assignedWorker ? (
                      <span className="text-slate-600 dark:text-slate-400 font-semibold">
                        Worker: <strong className="text-navy-900 dark:text-white">{item.assignedWorker.name}</strong>
                      </span>
                    ) : (
                      <button
                        onClick={() => {
                          setActiveComplaint(item);
                          setDispatchModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-[11px] shadow-sm transition-colors cursor-pointer"
                      >
                        <HardHat className="w-3 h-3" />
                        <span>Dispatch Worker</span>
                      </button>
                    )}

                    <button
                      onClick={() => navigate(`/complaints/${item._id}`)}
                      className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold hover:underline cursor-pointer"
                    >
                      <span>Manage Ticket</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Field Worker Roster Section */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm transition-colors">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HardHat className="w-5 h-5 text-amber-500" />
            <h3 className="text-base font-bold text-navy-950 dark:text-white">Available Field Workforce</h3>
          </div>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{workers.length} On Duty</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {workers.map((w) => (
            <div key={w._id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-navy-950 dark:text-white">{w.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{w.city} Field Zone</p>
                <p className="text-[11px] font-mono text-slate-400 mt-1">{w.phone}</p>
              </div>
              <span className="px-2 py-1 rounded text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/60">
                Available
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Dispatch Field Worker Modal */}
      <AnimatedModal
        isOpen={Boolean(dispatchModalOpen && activeComplaint)}
        onClose={() => setDispatchModalOpen(false)}
        maxWidth="max-w-md"
      >
        {activeComplaint && (
          <>
            <div className="flex items-center gap-2">
              <HardHat className="w-5 h-5 text-amber-500" />
              <h3 className="text-base font-bold text-navy-950 dark:text-white">Dispatch Field Worker</h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Assign task: <strong>{activeComplaint.title}</strong>
            </p>

            <form onSubmit={handleDispatchWorker} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Select Field Worker
                </label>
                <select
                  required
                  value={selectedWorkerId}
                  onChange={(e) => setSelectedWorkerId(e.target.value)}
                  className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold"
                >
                  <option value="">Select available technician...</option>
                  {workers.map((w) => (
                    <option key={w._id} value={w._id}>
                      {w.name} ({w.phone})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Dispatch Instructions / Remarks
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Inspect road culvert, bring patch mixer..."
                  value={dispatchRemarks}
                  onChange={(e) => setDispatchRemarks(e.target.value)}
                  className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setDispatchModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={dispatching || !selectedWorkerId}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs cursor-pointer"
                >
                  {dispatching ? 'Dispatching...' : 'Confirm Dispatch'}
                </button>
              </div>
            </form>
          </>
        )}
      </AnimatedModal>
    </div>
  );
};
