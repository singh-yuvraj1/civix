export const ISSUE_CATEGORIES = [
  {
    id: 'Road Damage',
    name: 'Road Damage & Potholes',
    description: 'Road damage, hazardous potholes, damaged footpaths, and signage issues.',
    icon: 'Car',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
  },
  {
    id: 'Garbage Collection',
    name: 'Garbage Collection & Sanitation',
    description: 'Overflowing dumpsters, uncollected waste, hazardous debris, and street sweeping.',
    icon: 'Trash2',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
  },
  {
    id: 'Water Leakage',
    name: 'Water Leakage & Supply',
    description: 'Pipeline leaks, drinking water contamination, low pressure, and broken valves.',
    icon: 'Droplets',
    badgeColor: 'bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800'
  },
  {
    id: 'Streetlight Problems',
    name: 'Streetlight & Electrical Issues',
    description: 'Dark streetlights, exposed live wires, damaged electrical junction poles.',
    icon: 'Zap',
    badgeColor: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-950/40 dark:text-yellow-300 dark:border-yellow-800'
  },
  {
    id: 'Drainage Issues',
    name: 'Drainage & Sewage Problems',
    description: 'Blocked stormwater drains, overflowing manholes, and urban waterlogging.',
    icon: 'Waves',
    badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800'
  },
  {
    id: 'Public Infrastructure',
    name: 'Public Infrastructure Damage',
    description: 'Damaged public parks, broken guardrails, boundary walls, and civic buildings.',
    icon: 'Building2',
    badgeColor: 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800'
  },
  {
    id: 'Other',
    name: 'Other Civic Concerns',
    description: 'Miscellaneous civic hazards or community complaints requiring municipal triage.',
    icon: 'AlertCircle',
    badgeColor: 'bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
  }
];

export const COMPLAINT_STATUSES = [
  'Submitted',
  'Under Review',
  'Assigned',
  'In Progress',
  'Resolved',
  'Rejected',
  'Reopened'
];

export const STATUS_CONFIG = {
  Submitted: {
    label: 'Submitted',
    color: 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    stepIndex: 1
  },
  'Under Review': {
    label: 'Under Review',
    color: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800',
    stepIndex: 2
  },
  Assigned: {
    label: 'Assigned',
    color: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800',
    stepIndex: 3
  },
  'In Progress': {
    label: 'In Progress',
    color: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800',
    stepIndex: 4
  },
  Resolved: {
    label: 'Resolved',
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
    stepIndex: 5
  },
  Rejected: {
    label: 'Rejected',
    color: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800',
    stepIndex: 0
  },
  Reopened: {
    label: 'Reopened',
    color: 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/40 dark:text-orange-300 dark:border-orange-800',
    stepIndex: 3
  },
  // Legacy aliases
  pending: {
    label: 'Submitted',
    color: 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    stepIndex: 1
  },
  in_progress: {
    label: 'In Progress',
    color: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800',
    stepIndex: 4
  },
  resolved: {
    label: 'Resolved',
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
    stepIndex: 5
  },
  rejected: {
    label: 'Rejected',
    color: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800',
    stepIndex: 0
  }
};

export const PRIORITY_CONFIG = {
  Low: { label: 'Low', color: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700' },
  Medium: { label: 'Medium', color: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800' },
  High: { label: 'High', color: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800' },
  Critical: { label: 'Critical', color: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800' },
  // Lowercase aliases
  low: { label: 'Low', color: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700' },
  medium: { label: 'Medium', color: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800' },
  high: { label: 'High', color: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800' },
  critical: { label: 'Critical', color: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800' }
};

export const WORKER_AVAILABILITY_CONFIG = {
  AVAILABLE: {
    label: 'Available',
    color: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
    dot: 'bg-emerald-500'
  },
  'ON SITE': {
    label: 'On Site',
    color: 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800',
    dot: 'bg-blue-500'
  },
  'ON LEAVE': {
    label: 'On Leave',
    color: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800',
    dot: 'bg-amber-500'
  },
  // Case-tolerant aliases
  Available: {
    label: 'Available',
    color: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
    dot: 'bg-emerald-500'
  },
  'On Assignment': {
    label: 'On Site',
    color: 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800',
    dot: 'bg-blue-500'
  },
  'On Leave': {
    label: 'On Leave',
    color: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800',
    dot: 'bg-amber-500'
  }
};

export const SLA_HOURS = {
  Critical: 24,
  High: 48,
  Medium: 120, // 5 days
  Low: 168 // 7 days
};

export const LUDHIANA_PRESETS = [
  { name: 'Model Town Gol Market', coordinates: [75.8340, 30.8920] },
  { name: 'Sarabha Nagar Market (Kipps Market)', coordinates: [75.8160, 30.8870] },
  { name: 'Clock Tower (Ghanta Ghar)', coordinates: [75.8573, 30.9080] },
  { name: 'Mata Rani Chowk (MC Zone-A HQ)', coordinates: [75.8550, 30.9110] },
  { name: 'Civil Lines (Club Road)', coordinates: [75.8420, 30.9020] },
  { name: 'Focal Point Phase V', coordinates: [75.9150, 30.8790] },
  { name: 'BRS Nagar (Block C)', coordinates: [75.8030, 30.8810] },
  { name: 'Dugri Urban Estate Phase 2', coordinates: [75.8450, 30.8650] },
  { name: 'Gill Road / Industrial Area B', coordinates: [75.8670, 30.8830] },
  { name: 'Pakhowal Road Canal Bridge', coordinates: [75.8230, 30.8680] }
];
