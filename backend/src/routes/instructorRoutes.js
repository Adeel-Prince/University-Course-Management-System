const express = require("express");

const router = express.Router();

const {
  getAllInstructors,
  getInstructorById,
  searchInstructors,
  createInstructor,
  updateInstructor,
  deleteInstructor,
} = require("../controllers/instructorController");

/**
 * @swagger
 * /api/instructors:
 *   get:
 *     summary: Get all instructors
 *     description: Retrieve all instructors along with their department information.
 *     tags:
 *       - Instructors
 *     responses:
 *       200:
 *         description: Instructors retrieved successfully.
 *       500:
 *         description: Failed to retrieve instructors.
 */
// GET all instructors
router.get("/", getAllInstructors);

/**
 * @swagger
 * /api/instructors:
 *   post:
 *     summary: Create a new instructor
 *     description: Add a new instructor to the university.
 *     tags:
 *       - Instructors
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
 *               - qualification
 *               - hire_date
 *               - department_id
 *             properties:
 *               first_name:
 *                 type: string
 *                 example: Usman
 *               last_name:
 *                 type: string
 *                 example: Farooq
 *               email:
 *                 type: string
 *                 format: email
 *                 example: usman.farooq@example.com
 *               phone:
 *                 type: string
 *                 example: "03001234567"
 *               qualification:
 *                 type: string
 *                 example: MS Computer Science
 *               hire_date:
 *                 type: string
 *                 format: date
 *                 example: "2025-01-15"
 *               salary:
 *                 type: number
 *                 example: 85000
 *               department_id:
 *                 type: integer
 *                 example: 1
 *               status:
 *                 type: string
 *                 example: Active
 *     responses:
 *       201:
 *         description: Instructor created successfully.
 *       400:
 *         description: Invalid instructor data.
 *       409:
 *         description: Instructor email already exists.
 *       500:
 *         description: Failed to create instructor.
 */
// CREATE new instructor
router.post("/", createInstructor);

/**
 * @swagger
 * /api/instructors/search:
 *   get:
 *     summary: Search instructors
 *     description: Search instructors by first name, last name, or email.
 *     tags:
 *       - Instructors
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
 *         description: Failed to search instructors.
 */
// SEARCH instructors
router.get("/search", searchInstructors);

/**
 * @swagger
 * /api/instructors/{id}:
 *   get:
 *     summary: Get instructor by ID
 *     description: Retrieve a specific instructor along with department information using instructor ID.
 *     tags:
 *       - Instructors
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Instructor ID
 *     responses:
 *       200:
 *         description: Instructor retrieved successfully.
 *       404:
 *         description: Instructor not found.
 *       500:
 *         description: Failed to retrieve instructor.
 */
// GET instructor by ID
router.get("/:id", getInstructorById);

/**
 * @swagger
 * /api/instructors/{id}:
 *   put:
 *     summary: Update instructor
 *     description: Update an existing instructor using its ID.
 *     tags:
 *       - Instructors
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Instructor ID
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
 *               - qualification
 *               - hire_date
 *               - department_id
 *             properties:
 *               first_name:
 *                 type: string
 *                 example: Usman
 *               last_name:
 *                 type: string
 *                 example: Farooq
 *               email:
 *                 type: string
 *                 format: email
 *                 example: usman.farooq@example.com
 *               phone:
 *                 type: string
 *                 example: "03001234567"
 *               qualification:
 *                 type: string
 *                 example: MS Computer Science
 *               hire_date:
 *                 type: string
 *                 format: date
 *                 example: "2025-01-15"
 *               salary:
 *                 type: number
 *                 example: 90000
 *               department_id:
 *                 type: integer
 *                 example: 1
 *               status:
 *                 type: string
 *                 example: Active
 *     responses:
 *       200:
 *         description: Instructor updated successfully.
 *       400:
 *         description: Invalid instructor data.
 *       404:
 *         description: Instructor not found.
 *       409:
 *         description: Instructor email already exists or update conflict.
 *       500:
 *         description: Failed to update instructor.
 */
// UPDATE instructor
router.put("/:id", updateInstructor);

/**
 * @swagger
 * /api/instructors/{id}:
 *   delete:
 *     summary: Delete instructor
 *     description: Delete an existing instructor using its ID.
 *     tags:
 *       - Instructors
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Instructor ID
 *     responses:
 *       200:
 *         description: Instructor deleted successfully.
 *       404:
 *         description: Instructor not found.
 *       409:
 *         description: Instructor cannot be deleted because it is referenced by courses.
 *       500:
 *         description: Failed to delete instructor.
 */
// DELETE instructor
router.delete("/:id", deleteInstructor);

module.exports = router;
