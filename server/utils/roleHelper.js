/**
 * Role normalization and permission helpers for CIVIX
 * Supports canonical uppercase (SUPER_ADMIN, GOVERNMENT_OFFICER, FIELD_WORKER, CITIZEN)
 * and legacy lowercase aliases (admin, department, field_worker, citizen).
 */

const normalizeRole = (role) => {
  if (!role) return '';
  const r = role.toString().trim().toLowerCase().replace(/_/g, '');
  if (r === 'superadmin' || r === 'admin') return 'super_admin';
  if (r === 'governmentofficer' || r === 'department') return 'government_officer';
  if (r === 'fieldworker') return 'field_worker';
  if (r === 'citizen') return 'citizen';
  return r;
};

const isSuperAdmin = (role) => normalizeRole(role) === 'super_admin';
const isGovernmentOfficer = (role) => normalizeRole(role) === 'government_officer';
const isFieldWorker = (role) => normalizeRole(role) === 'field_worker';
const isCitizen = (role) => normalizeRole(role) === 'citizen';

// Query arrays for Mongoose { role: { $in: [...] } }
const ADMIN_ROLES = ['SUPER_ADMIN', 'admin', 'super_admin'];
const GOV_ROLES = ['GOVERNMENT_OFFICER', 'department', 'government_officer'];
const WORKER_ROLES = ['FIELD_WORKER', 'field_worker'];
const CITIZEN_ROLES = ['CITIZEN', 'citizen'];

module.exports = {
  normalizeRole,
  isSuperAdmin,
  isGovernmentOfficer,
  isFieldWorker,
  isCitizen,
  ADMIN_ROLES,
  GOV_ROLES,
  WORKER_ROLES,
  CITIZEN_ROLES
};
