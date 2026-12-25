const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');

const { NODE_ENV } = require('./config/env');
const { isAllowedOrigin } = require('./utils/originHelper');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const { apiRateLimiter } = require('./middleware/rateLimiter');

// Import route modules
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const departmentRoutes = require('./routes/departmentRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const healthRoutes = require('./routes/healthRoutes');
const aiRoutes = require('./routes/aiRoutes');
const workerRoutes = require('./routes/workerRoutes');

const app = express();

// Trust reverse proxy headers (Render, Vercel, Nginx) for rate limiting & secure cookies
app.set('trust proxy', 1);

app.set('trust proxy', 1);

// Security HTTP headers (allow cross-origin resource usage for Vercel + Render)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);

// ========================================
// CORS CONFIGURATION
// ========================================

app.use(
  cors({
    origin: (origin, callback) => {
      if (isAllowedOrigin(origin)) {
        return callback(null, true);
      }

      console.error(`[CORS] Blocked origin: ${origin}`);
      return callback(new Error('Blocked by CORS policy'));
    },

    credentials: true,

    methods: [
      'GET',
      'POST',
      'PUT',
      'PATCH',
      'DELETE',
      'OPTIONS'
    ],

    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Requested-With'
    ]
  })
);

// ========================================
// LOGGING
// ========================================

if (NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ========================================
// REQUEST PARSERS
// ========================================

app.use(express.json({ limit: '10mb' }));

app.use(
  express.urlencoded({
    extended: true,
    limit: '10mb'
  })
);

app.use(cookieParser());

// ========================================
// RATE LIMITING
// ========================================

app.use('/api', apiRateLimiter);

// ========================================
// API ROUTES
// ========================================

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/workers', workerRoutes);
app.use('/api/ai', aiRoutes);

// ========================================
// ROOT ROUTE
// ========================================

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'CIVIX - Smart Public Issue Management Platform API is running.',
    documentation: '/api/health',
    version: '1.0.0'
  });
});

// ========================================
// ERROR HANDLING
// ========================================

app.use(notFound);
app.use(errorHandler);

module.exports = app;