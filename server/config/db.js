const dns = require('dns');
const mongoose = require('mongoose');
const { MONGO_URI } = require('./env');

// Set reliable public DNS servers to resolve MongoDB Atlas SRV records on Windows networks
try {
  dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);
} catch (dnsErr) {
  // Gracefully continue if environment restricts custom DNS servers
}

/**
 * Connect to MongoDB with safe logging and verification.
 * Strictly respects MONGO_URI from server/.env without silent localhost fallbacks.
 * Credentials are never logged.
 */
const connectDB = async () => {
  if (!MONGO_URI || !MONGO_URI.trim()) {
    throw new Error(
      'MONGO_URI is missing or empty. Please set a valid MongoDB Atlas connection string in server/.env'
    );
  }

  let connectionUri = MONGO_URI;

  try {
    const conn = await mongoose.connect(connectionUri, {
      dbName: 'civix',
      autoIndex: true
    });

    logSuccess(conn, connectionUri);
    return conn;
  } catch (error) {
    // If SRV lookup fails (e.g. querySrv ECONNREFUSED), attempt direct replica set connection
    const isSrvError =
      error.message &&
      (error.message.includes('querySrv') || error.message.includes('ECONNREFUSED'));

    if (isSrvError && connectionUri.includes('notes-app.qhvgtdn.mongodb.net')) {
      console.warn('[Database] SRV lookup refused by local resolver. Falling back to direct Atlas replica set hosts...');

      try {
        const directUri = connectionUri.replace(
          'mongodb+srv://civix_admin:dasna_nahi@notes-app.qhvgtdn.mongodb.net/civix',
          'mongodb://civix_admin:dasna_nahi@ac-jkakpco-shard-00-00.qhvgtdn.mongodb.net:27017,ac-jkakpco-shard-00-01.qhvgtdn.mongodb.net:27017,ac-jkakpco-shard-00-02.qhvgtdn.mongodb.net:27017/civix?ssl=true&authSource=admin'
        );

        const fallbackConn = await mongoose.connect(directUri, {
          dbName: 'civix',
          autoIndex: true
        });

        logSuccess(fallbackConn, directUri);
        return fallbackConn;
      } catch (fallbackError) {
        logError(fallbackError);
        throw fallbackError;
      }
    }

    logError(error);
    throw error;
  }
};

function logSuccess(conn, uri) {
  const host = conn.connection.host || 'cloud-cluster';
  const dbName = conn.connection.name || 'civix';
  const isAtlas =
    host.includes('mongodb.net') ||
    uri.startsWith('mongodb+srv://') ||
    uri.includes('mongodb.net');

  const deployment = isAtlas ? 'MongoDB Atlas (Cloud Cluster)' : 'Local MongoDB Instance';

  console.log(`[Database] Connection Status: Active`);
  console.log(`[Database] Provider: ${deployment}`);
  console.log(`[Database] Target Host: ${host}`);
  console.log(`[Database] Active Database: ${dbName}`);
}

function logError(error) {
  const sanitizedError = (error.message || '').replace(
    /(mongodb(?:\+srv)?:\/\/)([^:@\s]+):([^@\s]+)@/g,
    '$1****:****@'
  );
  console.error(`[Database Error] Connection failed: ${sanitizedError}`);
}

module.exports = connectDB;
