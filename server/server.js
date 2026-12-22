const path = require('path');
const dotenv = require('dotenv');

// Explicitly load server/.env before any submodules are required
dotenv.config({ path: path.join(__dirname, '.env') });

const http = require('http');
const { PORT } = require('./config/env');
const connectDB = require('./config/db');
const app = require('./app');
const { initSocket } = require('./socket');
const slaService = require('./services/slaService');

// Connect to Database and start server
const startServer = async () => {
  try {
    await connectDB();

    // Create HTTP Server for Express & Socket.io
    const server = http.createServer(app);

    // Initialize WebSockets
    initSocket(server);
    console.log('[CIVIX Socket] WebSocket real-time engine initialized.');

    // Start SLA background auto-escalation engine
    slaService.startSlaJob();

    server.listen(PORT, () => {
      console.log(`[CIVIX API] Server listening on port ${PORT}`);
      console.log(`[CIVIX API] Health check at http://localhost:${PORT}/api/health`);
    });

    // Handle Unhandled Promise Rejections
    process.on('unhandledRejection', (err) => {
      console.error(`[Fatal Error] Unhandled Rejection: ${err.message}`);
      server.close(() => process.exit(1));
    });

    // Handle SIGTERM graceful shutdown
    process.on('SIGTERM', () => {
      console.log('[CIVIX API] SIGTERM received. Shutting down gracefully...');
      server.close(() => {
        console.log('[CIVIX API] Process terminated.');
      });
    });
  } catch (error) {
    console.error(`[Server Start Error] ${error.message}`);
    process.exit(1);
  }
};

startServer();
