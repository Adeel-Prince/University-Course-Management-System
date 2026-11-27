const pool = require("../config/db");

// Validate positive integer IDs
const isValidId = (id) => {
  const value = Number(id);
  return Number.isInteger(value) && value > 0;
};

// Validate date in YYYY-MM-DD format
const isValidDate = (date) => {
  if (typeof date !== "string") {
    return false;
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const parsedDate = new Date(`${date}T00:00:00.000Z`);

  return (
    !Number.isNaN(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === date
  );
};

// Validate enrollment request body
const validateEnrollment = (data) => {
  const {
    student_id,
    course_id,
    enrollment_date,
    semester,
    academic_year,
    status,
  } = data;

  if (
    student_id === undefined ||
    student_id === null ||
    course_id === undefined ||
    course_id === null ||
    enrollment_date === undefined ||
    enrollment_date === null ||
    semester === undefined ||
    semester === null ||
    academic_year === undefined ||
    academic_year === null ||
    status === undefined ||
    status === null
  ) {
    return "Please provide all required enrollment fields.";
  }

  if (!isValidId(student_id)) {
    return "Invalid student ID.";
  }

  if (!isValidId(course_id)) {
    return "Invalid course ID.";
  }

  if (!isValidDate(enrollment_date)) {
    return "Please provide a valid enrollment date in YYYY-MM-DD format.";
  }

  if (
    typeof semester !== "string" ||
    !["Spring", "Summer", "Fall"].includes(semester.trim())
  ) {
    return "Semester must be Spring, Summer, or Fall.";
  }

  if (typeof academic_year !== "string" || !academic_year.trim()) {
    return "Academic year must be a valid non-empty string.";
  }

  if (typeof status !== "string" || !status.trim()) {
    return "Status must be a valid non-empty string.";
  }

  return null;
};

// Get all enrollments
const getAllEnrollments = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        e.enrollment_id,
        e.student_id,
        CONCAT(s.first_name, ' ', s.last_name) AS student_name,
        e.course_id,
        c.course_code,
        c.course_name,
        e.enrollment_date,
        e.semester,
        e.academic_year,
        e.status
      FROM public.enrollments e
      JOIN public.students s
        ON e.student_id = s.student_id
      JOIN public.courses c
        ON e.course_id = c.course_id
      ORDER BY e.enrollment_id
    `);

    res.status(200).json({
      success: true,
      total: result.rows.length,
      enrollments: result.rows,
    });
  } catch (error) {
    console.error("Get enrollments error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve enrollments.",
    });
  }
};

// Get enrollment by ID
const getEnrollmentById = async (req, res) => {
  try {
    const { id } = req.params;
    const enrollmentId = Number(id);

    if (!Number.isInteger(enrollmentId) || enrollmentId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid enrollment ID.",
      });
    }

    const result = await pool.query(
      `
      SELECT
        e.enrollment_id,
        e.student_id,
        CONCAT(s.first_name, ' ', s.last_name) AS student_name,
        e.course_id,
        c.course_code,
        c.course_name,
        e.enrollment_date,
        e.semester,
        e.academic_year,
        e.status
      FROM public.enrollments e
      JOIN public.students s
        ON e.student_id = s.student_id
      JOIN public.courses c
        ON e.course_id = c.course_id
      WHERE e.enrollment_id = $1
      `,
      [enrollmentId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Enrollment not found.",
      });
    }

    res.status(200).json({
      success: true,
      enrollment: result.rows[0],
    });
  } catch (error) {
    console.error("Get enrollment by ID error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve enrollment.",
    });
  }
};

// Search enrollments
const searchEnrollments = async (req, res) => {
  try {
    const { search } = req.query;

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
        e.enrollment_id,
        e.student_id,
        CONCAT(s.first_name, ' ', s.last_name) AS student_name,
        e.course_id,
        c.course_code,
        c.course_name,
        e.enrollment_date,
        e.semester,
        e.academic_year,
        e.status
      FROM public.enrollments e
      JOIN public.students s
        ON e.student_id = s.student_id
      JOIN public.courses c
        ON e.course_id = c.course_id
      WHERE
        CAST(e.enrollment_id AS TEXT) ILIKE $1
        OR CONCAT(s.first_name, ' ', s.last_name) ILIKE $1
        OR c.course_code ILIKE $1
        OR c.course_name ILIKE $1
        OR e.semester ILIKE $1
        OR CAST(e.academic_year AS TEXT) ILIKE $1
        OR e.status ILIKE $1
      ORDER BY e.enrollment_id
      `,
      [searchTerm],
    );

    res.status(200).json({
      success: true,
      total: result.rows.length,
      enrollments: result.rows,
    });
  } catch (error) {
    console.error("Search enrollments error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to search enrollments.",
    });
  }
};

// Create a new enrollment
const createEnrollment = async (req, res) => {
  try {
    const validationError = validateEnrollment(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const {
      student_id,
      course_id,
      enrollment_date,
      semester,
      academic_year,
      status,
    } = req.body;

    const result = await pool.query(
      `
      INSERT INTO public.enrollments (
        student_id,
        course_id,
        enrollment_date,
        semester,
        academic_year,
        status
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
      `,
      [
        Number(student_id),
        Number(course_id),
        enrollment_date,
        semester.trim(),
        academic_year.trim(),
        status.trim(),
      ],
    );

    res.status(201).json({
      success: true,
      message: "Enrollment created successfully!",
      enrollment: result.rows[0],
    });
  } catch (error) {
    console.error("Create enrollment error:", error.message);

    if (error.code === "23503") {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID or course ID.",
      });
    }

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "This enrollment already exists.",
      });
    }

    if (
      error.code === "23514" ||
      error.code === "22P02" ||
      error.code === "22007"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid enrollment field values.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to create enrollment.",
    });
  }
};

// Update enrollment
const updateEnrollment = async (req, res) => {
  try {
    const { id } = req.params;
    const enrollmentId = Number(id);

    if (!Number.isInteger(enrollmentId) || enrollmentId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid enrollment ID.",
      });
    }

    const validationError = validateEnrollment(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const {
      student_id,
      course_id,
      enrollment_date,
      semester,
      academic_year,
      status,
    } = req.body;

    const result = await pool.query(
      `
      UPDATE public.enrollments
      SET
        student_id = $1,
        course_id = $2,
        enrollment_date = $3,
        semester = $4,
        academic_year = $5,
        status = $6
      WHERE enrollment_id = $7
      RETURNING *
      `,
      [
        Number(student_id),
        Number(course_id),
        enrollment_date,
        semester.trim(),
        academic_year.trim(),
        status.trim(),
        enrollmentId,
      ],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Enrollment not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Enrollment updated successfully!",
      enrollment: result.rows[0],
    });
  } catch (error) {
    console.error("Update enrollment error:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "This enrollment already exists.",
      });
    }

    if (error.code === "23503") {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID or course ID.",
      });
    }

    if (
      error.code === "23514" ||
      error.code === "22P02" ||
      error.code === "22007"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid enrollment field values.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to update enrollment.",
    });
  }
};

// Delete enrollment
const deleteEnrollment = async (req, res) => {
  try {
    const { id } = req.params;
    const enrollmentId = Number(id);

    if (!Number.isInteger(enrollmentId) || enrollmentId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid enrollment ID.",
      });
    }

    const result = await pool.query(
      `
      DELETE FROM public.enrollments
      WHERE enrollment_id = $1
      RETURNING *
      `,
      [enrollmentId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Enrollment not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Enrollment deleted successfully!",
      enrollment: result.rows[0],
    });
  } catch (error) {
    console.error("Delete enrollment error:", error.message);

    if (error.code === "23503") {
      return res.status(409).json({
        success: false,
        message: "Cannot delete enrollment because related records exist.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to delete enrollment.",
    });
  }
};

module.exports = {
  getAllEnrollments,
  getEnrollmentById,
  searchEnrollments,
  createEnrollment,
  updateEnrollment,
  deleteEnrollment,
};
