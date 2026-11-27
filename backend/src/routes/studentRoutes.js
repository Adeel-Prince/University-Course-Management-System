const express = require("express");

const router = express.Router();

const {
  getAllStudents,
  getStudentById,
  searchStudents,
  filterStudents,
  createStudent,
  updateStudent,
  deleteStudent,
} = require("../controllers/studentController");
/**
 * @swagger
 * /api/students:
 *   get:
 *     summary: Get all students
 *     description: Retrieve all students with their department information.
 *     tags:
 *       - Students
 *     responses:
 *       200:
 *         description: Students retrieved successfully.
 *       500:
 *         description: Failed to retrieve students.
 */

// GET all students
router.get("/", getAllStudents);

/**
 * @swagger
 * /api/students:
 *   post:
 *     summary: Create a new student
 *     description: Register a new student in the university.
 *     tags:
 *       - Students
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - first_name
 *               - last_name
 *               - email
 *               - gender
 *               - date_of_birth
 *               - department_id
 *             properties:
 *               first_name:
 *                 type: string
 *                 example: Ali
 *               last_name:
 *                 type: string
 *                 example: Hassan
 *               email:
 *                 type: string
 *                 example: ali.hassan@example.com
 *               phone:
 *                 type: string
 *                 example: "03001234567"
 *               gender:
 *                 type: string
 *                 example: Male
 *               date_of_birth:
 *                 type: string
 *                 format: date
 *                 example: "2002-05-15"
 *               department_id:
 *                 type: integer
 *                 example: 1
 *               status:
 *                 type: string
 *                 example: Active
 *     responses:
 *       201:
 *         description: Student created successfully.
 *       400:
 *         description: Invalid student data.
 *       409:
 *         description: Email already exists.
 *       500:
 *         description: Failed to create student.
 */
// CREATE new student
router.post("/", createStudent);

/**
 * @swagger
 * /api/students/search:
 *   get:
 *     summary: Search students
 *     description: Search students by first name, last name, or email.
 *     tags:
 *       - Students
 *     parameters:
 *       - in: query
 *         name: search
 *         required: true
 *         schema:
 *           type: string
 *         description: Search term
 *     responses:
 *       200:
 *         description: Search results retrieved successfully.
 *       400:
 *         description: Search term is required.
 *       500:
 *         description: Failed to search students.
 */
// SEARCH students
router.get("/search", searchStudents);

/**
 * @swagger
 * /api/students/filter:
 *   get:
 *     summary: Filter students
 *     description: Filter students by department ID and status.
 *     tags:
 *       - Students
 *     parameters:
 *       - in: query
 *         name: department
 *         required: false
 *         schema:
 *           type: integer
 *         description: Department ID
 *       - in: query
 *         name: status
 *         required: false
 *         schema:
 *           type: string
 *         description: Student status
 *     responses:
 *       200:
 *         description: Filtered students retrieved successfully.
 *       500:
 *         description: Failed to filter students.
 */
// FILTER students
router.get("/filter", filterStudents);

/**
 * @swagger
 * /api/students/{id}:
 *   get:
 *     summary: Get student by ID
 *     description: Retrieve a specific student using their student ID.
 *     tags:
 *       - Students
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Student ID
 *     responses:
 *       200:
 *         description: Student retrieved successfully.
 *       400:
 *         description: Invalid student ID.
 *       404:
 *         description: Student not found.
 *       500:
 *         description: Failed to retrieve student.
 */
// GET student by ID
router.get("/:id", getStudentById);

/**
 * @swagger
 * /api/students/{id}:
 *   put:
 *     summary: Update student
 *     description: Update an existing student's information using student ID.
 *     tags:
 *       - Students
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Student ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - first_name
 *               - last_name
 *               - email
 *               - gender
 *               - date_of_birth
 *               - department_id
 *             properties:
 *               first_name:
 *                 type: string
 *                 example: Ali
 *               last_name:
 *                 type: string
 *                 example: Hassan
 *               email:
 *                 type: string
 *                 example: ali.hassan@example.com
 *               phone:
 *                 type: string
 *                 example: "03001234567"
 *               gender:
 *                 type: string
 *                 example: Male
 *               date_of_birth:
 *                 type: string
 *                 format: date
 *                 example: "2002-05-15"
 *               department_id:
 *                 type: integer
 *                 example: 1
 *               status:
 *                 type: string
 *                 example: Active
 *     responses:
 *       200:
 *         description: Student updated successfully.
 *       400:
 *         description: Invalid student data.
 *       404:
 *         description: Student not found.
 *       409:
 *         description: Email already exists.
 *       500:
 *         description: Failed to update student.
 */
// UPDATE student
router.put("/:id", updateStudent);

/**
 * @swagger
 * /api/students/{id}:
 *   delete:
 *     summary: Delete student
 *     description: Delete an existing student using student ID.
 *     tags:
 *       - Students
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Student ID
 *     responses:
 *       200:
 *         description: Student deleted successfully.
 *       400:
 *         description: Invalid student ID.
 *       404:
 *         description: Student not found.
 *       409:
 *         description: Student cannot be deleted because related records exist.
 *       500:
 *         description: Failed to delete student.
 */
// DELETE student
router.delete("/:id", deleteStudent);

module.exports = router;
