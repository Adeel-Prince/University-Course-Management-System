const express = require("express");

const router = express.Router();

const {
  getAllDepartments,
  getDepartmentById,
  searchDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} = require("../controllers/departmentController");

/**
 * @swagger
 * /api/departments:
 *   get:
 *     summary: Get all departments
 *     description: Retrieve all university departments.
 *     tags:
 *       - Departments
 *     responses:
 *       200:
 *         description: Departments retrieved successfully.
 *       500:
 *         description: Failed to retrieve departments.
 */
// GET all departments
router.get("/", getAllDepartments);

/**
 * @swagger
 * /api/departments:
 *   post:
 *     summary: Create a new department
 *     description: Add a new department to the university.
 *     tags:
 *       - Departments
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - department_name
 *             properties:
 *               department_name:
 *                 type: string
 *                 example: Artificial Intelligence
 *               building:
 *                 type: string
 *                 example: Block A
 *               budget:
 *                 type: number
 *                 example: 500000
 *     responses:
 *       201:
 *         description: Department created successfully.
 *       400:
 *         description: Invalid department data.
 *       409:
 *         description: Department already exists.
 *       500:
 *         description: Failed to create department.
 */
// CREATE new department
router.post("/", createDepartment);

/**
 * @swagger
 * /api/departments/search:
 *   get:
 *     summary: Search departments
 *     description: Search departments by department name or building.
 *     tags:
 *       - Departments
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
 *         description: Failed to search departments.
 */
// SEARCH departments
router.get("/search", searchDepartments);

/**
 * @swagger
 * /api/departments/{id}:
 *   get:
 *     summary: Get department by ID
 *     description: Retrieve a specific department using its ID.
 *     tags:
 *       - Departments
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Department ID
 *     responses:
 *       200:
 *         description: Department retrieved successfully.
 *       404:
 *         description: Department not found.
 *       500:
 *         description: Failed to retrieve department.
 */
// GET department by ID
router.get("/:id", getDepartmentById);

/**
 * @swagger
 * /api/departments/{id}:
 *   put:
 *     summary: Update department
 *     description: Update an existing department using its ID.
 *     tags:
 *       - Departments
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Department ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - department_name
 *             properties:
 *               department_name:
 *                 type: string
 *                 example: Software Engineering
 *               building:
 *                 type: string
 *                 example: Block B
 *               budget:
 *                 type: number
 *                 example: 750000
 *     responses:
 *       200:
 *         description: Department updated successfully.
 *       400:
 *         description: Invalid department data.
 *       404:
 *         description: Department not found.
 *       409:
 *         description: Department cannot be updated due to a conflict.
 *       500:
 *         description: Failed to update department.
 */
// UPDATE department
router.put("/:id", updateDepartment);

/**
 * @swagger
 * /api/departments/{id}:
 *   delete:
 *     summary: Delete department
 *     description: Delete an existing department using its ID.
 *     tags:
 *       - Departments
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Department ID
 *     responses:
 *       200:
 *         description: Department deleted successfully.
 *       404:
 *         description: Department not found.
 *       409:
 *         description: Department cannot be deleted because it is referenced by other records.
 *       500:
 *         description: Failed to delete department.
 */
// DELETE department
router.delete("/:id", deleteDepartment);

module.exports = router;
