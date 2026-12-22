import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import { complaintService } from '../../services/complaintService';
import { StatCard } from '../../components/common/StatCard';
import { AnimatedModal, LetterBounceText, MaskRiseText, BoxMarquee } from '../../components/common/MotionPrimitives';
import { EmptyState } from '../../components/common/EmptyState';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { SlaCountdownBadge } from '../../components/common/SlaCountdownBadge';
import { Alert } from '../../components/common/Alert';
import { userService } from '../../services/userService';
import {
  HardHat,
  Briefcase,
  Clock,
  CheckCircle2,
  MapPin,
  Calendar,
  AlertCircle,
  Wrench,
  Check,
  ChevronRight,
  ShieldCheck,
  Camera,
  RotateCcw
} from 'lucide-react';

export const FieldWorkerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);
  const [workerAvailability, setWorkerAvailability] = useState(user?.availabilityStatus || 'Available');

  const handleToggleAvailability = async () => {
    const nextStatus = workerAvailability === 'Available' ? 'On Leave' : 'Available';
    try {
      await userService.updateMyAvailability(nextStatus);
      setWorkerAvailability(nextStatus);
      setActionSuccess(`Your operational status is now updated to: ${nextStatus}`);
    } catch (err) {
      alert('Error updating status: ' + err.message);
    }
  };

  // Resolution Form Modal
  const [resolutionModalOpen, setResolutionModalOpen] = useState(false);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [resolutionFiles, setResolutionFiles] = useState([]);
  const [submittingResolution, setSubmittingResolution] = useState(false);

  const fetchWorkerTasks = async () => {
    try {
      setLoading(true);
      const res = await complaintService.getComplaints();
      if (res?.data?.complaints) {
        setTasks(res.data.complaints);
        if (res.data.complaints.length > 0 && !selectedTask) {
          setSelectedTask(res.data.complaints[0]);
        }
      }
    } catch (err) {
      console.error('Failed to fetch worker tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkerTasks();
  }, []);

  // Accept task transition to In Progress
  const handleAcceptTask = async (task) => {
    try {
      const res = await complaintService.updateStatus(task._id, {
        status: 'In Progress',
        remarks: 'Field worker accepted task and is on-site initiating repair.'
      });
      if (res?.data) {
        setTasks((prev) =>
          prev.map((t) => (t._id === task._id ? res.data : t))
        );
        setSelectedTask(res.data);
        setActionSuccess(`Task [${res.data.complaintId}] marked as In Progress`);
      }
    } catch (err) {
      alert('Error updating status: ' + err.message);
    }
  };

  // Submit resolution proof
  const handleCompleteTask = async (e) => {
    e.preventDefault();
    if (!selectedTask || !resolutionNotes.trim()) return;

    try {
      setSubmittingResolution(true);
      const formData = new FormData();
      formData.append('status', 'Resolved');
      formData.append('remarks', 'Field work completed with resolution evidence uploaded.');
      formData.append('resolutionNotes', resolutionNotes);

      resolutionFiles.forEach((file) => {
        formData.append('resolutionImages', file);
      });

      const res = await complaintService.updateStatus(selectedTask._id, formData);
      if (res?.data) {
        setTasks((prev) =>
          prev.map((t) => (t._id === selectedTask._id ? res.data : t))
        );
        setSelectedTask(res.data);
        setActionSuccess(`Task [${res.data.complaintId}] marked as Resolved!`);
        setResolutionModalOpen(false);
        setResolutionNotes('');
        setResolutionFiles([]);
      }
    } catch (err) {
      alert('Failed to resolve task: ' + err.message);
    } finally {
      setSubmittingResolution(false);
    }
  };

  const pendingTasks = tasks.filter((t) =>
    ['Submitted', 'Under Review', 'Assigned', 'pending'].includes(t.status)
  );
  const inProgressTasks = tasks.filter((t) =>
    ['In Progress', 'in_progress'].includes(t.status)
  );
  const completedTasks = tasks.filter((t) =>
    ['Resolved', 'resolved'].includes(t.status)
  );

  return (
    <div className="space-y-8">
      {/* Field Worker Header */}
      <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-navy-950 rounded-2xl p-6 sm:p-8 text-white shadow-md flex flex-col md:flex-row md:items-start justify-between gap-6">
        <div className="space-y-2 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold">
            <HardHat className="w-3.5 h-3.5" />
            <span>Field Force Operations • Ludhiana Zone Dispatch</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-left font-serif leading-tight">
            <MaskRiseText text="Field Technician:" delay={0.05} />{' '}
            <LetterBounceText
              text={user?.name || 'Worker'}
              delay={0.2}
              charClassName="text-amber-400"
            />
          </h1>
          <p className="text-sm text-slate-300 max-w-xl">
            Inspect on-site civic issues, record execution progress, and upload physical resolution proof.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <div className="bg-slate-800/90 p-3.5 rounded-xl border border-slate-700 text-xs text-slate-300 space-y-1">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="font-mono font-bold text-white">
                ID: {user?.employeeId || `#${user?._id?.slice(-4).toUpperCase()}`}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Role: <strong>{user?.specialization || 'General Maintenance'}</strong>
            </p>
            <p className="text-[11px] text-slate-400">
              Ward: <strong>📍 {user?.workingArea || 'Model Town, Ludhiana'}</strong>
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold text-center border ${
                workerAvailability === 'Available'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : workerAvailability === 'On Assignment'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-slate-500/20 text-slate-300 border-slate-500/40'
              }`}
            >
              ● {workerAvailability}
            </span>

            <button
              onClick={handleToggleAvailability}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold transition-all"
            >
              {workerAvailability === 'On Leave' ? 'Set as Available' : 'Set as On Leave'}
            </button>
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
            title="Total Assigned Tasks"
            value={loading ? 0 : tasks.length}
            subtitle="All dispatched tickets"
            icon={Briefcase}
            color="navy"
          />
        </div>
        <div className="w-72 flex-shrink-0">
          <StatCard
            title="Active / In Progress"
            value={loading ? 0 : inProgressTasks.length + pendingTasks.length}
            subtitle="Requires field execution"
            icon={Clock}
            color="amber"
          />
        </div>
        <div className="w-72 flex-shrink-0">
          <StatCard
            title="Completed & Verified"
            value={loading ? 0 : completedTasks.length}
            subtitle="Resolution proof submitted"
            icon={CheckCircle2}
            color="emerald"
          />
        </div>
      </BoxMarquee>

      {/* Task Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Assigned Task Queue */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-950 dark:text-white">Assigned Incident Queue</h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">{tasks.length} Dispatched Tasks</span>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-slate-400">Loading task queue...</div>
          ) : tasks.length === 0 ? (
            <EmptyState
              title="No active tasks assigned"
              description="You have no pending repair tickets assigned to your field queue at this time."
            />
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => {
                const isSelected = selectedTask?._id === task._id;
                return (
                  <div
                    key={task._id}
                    onClick={() => setSelectedTask(task)}
                    className={`bg-white dark:bg-slate-900 rounded-xl border p-4 shadow-sm cursor-pointer transition-all space-y-2 ${
                      isSelected
                        ? 'border-emerald-500 ring-2 ring-emerald-500/20 bg-emerald-50/10 dark:bg-emerald-950/20'
                        : 'border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                          {task.complaintId || `#${task._id.slice(-5).toUpperCase()}`}
                        </span>
                        <StatusBadge status={task.status} />
                        <PriorityBadge priority={task.priority} />
                        <SlaCountdownBadge
                          deadline={task.slaDeadline}
                          status={task.status}
                          isEscalated={task.isEscalated}
                        />
                      </div>
                      <span className="text-[11px] text-slate-400 dark:text-slate-500">
                        {new Date(task.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-navy-950 dark:text-white">{task.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-1">{task.description}</p>

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>{task.address}</span>
                      </div>
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1 text-[11px]">
                        Inspect Details <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Active Task Action Console */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5 h-fit shadow-sm transition-colors">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <Wrench className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-xs font-bold text-navy-950 dark:text-white uppercase tracking-wider">
              Field Action Console
            </h3>
          </div>

          {selectedTask ? (
            <div className="space-y-4 text-xs">
              <div>
                <span className="font-mono text-emerald-800 dark:text-emerald-300 font-bold bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded">
                  {selectedTask.complaintId}
                </span>
                <h4 className="text-base font-bold text-navy-950 dark:text-white mt-1">{selectedTask.title}</h4>
                <div className="flex items-center gap-2 mt-1.5">
                  <StatusBadge status={selectedTask.status} />
                  <PriorityBadge priority={selectedTask.priority} />
                </div>
              </div>

              {/* Location Marker */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                <div className="flex items-center gap-1 text-slate-700 dark:text-slate-300 font-bold">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>On-Site Destination:</span>
                </div>
                <p className="text-slate-600 dark:text-slate-300">{selectedTask.address}</p>
                {selectedTask.landmark && (
                  <p className="text-slate-500 dark:text-slate-400">Landmark: {selectedTask.landmark}</p>
                )}
                <p className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 mt-1">
                  GPS: {selectedTask.location?.coordinates?.[1]}° N, {selectedTask.location?.coordinates?.[0]}° E
                </p>
              </div>

              {/* Reported Evidence Photos preview */}
              {selectedTask.images?.length > 0 && (
                <div>
                  <p className="font-semibold text-slate-700 dark:text-slate-300 mb-1">Citizen Evidence Photos:</p>
                  <div className="flex items-center gap-2 overflow-x-auto py-1">
                    {selectedTask.images.map((img, i) => (
                      <img
                        key={i}
                        src={img}
                        alt="evidence"
                        className="w-16 h-16 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Task Execution Buttons */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                {['Assigned', 'Under Review', 'Submitted'].includes(selectedTask.status) && (
                  <button
                    onClick={() => handleAcceptTask(selectedTask)}
                    className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow transition-colors cursor-pointer"
                  >
                    Accept Task & Start Repair (In Progress)
                  </button>
                )}

                {['In Progress', 'in_progress'].includes(selectedTask.status) && (
                  <button
                    onClick={() => setResolutionModalOpen(true)}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow transition-colors cursor-pointer"
                  >
                    Upload Completion Proof & Mark Resolved
                  </button>
                )}

                {['Resolved', 'resolved'].includes(selectedTask.status) && (
                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-center font-bold">
                    ✓ Task Completed & Verified
                  </div>
                )}

                <button
                  onClick={() => navigate(`/complaints/${selectedTask._id}`)}
                  className="w-full py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Open Full Audit Page
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400 dark:text-slate-500 py-8 text-center italic">
              Select any assigned task from the queue to view GPS coordinates and begin repair actions.
            </p>
          )}
        </div>
      </div>

      {/* Resolution Proof Submission Modal */}
      <AnimatedModal
        isOpen={Boolean(resolutionModalOpen && selectedTask)}
        onClose={() => setResolutionModalOpen(false)}
        maxWidth="max-w-lg"
      >
        {selectedTask && (
          <>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-base font-bold text-navy-950 dark:text-white">Submit Resolution Proof</h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Submit proof for ticket: <strong>[{selectedTask.complaintId}] {selectedTask.title}</strong>
            </p>

            <form onSubmit={handleCompleteTask} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Resolution Notes & Technical Details *
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Detail repairs completed, materials used, valves replaced, or waste removed..."
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Upload Completion Photographs
                </label>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setResolutionFiles(Array.from(e.target.files))}
                  className="w-full text-xs text-slate-500 dark:text-slate-400"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setResolutionModalOpen(false)}
                  className="px-4 py-2 font-semibold text-slate-600 dark:text-slate-400 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingResolution || !resolutionNotes.trim()}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                >
                  {submittingResolution ? 'Submitting...' : 'Mark Resolved'}
                </button>
              </div>
            </form>
          </>
        )}
      </AnimatedModal>
    </div>
  );
};
