export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  GOVERNMENT_OFFICER: 'GOVERNMENT_OFFICER',
  FIELD_WORKER: 'FIELD_WORKER',
  CITIZEN: 'CITIZEN',
  // Backwards compatibility aliases
  ADMIN: 'admin',
  DEPARTMENT: 'department',
};

export const ROLE_LABELS = {
  SUPER_ADMIN: 'Super Administrator',
  GOVERNMENT_OFFICER: 'Government Head Officer',
  FIELD_WORKER: 'Field Worker',
  CITIZEN: 'Citizen',
  admin: 'Super Administrator',
  department: 'Government Head Officer',
  field_worker: 'Field Worker',
  citizen: 'Citizen',
};

export const ROLE_DASHBOARDS = {
  SUPER_ADMIN: '/admin/dashboard',
  GOVERNMENT_OFFICER: '/government/dashboard',
  FIELD_WORKER: '/worker/dashboard',
  CITIZEN: '/citizen/dashboard',
  admin: '/admin/dashboard',
  department: '/government/dashboard',
  field_worker: '/worker/dashboard',
  citizen: '/citizen/dashboard',
};
