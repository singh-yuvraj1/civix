const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { NODE_ENV } = require('../config/env');
const { successResponse } = require('../utils/responseHandler');

/**
 * @route   GET /api/health
 * @desc    System health check endpoint
 * @access  Public
 */
router.get('/', (req, res) => {
  const dbState = mongoose.connection.readyState;
  const statusMap = {
    0: 'Disconnected',
    1: 'Connected',
    2: 'Connecting',
    3: 'Disconnecting'
  };

  const host = mongoose.connection.host || '';
  const isAtlas = host.includes('mongodb.net');

  const healthData = {
    status: dbState === 1 ? 'OK' : 'DEGRADED',
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    environment: NODE_ENV,
    database: {
      status: statusMap[dbState] || 'Unknown',
      readyState: dbState,
      provider: isAtlas ? 'MongoDB Atlas (Cloud)' : 'Local MongoDB',
      database: mongoose.connection.name || 'civix'
    },
    version: '1.0.0-phase1'
  };

  const statusCode = dbState === 1 ? 200 : 503;
  return successResponse(res, statusCode, 'CIVIX API Health Status', healthData);
});

module.exports = router;
