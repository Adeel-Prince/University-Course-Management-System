const pool = require("../config/db");

// Get all courses
const getAllCourses = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        c.course_id,
        c.course_code,
        c.course_name,
        c.description,
        c.credit_hours,
        c.fee,
        c.department_id,
        d.department_name,
        c.instructor_id,
        CONCAT(i.first_name, ' ', i.last_name) AS instructor_name,
        c.created_at
      FROM public.courses c
      JOIN public.departments d
        ON c.department_id = d.department_id
      JOIN public.instructors i
        ON c.instructor_id = i.instructor_id
      ORDER BY c.course_id
    `);

    res.status(200).json({
      success: true,
      total: result.rows.length,
      courses: result.rows,
    });
  } catch (error) {
    console.error("Get courses error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve courses.",
    });
  }
};

// Get course by ID
const getCourseById = async (req, res) => {
  try {
    const { id } = req.params;
    const courseId = Number(id);

    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    const result = await pool.query(
      `
      SELECT
        c.course_id,
        c.course_code,
        c.course_name,
        c.description,
        c.credit_hours,
        c.fee,
        c.department_id,
        d.department_name,
        c.instructor_id,
        CONCAT(i.first_name, ' ', i.last_name) AS instructor_name,
        c.created_at
      FROM public.courses c
      JOIN public.departments d
        ON c.department_id = d.department_id
      JOIN public.instructors i
        ON c.instructor_id = i.instructor_id
      WHERE c.course_id = $1
      `,
      [courseId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    res.status(200).json({
      success: true,
      course: result.rows[0],
    });
  } catch (error) {
    console.error("Get course by ID error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve course.",
    });
  }
};

// Search courses
const searchCourses = async (req, res) => {
  try {
    const { search } = req.query;

    if (search === undefined || search === null || search === "") {
      return res.status(400).json({
        success: false,
        message: "Please provide a search term.",
      });
    }

    if (typeof search !== "string") {
      return res.status(400).json({
        success: false,
        message: "Search query must be a valid string.",
      });
    }

    if (!search.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a search term.",
      });
    }

    const searchTerm = `%${search.trim()}%`;

    const result = await pool.query(
      `
      SELECT
        c.course_id,
        c.course_code,
        c.course_name,
        c.description,
        c.credit_hours,
        c.fee,
        c.department_id,
        d.department_name,
        c.instructor_id,
        CONCAT(i.first_name, ' ', i.last_name) AS instructor_name,
        c.created_at
      FROM public.courses c
      JOIN public.departments d
        ON c.department_id = d.department_id
      JOIN public.instructors i
        ON c.instructor_id = i.instructor_id
      WHERE
        c.course_code ILIKE $1
        OR c.course_name ILIKE $1
        OR c.description ILIKE $1
      ORDER BY c.course_id
      `,
      [searchTerm],
    );

    res.status(200).json({
      success: true,
      total: result.rows.length,
      courses: result.rows,
    });
  } catch (error) {
    console.error("Search courses error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to search courses.",
    });
  }
};

// Create a new course
const createCourse = async (req, res) => {
  try {
    const {
      course_code,
      course_name,
      description,
      credit_hours,
      fee,
      department_id,
      instructor_id,
    } = req.body;

    // Validate course code and name
    if (typeof course_code !== "string" || typeof course_name !== "string") {
      return res.status(400).json({
        success: false,
        message: "Course code and course name must be valid strings.",
      });
    }

    if (!course_code.trim() || !course_name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Course code and course name cannot be empty.",
      });
    }

    // Validate description
    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Course description must be a valid string.",
      });
    }

    // Validate required fields
    if (
      credit_hours === undefined ||
      credit_hours === null ||
      fee === undefined ||
      fee === null ||
      department_id === undefined ||
      department_id === null ||
      instructor_id === undefined ||
      instructor_id === null
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required course fields.",
      });
    }

    // Validate credit hours
    const creditHours = Number(credit_hours);

    if (!Number.isInteger(creditHours) || creditHours <= 0) {
      return res.status(400).json({
        success: false,
        message: "Credit hours must be a valid positive integer.",
      });
    }

    // Validate fee
    if (
      (typeof fee !== "number" && typeof fee !== "string") ||
      (typeof fee === "string" && !fee.trim()) ||
      !Number.isFinite(Number(fee)) ||
      Number(fee) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Course fee must be a valid non-negative number.",
      });
    }

    // Validate department and instructor IDs
    const departmentId = Number(department_id);
    const instructorId = Number(instructor_id);

    if (!Number.isInteger(departmentId) || departmentId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid department ID.",
      });
    }

    if (!Number.isInteger(instructorId) || instructorId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid instructor ID.",
      });
    }

    const result = await pool.query(
      `
      INSERT INTO public.courses (
        course_code,
        course_name,
        description,
        credit_hours,
        fee,
        department_id,
        instructor_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
      `,
      [
        course_code.trim(),
        course_name.trim(),
        description ?? null,
        creditHours,
        Number(fee),
        departmentId,
        instructorId,
      ],
    );

    res.status(201).json({
      success: true,
      message: "Course created successfully!",
      course: result.rows[0],
    });
  } catch (error) {
    console.error("Create course error:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Course code already exists.",
      });
    }

    if (
      error.code === "23503" ||
      error.code === "23514" ||
      error.code === "22P02"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid department, instructor, or course field values.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to create course.",
    });
  }
};

// Update course
const updateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const courseId = Number(id);

    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    const {
      course_code,
      course_name,
      description,
      credit_hours,
      fee,
      department_id,
      instructor_id,
    } = req.body;

    // Validate course code and name
    if (typeof course_code !== "string" || typeof course_name !== "string") {
      return res.status(400).json({
        success: false,
        message: "Course code and course name must be valid strings.",
      });
    }

    if (!course_code.trim() || !course_name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Course code and course name cannot be empty.",
      });
    }

    // Validate description
    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Course description must be a valid string.",
      });
    }

    // Validate required fields
    if (
      credit_hours === undefined ||
      credit_hours === null ||
      fee === undefined ||
      fee === null ||
      department_id === undefined ||
      department_id === null ||
      instructor_id === undefined ||
      instructor_id === null
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required course fields.",
      });
    }

    // Validate credit hours
    const creditHours = Number(credit_hours);

    if (!Number.isInteger(creditHours) || creditHours <= 0) {
      return res.status(400).json({
        success: false,
        message: "Credit hours must be a valid positive integer.",
      });
    }

    // Validate fee
    if (
      (typeof fee !== "number" && typeof fee !== "string") ||
      (typeof fee === "string" && !fee.trim()) ||
      !Number.isFinite(Number(fee)) ||
      Number(fee) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Course fee must be a valid non-negative number.",
      });
    }

    // Validate department and instructor IDs
    const departmentId = Number(department_id);
    const instructorId = Number(instructor_id);

    if (!Number.isInteger(departmentId) || departmentId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid department ID.",
      });
    }

    if (!Number.isInteger(instructorId) || instructorId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid instructor ID.",
      });
    }

    const result = await pool.query(
      `
      UPDATE public.courses
      SET
        course_code = $1,
        course_name = $2,
        description = $3,
        credit_hours = $4,
        fee = $5,
        department_id = $6,
        instructor_id = $7
      WHERE course_id = $8
      RETURNING *
      `,
      [
        course_code.trim(),
        course_name.trim(),
        description ?? null,
        creditHours,
        Number(fee),
        departmentId,
        instructorId,
        courseId,
      ],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Course updated successfully!",
      course: result.rows[0],
    });
  } catch (error) {
    console.error("Update course error:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Course code already exists.",
      });
    }

    if (["23503", "23514", "22P02"].includes(error.code)) {
      return res.status(400).json({
        success: false,
        message: "Invalid department, instructor, or course field values.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to update course.",
    });
  }
};

// Delete course
const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const courseId = Number(id);

    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    const result = await pool.query(
      `
      DELETE FROM public.courses
      WHERE course_id = $1
      RETURNING *
      `,
      [courseId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Course deleted successfully!",
      course: result.rows[0],
    });
  } catch (error) {
    console.error("Delete course error:", error.message);

    if (error.code === "23503") {
      return res.status(409).json({
        success: false,
        message: "Cannot delete course because related records exist.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to delete course.",
    });
  }
};

module.exports = {
  getAllCourses,
  getCourseById,
  searchCourses,
  createCourse,
  updateCourse,
  deleteCourse,
};
