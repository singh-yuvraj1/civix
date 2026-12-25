const { CLIENT_URL, SOCKET_CORS_ORIGIN } = require('../config/env');

const parseOriginList = (value) => {
  if (!value) return [];
  return String(value)
    .split(',')
    .map((item) => item.trim().replace(/\/$/, ''))
    .filter(Boolean);
};

const getAllowedExactOrigins = () => {
  return Array.from(
    new Set([
      ...parseOriginList(CLIENT_URL),
      ...parseOriginList(SOCKET_CORS_ORIGIN),
      'http://localhost:5173',
      'http://localhost:3000',
      'http://127.0.0.1:5173'
    ])
  );
};

/**
 * Validates whether an origin belongs to configured client URLs, local dev,
 * or this project's Vercel production/preview deployments.
 */
const isAllowedOrigin = (origin) => {
  if (!origin) return true;

  const normalized = String(origin).trim().replace(/\/$/, '');
  const exactOrigins = getAllowedExactOrigins();

  if (exactOrigins.includes(normalized)) {
    return true;
  }

  const isLocalDev = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(normalized);
  const isProjectVercel = /^https:\/\/civix[a-z0-9-]*\.vercel\.app$/i.test(normalized);

  return isLocalDev || isProjectVercel;
};

module.exports = {
  isAllowedOrigin,
  getAllowedExactOrigins
};
