const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const logger = require("./config/logger");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(helmet()); // Security headers
app.use(cors()); // Enable CORS
app.use(morgan("combined", { stream: logger.stream })); // HTTP request logging to file
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Custom request logging middleware
app.use((req, res, next) => {
  const start = Date.now();

  // Log request details
  logger.info("Incoming request", {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.get("User-Agent"),
    timestamp: new Date().toISOString(),
  });

  // Log request body for POST/PUT requests (excluding sensitive data)
  if ((req.method === "POST" || req.method === "PUT") && req.body) {
    const sanitizedBody = { ...req.body };
    // Remove sensitive fields from logs
    if (sanitizedBody.password) delete sanitizedBody.password;
    if (sanitizedBody.token) delete sanitizedBody.token;
    if (sanitizedBody.secret) delete sanitizedBody.secret;

    logger.info("Request body", {
      method: req.method,
      url: req.originalUrl,
      body: sanitizedBody,
    });
  }

  // Override res.end to log response
  const originalEnd = res.end;
  res.end = function (chunk, encoding) {
    const duration = Date.now() - start;

    logger.info("Request completed", {
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip || req.connection.remoteAddress,
    });

    originalEnd.call(this, chunk, encoding);
  };

  next();
});

// Basic route
app.get("/", (req, res) => {
  logger.info("Root endpoint accessed", { ip: req.ip });
  res.json({
    message: "Welcome to AbroadKart Backend API",
    version: "1.0.0",
    status: "Server is running successfully!",
  });
});

// Health check endpoint
app.get("/health", (req, res) => {
  const uptime = process.uptime();
  const memoryUsage = process.memoryUsage();

  logger.info("Health check requested", {
    uptime: `${uptime}s`,
    memory: {
      used: Math.round(memoryUsage.heapUsed / 1024 / 1024),
      total: Math.round(memoryUsage.heapTotal / 1024 / 1024),
      external: Math.round(memoryUsage.external / 1024 / 1024),
    },
    environment: process.env.NODE_ENV || "development",
  });

  res.status(200).json({
    status: "OK",
    timestamp: new Date().toISOString(),
    uptime: uptime,
    memory: {
      used: Math.round(memoryUsage.heapUsed / 1024 / 1024),
      total: Math.round(memoryUsage.heapTotal / 1024 / 1024),
      external: Math.round(memoryUsage.external / 1024 / 1024),
    },
    environment: process.env.NODE_ENV || "development",
  });
});

// API routes
app.use("/api", require("./routes"));

// 404 handler
app.use("*", (req, res) => {
  logger.warn("Route not found", {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip || req.connection.remoteAddress,
  });

  res.status(404).json({
    error: "Route not found",
    message: `Cannot ${req.method} ${req.originalUrl}`,
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  const errorId = Math.random().toString(36).substr(2, 9);

  logger.error("Server error occurred", {
    errorId: errorId,
    message: err.message,
    stack: err.stack,
    method: req.method,
    url: req.originalUrl,
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.get("User-Agent"),
    timestamp: new Date().toISOString(),
  });

  res.status(500).json({
    error: "Something went wrong!",
    errorId: errorId,
    message:
      process.env.NODE_ENV === "development"
        ? err.message
        : "Internal server error",
  });
});

// Start server
app.listen(PORT, () => {
  logger.info("Server started successfully", {
    port: PORT,
    environment: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString(),
  });

  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`📡 API endpoints available at http://localhost:${PORT}/api`);
  console.log(`🏥 Health check available at http://localhost:${PORT}/health`);
  console.log(`📝 Logs are being written to the logs/ directory`);
});

module.exports = app;
