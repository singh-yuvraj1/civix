import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { complaintService } from '../services/complaintService';
import { departmentService } from '../services/departmentService';
import { userService } from '../services/userService';
import { workerService } from '../services/workerService';
import { StatusBadge } from '../components/common/StatusBadge';
import { PriorityBadge } from '../components/common/PriorityBadge';
import { SlaCountdownBadge } from '../components/common/SlaCountdownBadge';
import { ComplaintTimeline } from '../components/common/ComplaintTimeline';
import { ImageGalleryModal } from '../components/common/ImageGalleryModal';
import { Alert } from '../components/common/Alert';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  ThumbsUp,
  Building2,
  HardHat,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Clock,
  Send,
  PlusCircle,
  Camera,
  MessageSquare,
  ShieldCheck,
  ChevronRight,
  Flame
} from 'lucide-react';

export const ComplaintDetailsPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);

  // Lightbox
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryImages, setGalleryImages] = useState([]);
  const [galleryIndex, setGalleryIndex] = useState(0);

  // Administrative & Department dropdown state
  const [departments, setDepartments] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [selectedDeptId, setSelectedDeptId] = useState('');
  const [selectedWorkerId, setSelectedWorkerId] = useState('');
  const [assigning, setAssigning] = useState(false);

  // Status transition state
  const [newStatus, setNewStatus] = useState('');
  const [statusRemarks, setStatusRemarks] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Field Worker Resolution form
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [resolutionFiles, setResolutionFiles] = useState([]);

  // Citizen reopen modal
  const [reopenModalOpen, setReopenModalOpen] = useState(false);
  const [reopenReason, setReopenReason] = useState('');
  const [reopening, setReopening] = useState(false);

  // Internal Note form
  const [noteText, setNoteText] = useState('');
  const [addingNote, setAddingNote] = useState(false);

  const fetchComplaintDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await complaintService.getComplaintById(id);
      if (res?.data) {
        setComplaint(res.data);
        setNewStatus(res.data.status);
        if (res.data.assignedDepartment?._id) {
          setSelectedDeptId(res.data.assignedDepartment._id);
        }
        if (res.data.assignedWorker?._id) {
          setSelectedWorkerId(res.data.assignedWorker._id);
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to load complaint details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaintDetails();
  }, [id]);

  // Load department and worker options for admin and department officers
  useEffect(() => {
    if (user && ['SUPER_ADMIN', 'admin', 'GOVERNMENT_OFFICER', 'department'].includes(user.role)) {
      departmentService
        .getAllDepartments()
        .then((res) => {
          if (res?.data) setDepartments(res.data);
        })
        .catch(console.error);

      workerService
        .getWorkers()
        .then((res) => {
          if (res?.data) setWorkers(res.data);
        })
        .catch(console.error);
    }
  }, [user]);

  // Upvote Handler
  const handleToggleUpvote = async () => {
    if (!complaint) return;
    try {
      const res = await complaintService.toggleUpvote(complaint._id);
      if (res?.data) {
        setComplaint((prev) => ({
          ...prev,
          upvotes: res.data.upvotes,
          hasUpvoted: res.data.hasUpvoted
        }));
      }
    } catch (err) {
      setError(err.message);
    }
  };

  // Reopen Handler
  const handleReopenComplaint = async (e) => {
    e.preventDefault();
    if (!reopenReason.trim()) return;
    try {
      setReopening(true);
      const res = await complaintService.reopenComplaint(complaint._id, { reason: reopenReason });
      if (res?.data) {
        setComplaint(res.data);
        setActionSuccess('Complaint successfully reopened for municipal re-inspection.');
        setReopenModalOpen(false);
        setReopenReason('');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setReopening(false);
    }
  };

  // Department / Worker Assignment Handler
  const handleAssign = async (e) => {
    e.preventDefault();
    try {
      setAssigning(true);
      const res = await complaintService.assignComplaint(complaint._id, {
        departmentId: selectedDeptId || undefined,
        workerId: selectedWorkerId || undefined,
        remarks: 'Personnel & divisional assignment updated.'
      });
      if (res?.data) {
        setComplaint(res.data);
        setActionSuccess('Assignment successfully updated.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setAssigning(false);
    }
  };

  // Status Update Handler
  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    try {
      setUpdatingStatus(true);

      let payload;
      if (resolutionFiles.length > 0) {
        const formData = new FormData();
        formData.append('status', newStatus);
        formData.append('remarks', statusRemarks);
        formData.append('resolutionNotes', resolutionNotes);
        resolutionFiles.forEach((file) => formData.append('resolutionImages', file));
        payload = formData;
      } else {
        payload = {
          status: newStatus,
          remarks: statusRemarks,
          resolutionNotes: resolutionNotes || undefined
        };
      }

      const res = await complaintService.updateStatus(complaint._id, payload);
      if (res?.data) {
        setComplaint(res.data);
        setActionSuccess(`Status transitioned to ${res.data.status}`);
        setStatusRemarks('');
        setResolutionFiles([]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Internal Note Handler
  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    try {
      setAddingNote(true);
      const res = await complaintService.addInternalNote(complaint._id, noteText);
      if (res?.data) {
        setComplaint(res.data);
        setNoteText('');
        setActionSuccess('Internal note added.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setAddingNote(false);
    }
  };

  const openLightbox = (images, index = 0) => {
    setGalleryImages(images);
    setGalleryIndex(index);
    setGalleryOpen(true);
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm font-semibold text-slate-500">Loading complaint record...</p>
      </div>
    );
  }

  if (error && !complaint) {
    return (
      <div className="max-w-xl mx-auto py-12">
        <Alert type="error" title="Cannot Access Complaint" message={error} />
        <div className="mt-4 text-center">
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 bg-navy-900 text-white rounded-xl text-xs font-semibold"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const isAuthor = user && (complaint.reportedBy?._id === user._id || complaint.reportedBy === user._id);
  const isAssignedWorker = user && (complaint.assignedWorker?._id === user._id || complaint.assignedWorker === user._id);
  const isDepartment = user && ['GOVERNMENT_OFFICER', 'department'].includes(user.role);
  const isAdmin = user && ['SUPER_ADMIN', 'admin'].includes(user.role);

  const allImages = complaint.images?.length > 0 ? complaint.images : complaint.image ? [complaint.image] : [];

  return (
    <div className="space-y-8 pb-16 max-w-6xl mx-auto transition-colors">
      {/* Top Navigation & Reference Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono font-black text-emerald-800 dark:text-emerald-300 text-sm tracking-wider bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2.5 py-0.5 rounded-md">
                {complaint.complaintId}
              </span>
              <StatusBadge status={complaint.status} />
              <PriorityBadge priority={complaint.priority} />
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                {complaint.category}
              </span>
              <SlaCountdownBadge
                deadline={complaint.slaDeadline}
                status={complaint.status}
                isEscalated={complaint.isEscalated}
              />
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-400 mt-1">
              Reported on {new Date(complaint.createdAt).toLocaleString()} in {complaint.city}
            </p>
          </div>
        </div>

        {/* Citizen Upvote Button */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleToggleUpvote}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              complaint.hasUpvoted
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700'
            }`}
          >
            <ThumbsUp className="w-4 h-4" />
            <span>{complaint.hasUpvoted ? 'Supported' : 'Support Issue'}</span>
            <span className="ml-1 px-1.5 py-0.2 rounded-full bg-black/10 dark:bg-white/20 text-xs">
              {complaint.upvotes || 0}
            </span>
          </button>

          {/* Citizen Reopen Trigger */}
          {isAuthor && ['Resolved', 'resolved'].includes(complaint.status) && (
            <button
              onClick={() => setReopenModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-50 dark:bg-orange-950/40 hover:bg-orange-100 dark:hover:bg-orange-900/60 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800 text-xs font-bold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reopen Issue</span>
            </button>
          )}
        </div>
      </div>

      {/* SLA Escalation Notice Banner */}
      {complaint.isEscalated && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 text-rose-950 dark:text-rose-200 text-xs flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 flex-shrink-0 animate-pulse">
              <Flame className="w-5 h-5 text-rose-600 dark:text-rose-400" />
            </div>
            <div>
              <p className="font-bold text-sm text-rose-900 dark:text-rose-200">Automated SLA Escalation Active</p>
              <p className="text-rose-700 dark:text-rose-300 mt-0.5 leading-relaxed">
                This civic issue breached its resolution SLA target and was automatically escalated to <strong>{complaint.priority}</strong> priority for expedited municipal response.
              </p>
            </div>
          </div>
        </div>
      )}

      {actionSuccess && (
        <Alert
          type="success"
          message={actionSuccess}
          onClose={() => setActionSuccess(null)}
        />
      )}

      {error && (
        <Alert
          type="error"
          message={error}
          onClose={() => setError(null)}
        />
      )}

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Details, Photos, Resolution */}
        <div className="lg:col-span-7 space-y-6">
          {/* Issue Header & Description */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm transition-colors">
            <h1 className="text-xl sm:text-2xl font-black text-navy-950 dark:text-white leading-tight">
              {complaint.title}
            </h1>

            <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
              {complaint.description}
            </p>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                <span>
                  {complaint.address} {complaint.landmark ? `(${complaint.landmark})` : ''}
                </span>
              </div>
              <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400 dark:text-slate-500">
                <span>GPS:</span>
                <span>
                  {complaint.location?.coordinates?.[1]?.toFixed(4)}° N,{' '}
                  {complaint.location?.coordinates?.[0]?.toFixed(4)}° E
                </span>
              </div>
            </div>

            {/* Incident Pinned Location Map Preview */}
            {complaint.location?.coordinates && (
              <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 h-44 z-0 mt-3">
                <MapContainer
                  center={[complaint.location.coordinates[1], complaint.location.coordinates[0]]}
                  zoom={15}
                  scrollWheelZoom={false}
                  className="w-full h-full"
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <Marker
                    position={[complaint.location.coordinates[1], complaint.location.coordinates[0]]}
                  >
                    <Popup>
                      <div className="text-xs font-sans text-center">
                        <p className="font-bold text-slate-800">{complaint.title}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{complaint.address}</p>
                      </div>
                    </Popup>
                  </Marker>
                </MapContainer>
              </div>
            )}
          </div>

          {/* Reported Photographic Evidence */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3 shadow-sm transition-colors">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-navy-950 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Camera className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Reported Evidence Photos ({allImages.length})</span>
              </h3>
            </div>

            {allImages.length === 0 ? (
              <p className="text-xs text-slate-400 dark:text-slate-500 italic py-3">No photographs were uploaded with this report.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                {allImages.map((img, idx) => (
                  <div
                    key={idx}
                    onClick={() => openLightbox(allImages, idx)}
                    className="relative group cursor-pointer overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 aspect-video"
                  >
                    <img
                      src={img}
                      alt="Complaint evidence"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-xs font-bold">
                      View Full Size
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Resolution Proof Card (If Resolved) */}
          {(complaint.resolutionNotes || complaint.resolutionImages?.length > 0) && (
            <div className="bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 rounded-2xl p-6 space-y-3 transition-colors">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-sm font-bold text-emerald-950 dark:text-emerald-200 uppercase tracking-wider">
                  Official Municipal Resolution Proof
                </h3>
              </div>

              {complaint.resolutionNotes && (
                <div className="text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed bg-white/80 dark:bg-slate-900/80 p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-800">
                  <p className="font-bold text-[11px] text-emerald-700 dark:text-emerald-400 uppercase mb-1">
                    Worker Resolution Log:
                  </p>
                  <p>{complaint.resolutionNotes}</p>
                </div>
              )}

              {complaint.resolutionImages?.length > 0 && (
                <div className="pt-2">
                  <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300 mb-2">Completion Photographs:</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {complaint.resolutionImages.map((rImg, idx) => (
                      <div
                        key={idx}
                        onClick={() => openLightbox(complaint.resolutionImages, idx)}
                        className="cursor-pointer overflow-hidden rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900 aspect-video"
                      >
                        <img
                          src={rImg}
                          alt="Resolution proof"
                          className="w-full h-full object-cover hover:scale-105 transition-transform"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Reopened Alert */}
          {complaint.status === 'Reopened' && complaint.reopenReason && (
            <div className="bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800 rounded-2xl p-5 space-y-1 text-xs text-orange-900 dark:text-orange-200">
              <p className="font-bold text-orange-800 dark:text-orange-300 flex items-center gap-1.5">
                <RotateCcw className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                Reopened by Citizen:
              </p>
              <p className="pl-5 leading-relaxed">{complaint.reopenReason}</p>
            </div>
          )}

          {/* Internal Notes Section (Admin, Department, Field Worker) */}
          {!isAuthor && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm transition-colors">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-navy-950 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Internal Municipal Notes ({complaint.internalNotes?.length || 0})</span>
                </h3>
              </div>

              {complaint.internalNotes?.length > 0 && (
                <div className="space-y-2.5 divide-y divide-slate-100 dark:divide-slate-800">
                  {complaint.internalNotes.map((n) => (
                    <div key={n._id} className="pt-2 text-xs space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-400">
                        <span className="font-bold text-navy-900 dark:text-white">
                          {n.addedByName} ({n.addedByRole})
                        </span>
                        <span>{new Date(n.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg border border-slate-100 dark:border-slate-700/80">
                        {n.note}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleAddNote} className="flex gap-2 pt-2">
                <input
                  type="text"
                  placeholder="Add an internal triage note..."
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  type="submit"
                  disabled={addingNote || !noteText.trim()}
                  className="px-4 py-2 rounded-xl bg-navy-900 dark:bg-emerald-600 hover:bg-navy-950 dark:hover:bg-emerald-500 text-white text-xs font-bold disabled:opacity-50 transition-colors"
                >
                  {addingNote ? 'Posting...' : 'Add Note'}
                </button>
              </form>
            </div>
          )}

          {/* Complaint Timeline */}
          <ComplaintTimeline
            history={complaint.statusHistory}
            currentStatus={complaint.status}
          />
        </div>

        {/* Right Column: Roles, Assignments & Operational Actions */}
        <div className="lg:col-span-5 space-y-6">
          {/* Department & Worker Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm transition-colors">
            <h3 className="text-xs font-bold text-navy-950 dark:text-white uppercase tracking-wider">
              Operational Assignment
            </h3>

            <div className="space-y-3 text-xs">
              {/* Department */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-semibold text-[11px] uppercase">
                  <Building2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span>Responsible Department</span>
                </div>
                {complaint.assignedDepartment ? (
                  <div>
                    <p className="font-bold text-navy-950 dark:text-white text-sm">
                      {complaint.assignedDepartment.name}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">{complaint.assignedDepartment.contactEmail}</p>
                    <p className="text-slate-500 dark:text-slate-400">{complaint.assignedDepartment.contactPhone}</p>
                  </div>
                ) : (
                  <p className="text-slate-400 dark:text-slate-500 italic">Unassigned (Awaiting Admin Triage)</p>
                )}
              </div>

              {/* Field Worker */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-semibold text-[11px] uppercase">
                  <HardHat className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Dispatched Field Responder</span>
                </div>
                {complaint.assignedWorker ? (
                  <div>
                    <p className="font-bold text-navy-950 dark:text-white text-sm">
                      {complaint.assignedWorker.name}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">{complaint.assignedWorker.phone}</p>
                  </div>
                ) : (
                  <p className="text-slate-400 dark:text-slate-500 italic">No field worker assigned yet</p>
                )}
              </div>

              {/* Reported By */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-slate-500 dark:text-slate-400">
                <span>Citizen Reporter:</span>
                <span className="font-bold text-navy-950 dark:text-white">
                  {complaint.reportedBy?.name || 'Anonymous Citizen'}
                </span>
              </div>
            </div>
          </div>

          {/* FIELD WORKER ACTION CARD */}
          {isAssignedWorker && (
            <div className="bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 rounded-2xl p-6 space-y-4 shadow-sm transition-colors">
              <div className="flex items-center gap-2">
                <HardHat className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <h3 className="text-sm font-bold text-amber-950 dark:text-amber-200 uppercase tracking-wider">
                  Field Worker Action Console
                </h3>
              </div>

              {complaint.status === 'Assigned' && (
                <div className="space-y-3">
                  <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                    You have been dispatched to this incident. Click below to accept the task and begin remediation work.
                  </p>
                  <button
                    onClick={() => {
                      setNewStatus('In Progress');
                      setStatusRemarks('Field worker accepted task and started work on site.');
                    }}
                    className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition-colors cursor-pointer"
                  >
                    Accept Task & Start Repair (In Progress)
                  </button>
                </div>
              )}

              {['In Progress', 'in_progress'].includes(complaint.status) && (
                <form onSubmit={handleStatusUpdate} className="space-y-3">
                  <p className="text-xs text-amber-800 dark:text-amber-300 font-semibold">
                    Upload completion photos and resolution notes to verify closure:
                  </p>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Resolution Notes / Work Performed
                    </label>
                    <textarea
                      rows={2}
                      required
                      placeholder="e.g. Cleared 2 tons of waste / patched 4 potholes with cold-mix..."
                      value={resolutionNotes}
                      onChange={(e) => setResolutionNotes(e.target.value)}
                      className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Upload Completion Proof Photographs
                    </label>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={(e) => setResolutionFiles(Array.from(e.target.files))}
                      className="w-full text-xs text-slate-600 dark:text-slate-400"
                    />
                  </div>

                  <button
                    type="submit"
                    onClick={() => setNewStatus('Resolved')}
                    disabled={updatingStatus}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-colors cursor-pointer"
                  >
                    {updatingStatus ? 'Submitting Proof...' : 'Submit Resolution Proof (Mark Resolved)'}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* ADMIN & DEPARTMENT ASSIGNMENT & STATUS ACTIONS */}
          {(isAdmin || isDepartment) && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5 shadow-sm transition-colors">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-xs font-bold text-navy-950 dark:text-white uppercase tracking-wider">
                  Governance & Dispatch Controls
                </h3>
              </div>

              {/* Assignment Form */}
              <form onSubmit={handleAssign} className="space-y-3 text-xs">
                {isAdmin && (
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Assign Department
                    </label>
                    <select
                      value={selectedDeptId}
                      onChange={(e) => setSelectedDeptId(e.target.value)}
                      className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="">Select Department...</option>
                      {departments.map((d) => (
                        <option key={d._id} value={d._id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Assign Field Worker (LMC Technician Squad)
                  </label>
                    <select
                      value={selectedWorkerId}
                      onChange={(e) => setSelectedWorkerId(e.target.value)}
                      className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="">Select Field Worker...</option>
                      {workers.map((w) => {
                        const isAvailable = (w.availabilityStatus || '').toUpperCase() === 'AVAILABLE';
                        return (
                          <option key={w._id} value={w._id} disabled={!isAvailable}>
                            {w.workerNumber || w.name} ({w.workerId || 'WRK'}) — {w.specialization} ({w.availabilityStatus})
                          </option>
                        );
                      })}
                    </select>
                </div>

                <button
                  type="submit"
                  disabled={assigning}
                  className="w-full py-2 rounded-xl bg-navy-900 dark:bg-emerald-600 hover:bg-navy-950 dark:hover:bg-emerald-500 text-white font-bold text-xs transition-colors cursor-pointer"
                >
                  {assigning ? 'Assigning...' : 'Update Assignment'}
                </button>
              </form>

              {/* Admin Priority & SLA Adjustment */}
              {isAdmin && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Modify Priority Level & Recalculate SLA
                  </label>
                  <select
                    value={complaint.priority}
                    onChange={async (e) => {
                      const newP = e.target.value;
                      try {
                        await complaintService.updatePriority(complaint._id, newP);
                        setComplaint((prev) => ({ ...prev, priority: newP }));
                        setActionSuccess(`Priority adjusted to ${newP}. SLA deadline dynamically recalculated.`);
                      } catch (err) {
                        setError(err.message);
                      }
                    }}
                    className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold"
                  >
                    <option value="Low">Low Priority (7 Days SLA)</option>
                    <option value="Medium">Medium Priority (5 Days SLA)</option>
                    <option value="High">High Priority (48 Hours SLA)</option>
                    <option value="Critical">Critical Priority (24 Hours SLA)</option>
                  </select>
                </div>
              )}

              {/* Status Transition Form */}
              <form onSubmit={handleStatusUpdate} className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3 text-xs">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Transition Status
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold"
                  >
                    <option value="Submitted">Submitted</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Assigned">Assigned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Reopened">Reopened</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Transition Remarks / Reason
                  </label>
                  <input
                    type="text"
                    placeholder="Enter audit log remarks..."
                    value={statusRemarks}
                    onChange={(e) => setStatusRemarks(e.target.value)}
                    className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={updatingStatus}
                  className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors cursor-pointer"
                >
                  {updatingStatus ? 'Updating Status...' : 'Apply Status Transition'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Modal */}
      <ImageGalleryModal
        images={galleryImages}
        isOpen={galleryOpen}
        initialIndex={galleryIndex}
        onClose={() => setGalleryOpen(false)}
      />

      {/* Citizen Reopen Modal */}
      {reopenModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/70 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-md w-full p-6 space-y-4 transition-colors">
            <div className="flex items-center gap-2">
              <RotateCcw className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              <h3 className="text-base font-bold text-navy-950 dark:text-white">Reopen Resolved Complaint</h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              If the physical problem remains unaddressed or incomplete, provide specific reasons for municipal escalation:
            </p>

            <form onSubmit={handleReopenComplaint} className="space-y-3">
              <textarea
                rows={3}
                required
                placeholder="Explain what is still broken or unresolved on-site..."
                value={reopenReason}
                onChange={(e) => setReopenReason(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
              />

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReopenModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reopening || !reopenReason.trim()}
                  className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-sm cursor-pointer"
                >
                  {reopening ? 'Reopening...' : 'Confirm Reopen'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
