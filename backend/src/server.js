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

// Middleware
app.use(cors());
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
    const result = await pool.query(
      "SELECT current_database(), current_user, version()",
    );

    res.status(200).json({
      success: true,
      message: "Database connected successfully!",
      database: result.rows[0].current_database,
      user: result.rows[0].current_user,
      version: result.rows[0].version,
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

const server = app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// Graceful Shutdown
const shutdown = async () => {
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
