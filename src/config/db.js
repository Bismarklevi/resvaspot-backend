/**
 * resvaspot/backend/src/config/db.js
 * Mongoose connection with friendly logging and graceful shutdown.
 */

const mongoose = require("mongoose");
const {
  formatMongoConnectionError,
  getMongoOptions,
  getMongoUri,
} = require("./mongo");

const connectDB = async () => {
  const mongoUri = getMongoUri();

  try {
    const conn = await mongoose.connect(mongoUri, getMongoOptions());
    console.log(`  MongoDB connected -> ${conn.connection.host}`);
    return conn;
  } catch (err) {
    throw new Error(formatMongoConnectionError(err, mongoUri), { cause: err });
  }
};

// Graceful shutdown on CTRL+C
process.on("SIGINT", async () => {
  await mongoose.connection.close();
  console.log("\n  MongoDB connection closed (app shutdown)");
  process.exit(0);
});

module.exports = connectDB;
