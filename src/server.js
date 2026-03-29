/**
 * resvaspot/backend/src/server.js
 * Express application entry point.
 * Wires together middleware, all API routes, and error handling.
 */

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const connectDB = require("./config/db");
const { getRuntimeEnvironment, isProductionRuntime } = require("./config/runtime");
const errorHandler = require("./middleware/error");
const { getMongoUri, maskMongoUri } = require("./config/mongo");

const authRoutes = require("./routes/auth");
const serviceRoutes = require("./routes/services");
const bookingRoutes = require("./routes/bookings");
const productRoutes = require("./routes/products");
const messageRoutes = require("./routes/messages");
const calendarRoutes = require("./routes/calendar");

const app = express();
const runtimeEnvironment = getRuntimeEnvironment();

const allowedOrigins = (process.env.ALLOWED_ORIGINS || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (for example curl, mobile apps, same-origin)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      callback(new Error(`CORS policy: origin '${origin}' is not allowed`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

if (!isProductionRuntime()) {
  app.use(morgan("dev"));
}

app.get("/api/health", (_, res) => {
  res.json({
    status: "ok",
    service: "Resvaspot API",
    timestamp: new Date().toISOString(),
    environment: runtimeEnvironment,
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/products", productRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/calendar", calendarRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    const server = app.listen(PORT, () => {
      console.log("\n+------------------------------------------+");
      console.log("|          Resvaspot API Server            |");
      console.log("+------------------------------------------+");
      console.log(`  Listening  : http://localhost:${PORT}`);
      console.log(`  Health     : http://localhost:${PORT}/api/health`);
      console.log(`  Environment: ${runtimeEnvironment}`);
      console.log(`  Database   : ${maskMongoUri(getMongoUri())}\n`);
    });

    server.on("error", (err) => {
      if (err.code === "EADDRINUSE") {
        console.error(
          `Port ${PORT} is already in use. Stop the other process using that port or set PORT to a different value in backend/.env (for example, PORT=5001).`
        );
        process.exit(1);
      }

      console.error("Server failed to start:", err);
      process.exit(1);
    });
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
};

startServer();
