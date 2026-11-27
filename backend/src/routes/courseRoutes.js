const express = require("express");
const router = express.Router();

const {
  getAllCourses,
  getCourseById,
  searchCourses,
  createCourse,
  updateCourse,
  deleteCourse,
} = require("../controllers/courseController");

/**
 * @swagger
 * /api/courses:
 *   get:
 *     summary: Get all courses
 *     description: Retrieve all courses along with department and instructor information.
 *     tags:
 *       - Courses
 *     responses:
 *       200:
 *         description: Courses retrieved successfully.
 *       500:
 *         description: Failed to retrieve courses.
 */
// Get All Courses
router.get("/", getAllCourses);

/**
 * @swagger
 * /api/courses:
 *   post:
 *     summary: Create a new course
 *     description: Add a new course to the university.
 *     tags:
 *       - Courses
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - course_code
 *               - course_name
 *               - credit_hours
 *               - fee
 *               - department_id
 *               - instructor_id
 *             properties:
 *               course_code:
 *                 type: string
 *                 example: SE301
 *               course_name:
 *                 type: string
 *                 example: Software Testing
 *               description:
 *                 type: string
 *                 example: Introduction to software testing techniques.
 *               credit_hours:
 *                 type: integer
 *                 example: 3
 *               fee:
 *                 type: number
 *                 example: 15000
 *               department_id:
 *                 type: integer
 *                 example: 1
 *               instructor_id:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       201:
 *         description: Course created successfully.
 *       400:
 *         description: Invalid course data.
 *       409:
 *         description: Course code already exists.
 *       500:
 *         description: Failed to create course.
 */
// Create Course
router.post("/", createCourse);

/**
 * @swagger
 * /api/courses/search:
 *   get:
 *     summary: Search courses
 *     description: Search courses by course code, course name, or description.
 *     tags:
 *       - Courses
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
 *         description: Failed to search courses.
 */
// Search Course
router.get("/search", searchCourses);

/**
 * @swagger
 * /api/courses/{id}:
 *   get:
 *     summary: Get course by ID
 *     description: Retrieve a specific course along with department and instructor information using course ID.
 *     tags:
 *       - Courses
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Course ID
 *     responses:
 *       200:
 *         description: Course retrieved successfully.
 *       404:
 *         description: Course not found.
 *       500:
 *         description: Failed to retrieve course.
 */
// GET Course by ID
router.get("/:id", getCourseById);

/**
 * @swagger
 * /api/courses/{id}:
 *   put:
 *     summary: Update course
 *     description: Update an existing course using its ID.
 *     tags:
 *       - Courses
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Course ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - course_code
 *               - course_name
 *               - credit_hours
 *               - fee
 *               - department_id
 *               - instructor_id
 *             properties:
 *               course_code:
 *                 type: string
 *                 example: SE301
 *               course_name:
 *                 type: string
 *                 example: Software Testing
 *               description:
 *                 type: string
 *                 example: Advanced software testing techniques.
 *               credit_hours:
 *                 type: integer
 *                 example: 3
 *               fee:
 *                 type: number
 *                 example: 18000
 *               department_id:
 *                 type: integer
 *                 example: 1
 *               instructor_id:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       200:
 *         description: Course updated successfully.
 *       400:
 *         description: Invalid course data.
 *       404:
 *         description: Course not found.
 *       409:
 *         description: Course code already exists or update conflict.
 *       500:
 *         description: Failed to update course.
 */
// Update Course
router.put("/:id", updateCourse);

/**
 * @swagger
 * /api/courses/{id}:
 *   delete:
 *     summary: Delete course
 *     description: Delete an existing course using its ID.
 *     tags:
 *       - Courses
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Course ID
 *     responses:
 *       200:
 *         description: Course deleted successfully.
 *       404:
 *         description: Course not found.
 *       409:
 *         description: Course cannot be deleted because it is referenced by enrollments.
 *       500:
 *         description: Failed to delete course.
 */
// Delete course
router.delete("/:id", deleteCourse);

module.exports = router;