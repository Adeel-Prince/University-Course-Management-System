const express = require("express");
const router = express.Router();

const {
  getAllEnrollments,
  getEnrollmentById,
  searchEnrollments,
  createEnrollment,
  updateEnrollment,
  deleteEnrollment,
} = require("../controllers/enrollmentController");

/**
 * @swagger
 * /api/enrollments:
 *   get:
 *     summary: Get all enrollments
 *     description: Retrieve all enrollments along with student and course information.
 *     tags:
 *       - Enrollments
 *     responses:
 *       200:
 *         description: Enrollments retrieved successfully.
 *       500:
 *         description: Failed to retrieve enrollments.
 */
// Get all Enrollments
router.get("/", getAllEnrollments);

/**
 * @swagger
 * /api/enrollments:
 *   post:
 *     summary: Create a new enrollment
 *     description: Enroll a student in a university course.
 *     tags:
 *       - Enrollments
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - student_id
 *               - course_id
 *               - enrollment_date
 *               - semester
 *               - academic_year
 *               - status
 *             properties:
 *               student_id:
 *                 type: integer
 *                 example: 1
 *               course_id:
 *                 type: integer
 *                 example: 3
 *               enrollment_date:
 *                 type: string
 *                 format: date
 *                 example: "2026-11-27"
 *               semester:
 *                 type: string
 *                 enum:
 *                   - Spring
 *                   - Summer
 *                   - Fall
 *                 example: Fall
 *               academic_year:
 *                 type: string
 *                 example: "2026-2027"
 *               status:
 *                 type: string
 *                 example: Enrolled
 *     responses:
 *       201:
 *         description: Enrollment created successfully.
 *       400:
 *         description: Invalid enrollment data.
 *       409:
 *         description: Student is already enrolled in this course for the selected semester and academic year.
 *       500:
 *         description: Failed to create enrollment.
 */
// Create Enrollment
router.post("/", createEnrollment);

/**
 * @swagger
 * /api/enrollments/search:
 *   get:
 *     summary: Search enrollments
 *     description: Search enrollments by student name, course code, course name, or enrollment ID.
 *     tags:
 *       - Enrollments
 *     parameters:
 *       - in: query
 *         name: search
 *         required: true
 *         schema:
 *           type: string
 *         description: Search keyword
 *     responses:
 *       200:
 *         description: Search results retrieved successfully.
 *       400:
 *         description: Search keyword is required.
 *       500:
 *         description: Failed to search enrollments.
 */
// Search Enrollments
router.get("/search", searchEnrollments);

/**
 * @swagger
 * /api/enrollments/{id}:
 *   get:
 *     summary: Get enrollment by ID
 *     description: Retrieve a specific enrollment along with student and course information using enrollment ID.
 *     tags:
 *       - Enrollments
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Enrollment ID
 *     responses:
 *       200:
 *         description: Enrollment retrieved successfully.
 *       404:
 *         description: Enrollment not found.
 *       500:
 *         description: Failed to retrieve enrollment.
 */
// Get Enrollment by ID
router.get("/:id", getEnrollmentById);

/**
 * @swagger
 * /api/enrollments/{id}:
 *   put:
 *     summary: Update enrollment
 *     description: Update an existing student enrollment using its ID.
 *     tags:
 *       - Enrollments
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Enrollment ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - student_id
 *               - course_id
 *               - enrollment_date
 *               - semester
 *               - academic_year
 *               - status
 *             properties:
 *               student_id:
 *                 type: integer
 *                 example: 1
 *               course_id:
 *                 type: integer
 *                 example: 3
 *               enrollment_date:
 *                 type: string
 *                 format: date
 *                 example: "2026-11-27"
 *               semester:
 *                 type: string
 *                 enum:
 *                   - Spring
 *                   - Summer
 *                   - Fall
 *                 example: Fall
 *               academic_year:
 *                 type: string
 *                 example: "2026-2027"
 *               status:
 *                 type: string
 *                 example: Enrolled
 *     responses:
 *       200:
 *         description: Enrollment updated successfully.
 *       400:
 *         description: Invalid enrollment data.
 *       404:
 *         description: Enrollment not found.
 *       409:
 *         description: Enrollment conflicts with an existing record.
 *       500:
 *         description: Failed to update enrollment.
 */
// Update Enrollment
router.put("/:id", updateEnrollment);

/**
 * @swagger
 * /api/enrollments/{id}:
 *   delete:
 *     summary: Delete enrollment
 *     description: Delete an existing student enrollment using its ID.
 *     tags:
 *       - Enrollments
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Enrollment ID
 *     responses:
 *       200:
 *         description: Enrollment deleted successfully.
 *       404:
 *         description: Enrollment not found.
 *       409:
 *         description: Enrollment cannot be deleted because it is referenced by grade records.
 *       500:
 *         description: Failed to delete enrollment.
 */
// Delete Enrollment
router.delete("/:id", deleteEnrollment);

module.exports = router;
