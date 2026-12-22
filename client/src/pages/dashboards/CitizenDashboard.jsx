import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import { complaintService } from '../../services/complaintService';
import { StatCard } from '../../components/common/StatCard';
import {
  AnimatedModal,
  LetterBounceText,
  MaskRiseText,
  SpotlightCard,
  MagneticWrapper,
  BoxMarquee
} from '../../components/common/MotionPrimitives';
import { EmptyState } from '../../components/common/EmptyState';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { SlaCountdownBadge } from '../../components/common/SlaCountdownBadge';
import { MapCoordinatePicker } from '../../components/common/MapCoordinatePicker';
import { DuplicateAlertModal } from '../../components/common/DuplicateAlertModal';
import { ISSUE_CATEGORIES } from '../../constants/categories';
import { aiService } from '../../services/aiService';
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  MapPin,
  Calendar,
  X,
  Search,
  Filter,
  Camera,
  ThumbsUp,
  ChevronRight,
  HardHat,
  RotateCcw,
  Sparkles
} from 'lucide-react';

const PRESET_ISSUE_TITLES = [
  'Deep potholes / damaged road surface',
  'Broken footpath or sunken road edge',
  'Overflowing garbage bin / uncollected waste',
  'Open garbage dumping & sanitation hazard',
  'Water pipeline burst / drinking water leakage',
  'Low water pressure or contaminated water supply',
  'Streetlights not working / dark street corridor',
  'Damaged electrical pole or exposed wires',
  'Blocked stormwater drain / severe waterlogging',
  'Overflowing sewer / open manhole cover',
  'Damaged park, guardrail, or public property'
];

export const CitizenDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [analyzingAi, setAnalyzingAi] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState(null);

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // New Complaint Form State
  const [titleSelect, setTitleSelect] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const title = titleSelect === 'Other' ? customTitle : titleSelect;
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Road Damage');
  const [priority, setPriority] = useState('Medium');
  const [city, setCity] = useState(user?.city || 'Ludhiana');
  const [address, setAddress] = useState(user?.address || 'Model Town, Ludhiana');
  const [landmark, setLandmark] = useState('');
  const [coordinates, setCoordinates] = useState([75.8573, 30.9010]); // [lng, lat]
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [filePreviews, setFilePreviews] = useState([]);

  // Duplicate detection state
  const [duplicateModalOpen, setDuplicateModalOpen] = useState(false);
  const [potentialDuplicates, setPotentialDuplicates] = useState([]);

  const fetchMyComplaints = async () => {
    try {
      setLoading(true);
      const res = await complaintService.getMyComplaints();
      if (res && res.data) {
        setComplaints(res.data);
      }
    } catch (err) {
      console.error('Error fetching citizen complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyComplaints();
  }, []);

  const totalComplaints = complaints.length;
  const pendingComplaints = complaints.filter((c) =>
    ['Submitted', 'Under Review', 'Assigned', 'pending'].includes(c.status)
  ).length;
  const inProgressComplaints = complaints.filter((c) =>
    ['In Progress', 'in_progress'].includes(c.status)
  ).length;
  const resolvedComplaints = complaints.filter((c) =>
    ['Resolved', 'resolved'].includes(c.status)
  ).length;

  // Handle image files selection
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setSelectedFiles(files);

    const previews = files.map((file) => URL.createObjectURL(file));
    setFilePreviews(previews);
  };

  // AI Smart Triage Assistant
  const handleAiAutoTriage = async () => {
    if (!title.trim() && !description.trim()) {
      alert('Please enter an issue title or description first.');
      return;
    }
    try {
      setAnalyzingAi(true);
      const res = await aiService.analyzeIssue({ title, description });
      if (res?.data) {
        if (res.data.category) setCategory(res.data.category);
        if (res.data.priority) setPriority(res.data.priority);
        setAiSuggestion(res.data);
      }
    } catch (err) {
      console.warn('AI Triage failed:', err);
    } finally {
      setAnalyzingAi(false);
    }
  };

  // Pre-submission duplicate check
  const handleInitiateSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    try {
      setSubmitting(true);
      const dupRes = await complaintService.checkDuplicate({
        category,
        coordinates,
        title
      });

      if (dupRes?.data?.hasDuplicate && dupRes.data.potentialDuplicates?.length > 0) {
        setPotentialDuplicates(dupRes.data.potentialDuplicates);
        setDuplicateModalOpen(true);
        setSubmitting(false);
        return;
      }

      await executeSubmit();
    } catch (err) {
      console.warn('Duplicate check skipped, proceeding with submit:', err.message);
      await executeSubmit();
    }
  };

  // Actual complaint creation execution
  const executeSubmit = async () => {
    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category', category);
      formData.append('priority', priority);
      formData.append('city', city);
      formData.append('address', address);
      formData.append('landmark', landmark);
      formData.append(
        'location',
        JSON.stringify({ type: 'Point', coordinates })
      );

      selectedFiles.forEach((file) => {
        formData.append('images', file);
      });

      const res = await complaintService.createComplaint(formData);
      if (res?.data) {
        setComplaints((prev) => [res.data, ...prev]);
        setReportModalOpen(false);
        setDuplicateModalOpen(false);
        resetForm();
      }
    } catch (err) {
      alert('Failed to submit complaint: ' + (err.message || 'Server error'));
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setTitleSelect('');
    setCustomTitle('');
    setDescription('');
    setCategory('Road Damage');
    setPriority('Medium');
    setLandmark('');
    setSelectedFiles([]);
    setFilePreviews([]);
  };

  const handleSupportExisting = async (existingComplaint) => {
    try {
      await complaintService.toggleUpvote(existingComplaint._id);
      setDuplicateModalOpen(false);
      setReportModalOpen(false);
      resetForm();
      navigate(`/complaints/${existingComplaint._id}`);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredComplaints = complaints.filter((c) => {
    const matchesSearch =
      c.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.complaintId?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    const matchesCategory =
      categoryFilter === 'all' || c.category?.toLowerCase().includes(categoryFilter.toLowerCase());

    return matchesSearch && matchesStatus && matchesCategory;
  });

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="bg-gradient-to-r from-navy-900 via-slate-900 to-navy-950 rounded-2xl p-6 sm:p-8 text-white shadow-md flex flex-col md:flex-row md:items-start justify-between gap-6"
      >
        <div className="space-y-3 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Citizen Portal
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-left font-serif leading-tight">
            <MaskRiseText text="Welcome Back," delay={0.05} duration={0.9} />{' '}
            <LetterBounceText
              text={`${user?.name || 'Citizen'}!`}
              delay={0.25}
              stagger={0.045}
              charClassName="text-emerald-400"
            />
          </h1>
          <p className="text-sm text-slate-300 max-w-xl">
            Report public infrastructure problems and track their resolution with CIVIX.
          </p>
        </div>

        <MagneticWrapper>
          <button
            onClick={() => setReportModalOpen(true)}
            className="inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm shadow transition-all flex-shrink-0 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Report New Issue</span>
          </button>
        </MagneticWrapper>
      </motion.div>

      {/* Metrics Marquee Row (Speed 0.5) */}
      <BoxMarquee speed={0.5}>
        <div className="w-64 flex-shrink-0">
          <StatCard
            title="Total Reports"
            value={loading ? 0 : totalComplaints}
            subtitle="All complaints submitted"
            icon={FileText}
            color="navy"
          />
        </div>
        <div className="w-64 flex-shrink-0">
          <StatCard
            title="Pending Complaints"
            value={loading ? 0 : pendingComplaints}
            subtitle="Awaiting municipal review"
            icon={Clock}
            color="amber"
          />
        </div>
        <div className="w-64 flex-shrink-0">
          <StatCard
            title="In Progress"
            value={loading ? 0 : inProgressComplaints}
            subtitle="Workforce assigned & active"
            icon={HardHat}
            color="blue"
          />
        </div>
        <div className="w-64 flex-shrink-0">
          <StatCard
            title="Resolved"
            value={loading ? 0 : resolvedComplaints}
            subtitle="Resolved & verified issues"
            icon={CheckCircle2}
            color="emerald"
          />
        </div>
      </BoxMarquee>

      {/* Complaints Section */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-sm transition-colors">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-navy-950 dark:text-white">My Complaints</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Track the live resolution status of your reported public issues
            </p>
          </div>

          {/* Search & Filter Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
              <input
                type="text"
                placeholder="Search by ID, title, address..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 w-44 sm:w-60 transition-colors"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs py-1.5 px-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
            >
              <option value="all">All Statuses</option>
              <option value="Submitted">Submitted</option>
              <option value="Under Review">Under Review</option>
              <option value="Assigned">Assigned</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Rejected">Rejected</option>
              <option value="Reopened">Reopened</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="text-xs py-1.5 px-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
            >
              <option value="all">All Categories</option>
              {ISSUE_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
            <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            Loading complaints...
          </div>
        ) : complaints.length === 0 ? (
          <EmptyState
            title="No complaints yet!"
            description="Report your first civic issue and help make your city better."
            action={
              <button
                onClick={() => setReportModalOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md cursor-pointer transition-all"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Report Your First Issue</span>
              </button>
            }
          />
        ) : filteredComplaints.length === 0 ? (
          <EmptyState
            title="No matching complaints"
            description="No complaints match your search keywords or filter criteria."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredComplaints.map((c, idx) => (
              <SpotlightCard
                key={c._id}
                delay={Math.min(idx * 0.08, 0.35)}
                onClick={() => navigate(`/complaints/${c._id}`)}
                className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-600 hover:shadow-md transition-colors cursor-pointer bg-slate-50/30 dark:bg-slate-800/40"
              >
                <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono font-bold text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                      {c.complaintId || `#${c._id.slice(-5).toUpperCase()}`}
                    </span>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                      {c.category}
                    </span>
                    <StatusBadge status={c.status} />
                    <PriorityBadge priority={c.priority} />
                    <SlaCountdownBadge
                      deadline={c.slaDeadline}
                      status={c.status}
                      isEscalated={c.isEscalated}
                    />
                  </div>

                  <span className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(c.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <h3 className="text-base font-bold text-navy-950 dark:text-white">{c.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                  {c.description}
                </p>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>{c.address} {c.landmark ? `• ${c.landmark}` : ''}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                      <ThumbsUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <strong>{c.upvotes || 0}</strong> supports
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/complaints/${c._id}`);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors cursor-pointer"
                    >
                      <span>View Details</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                </div>
              </SpotlightCard>
            ))}
          </div>
        )}
      </div>

      {/* Report Public Issue Modal */}
      <AnimatedModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        maxWidth="max-w-2xl"
      >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <PlusCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-navy-950 dark:text-white">Report a Public Issue</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Submit incident coordinates, details and evidence to municipal departments
                  </p>
                </div>
              </div>
              <button
                onClick={() => setReportModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleInitiateSubmit} className="space-y-4 text-xs">
              {/* Title Dropdown + Other */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Issue Title *
                </label>
                <select
                  required
                  value={titleSelect}
                  onChange={(e) => setTitleSelect(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-colors"
                >
                  <option value="">Select a civic issue title...</option>
                  {PRESET_ISSUE_TITLES.map((preset) => (
                    <option key={preset} value={preset}>
                      {preset}
                    </option>
                  ))}
                  <option value="Other">Other (Enter custom issue title)</option>
                </select>

                {titleSelect === 'Other' && (
                  <input
                    type="text"
                    required
                    minLength={3}
                    placeholder="Enter custom issue title (e.g. Fallen tree blocking Model Town lane)"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-colors"
                  />
                )}
              </div>

              {/* Description & AI Triage */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Detailed Description *
                  </label>
                  <button
                    type="button"
                    onClick={handleAiAutoTriage}
                    disabled={analyzingAi}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-[10px] shadow-xs hover:from-emerald-600 hover:to-teal-700 transition-all disabled:opacity-50 cursor-pointer"
                  >
                    <Sparkles className={`w-3 h-3 ${analyzingAi ? 'animate-spin' : ''}`} />
                    <span>{analyzingAi ? 'Analyzing...' : 'AI Auto-Classify & Prioritize'}</span>
                  </button>
                </div>
                <textarea
                  rows={3}
                  required
                  placeholder="Provide complete details on road hazard, water depth, traffic impediment, fallen poles..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 leading-relaxed transition-colors"
                />
              </div>

              {aiSuggestion && (
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200 text-[11px] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                    <span>
                      AI Auto-Selected: <strong>{aiSuggestion.category}</strong> (Priority: <strong>{aiSuggestion.priority}</strong>) • Recommended: <em>{aiSuggestion.department}</em>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAiSuggestion(null)}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold ml-2 cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* Category, Priority & City Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs"
                  >
                    {ISSUE_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Priority Level *
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold"
                  >
                    <option value="Low">Low Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="High">High Priority</option>
                    <option value="Critical">Critical (Immediate Hazard)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs"
                  />
                </div>
              </div>

              {/* Address & Landmark */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Street Address *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Near Gol Market, Model Town"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Landmark
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Opposite Krishna Mandir Gate"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* GPS Coordinate & Map Picker */}
              <MapCoordinatePicker
                coordinates={coordinates}
                onChange={setCoordinates}
                onAddressSelect={(name) => setLandmark(name)}
              />

              {/* Multiple Image Uploads */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Upload Evidence Photographs (Max 5)
                </label>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="w-full text-xs text-slate-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 dark:file:bg-emerald-950/50 file:text-emerald-700 dark:file:text-emerald-300 hover:file:bg-emerald-100 dark:hover:file:bg-emerald-900/50 cursor-pointer"
                />

                {filePreviews.length > 0 && (
                  <div className="flex items-center gap-2 mt-2.5 overflow-x-auto py-1">
                    {filePreviews.map((prev, i) => (
                      <div
                        key={i}
                        className="w-16 h-16 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 relative flex-shrink-0"
                      >
                        <img src={prev} alt="preview" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setReportModalOpen(false)}
                  className="px-4 py-2 font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all cursor-pointer"
                >
                  {submitting ? 'Checking & Submitting...' : 'Submit Issue'}
                </button>
              </div>
            </form>
      </AnimatedModal>

      {/* Duplicate Alert Modal */}
      {duplicateModalOpen && (
        <DuplicateAlertModal
          potentialDuplicates={potentialDuplicates}
          onClose={() => setDuplicateModalOpen(false)}
          onProceedAnyway={executeSubmit}
          onSupportExisting={handleSupportExisting}
        />
      )}
    </div>
  );
};
