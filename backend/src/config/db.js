const mongoose = require('mongoose');

/**
 * Establishes a connection to MongoDB (Atlas or local instance).
 * Uses strictQuery and clear logging so deployment issues surface immediately.
 */
async function connectDB(uri) {
  if (!uri) {
    throw new Error(
      'MONGODB_URI is not set. Copy backend/.env.example to backend/.env and configure your MongoDB connection string.'
    );
  }

  mongoose.set('strictQuery', true);

  const connection = await mongoose.connect(uri, {
    autoIndex: true,
    serverSelectionTimeoutMS: 10000,
  });

  console.log(
    `[DB] Connected to MongoDB host="${connection.connection.host}" db="${connection.connection.name}"`
  );

  return connection;
}

module.exports = connectDB;
