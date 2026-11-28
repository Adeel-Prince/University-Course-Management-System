require("dotenv").config();

const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");

const pool = require("./config/db");
const swaggerSpec = require("./config/swagger");

const studentRoutes = require("./routes/studentRoutes");
const departmentRoutes = require("./routes/departmentRoutes");
const instructorRoutes = require("./routes/instructorRoutes");
const courseRoutes = require("./routes/courseRoutes");
const enrollmentRoutes = require("./routes/enrollmentRoutes");
const gradeRoutes = require("./routes/gradeRoutes");

const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();

// Allowed frontend origins
const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim());

// Middleware
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header (e.g. Postman)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
  }),
);

app.use(express.json());

// Swagger API Documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Welcome Route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "University Course Management System API is running!",
  });
});

// Database Health Check
/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Check API and database health
 *     description: Verify that the backend API is running and connected to PostgreSQL.
 *     tags:
 *       - Health Check
 *     responses:
 *       200:
 *         description: API and database are working successfully.
 *       500:
 *         description: Database connection failed.
 */
app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    res.status(200).json({
      success: true,
      message: "API and database are working successfully!",
    });
  } catch (error) {
    console.error("Database connection error:", error.message);

    res.status(500).json({
      success: false,
      message: "Database connection failed!",
    });
  }
});

// API Routes
app.use("/api/students", studentRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/instructors", instructorRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/enrollments", enrollmentRoutes);
app.use("/api/grades", gradeRoutes);

// Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});

// Graceful Shutdown
const shutdown = () => {
  console.log("Shutting down server...");

  server.close(async () => {
    try {
      await pool.end();
      console.log("PostgreSQL connection pool closed.");
      process.exit(0);
    } catch (error) {
      console.error("Error closing PostgreSQL pool:", error.message);
      process.exit(1);
    }
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
