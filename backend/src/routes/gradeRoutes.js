const express = require("express");
const router = express.Router();

const {
  getAllGrades,
  getGradeById,
  searchGrades,
  createGrade,
  updateGrade,
  deleteGrade,
} = require("../controllers/gradeController");

/**
 * @swagger
 * /api/grades:
 *   get:
 *     summary: Get all grades
 *     description: Retrieve all student grades along with enrollment, student, and course information.
 *     tags:
 *       - Grades
 *     responses:
 *       200:
 *         description: Grades retrieved successfully.
 *       500:
 *         description: Failed to retrieve grades.
 */
// Get All Grades
router.get("/", getAllGrades);

/**
 * @swagger
 * /api/grades:
 *   post:
 *     summary: Create a new grade
 *     description: Add a grade record for a student enrollment.
 *     tags:
 *       - Grades
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - enrollment_id
 *               - marks_obtained
 *               - total_marks
 *               - letter_grade
 *               - result_date
 *             properties:
 *               enrollment_id:
 *                 type: integer
 *                 example: 1
 *               marks_obtained:
 *                 type: number
 *                 example: 85
 *               total_marks:
 *                 type: number
 *                 example: 100
 *               letter_grade:
 *                 type: string
 *                 enum:
 *                   - A+
 *                   - A
 *                   - B
 *                   - C
 *                   - D
 *                 example: A
 *               remarks:
 *                 type: string
 *                 example: Excellent performance
 *               result_date:
 *                 type: string
 *                 format: date
 *                 example: "2026-11-27"
 *     responses:
 *       201:
 *         description: Grade created successfully.
 *       400:
 *         description: Invalid grade data.
 *       409:
 *         description: A grade already exists for this enrollment.
 *       500:
 *         description: Failed to create grade.
 */
// Create Grade
router.post("/", createGrade);

/**
 * @swagger
 * /api/grades/search:
 *   get:
 *     summary: Search grades
 *     description: Search grades by grade ID, enrollment ID, student name, course code, course name, letter grade, or remarks.
 *     tags:
 *       - Grades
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
 *         description: Failed to search grades.
 */
// Search Grade
router.get("/search", searchGrades);

/**
 * @swagger
 * /api/grades/{id}:
 *   get:
 *     summary: Get grade by ID
 *     description: Retrieve a specific grade along with student, course, and enrollment information using grade ID.
 *     tags:
 *       - Grades
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Grade ID
 *     responses:
 *       200:
 *         description: Grade retrieved successfully.
 *       404:
 *         description: Grade not found.
 *       500:
 *         description: Failed to retrieve grade.
 */
// Get Grade By ID
router.get("/:id", getGradeById);

/**
 * @swagger
 * /api/grades/{id}:
 *   put:
 *     summary: Update grade
 *     description: Update an existing student grade using its ID.
 *     tags:
 *       - Grades
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Grade ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - enrollment_id
 *               - marks_obtained
 *               - total_marks
 *               - letter_grade
 *               - result_date
 *             properties:
 *               enrollment_id:
 *                 type: integer
 *                 example: 1
 *               marks_obtained:
 *                 type: number
 *                 example: 90
 *               total_marks:
 *                 type: number
 *                 example: 100
 *               letter_grade:
 *                 type: string
 *                 enum:
 *                   - A+
 *                   - A
 *                   - B
 *                   - C
 *                   - D
 *                 example: A+
 *               remarks:
 *                 type: string
 *                 example: Outstanding performance
 *               result_date:
 *                 type: string
 *                 format: date
 *                 example: "2026-11-27"
 *     responses:
 *       200:
 *         description: Grade updated successfully.
 *       400:
 *         description: Invalid grade data.
 *       404:
 *         description: Grade not found.
 *       409:
 *         description: Another grade already exists for this enrollment.
 *       500:
 *         description: Failed to update grade.
 */
// Update Grade
router.put("/:id", updateGrade);

/**
 * @swagger
 * /api/grades/{id}:
 *   delete:
 *     summary: Delete grade
 *     description: Delete an existing student grade using its ID.
 *     tags:
 *       - Grades
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Grade ID
 *     responses:
 *       200:
 *         description: Grade deleted successfully.
 *       404:
 *         description: Grade not found.
 *       500:
 *         description: Failed to delete grade.
 */
// Delete Grade
router.delete("/:id", deleteGrade);

module.exports = router;
