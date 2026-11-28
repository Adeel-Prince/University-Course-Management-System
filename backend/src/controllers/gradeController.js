const pool = require("../config/db");

// Validate positive integer IDs
const isValidId = (id) => {
  const value = Number(id);
  return Number.isInteger(value) && value > 0;
};

// Validate numeric values
const isValidNumber = (value) => {
  if (
    (typeof value !== "number" && typeof value !== "string") ||
    (typeof value === "string" && !value.trim())
  ) {
    return false;
  }

  return Number.isFinite(Number(value));
};

// Validate date in YYYY-MM-DD format
const isValidDate = (date) => {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const parsedDate = new Date(`${date}T00:00:00.000Z`);

  return (
    !Number.isNaN(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === date
  );
};

// Validate grade request body
const validateGrade = (data) => {
  const {
    enrollment_id,
    marks_obtained,
    total_marks,
    letter_grade,
    remarks,
    result_date,
  } = data;

  if (
    enrollment_id === undefined ||
    enrollment_id === null ||
    marks_obtained === undefined ||
    marks_obtained === null ||
    total_marks === undefined ||
    total_marks === null ||
    letter_grade === undefined ||
    letter_grade === null ||
    result_date === undefined ||
    result_date === null
  ) {
    return "Please provide all required fields.";
  }

  if (!isValidId(enrollment_id)) {
    return "Invalid enrollment ID.";
  }

  if (!isValidNumber(marks_obtained) || !isValidNumber(total_marks)) {
    return "Please provide valid numeric values for marks.";
  }

  const marks = Number(marks_obtained);
  const totalMarks = Number(total_marks);

  if (marks < 0 || marks > 100 || totalMarks <= 0 || marks > totalMarks) {
    return "Invalid marks. Check marks and total marks limits.";
  }

  const allowedGrades = ["A+", "A", "B", "C", "D"];

  if (
    typeof letter_grade !== "string" ||
    !allowedGrades.includes(letter_grade.trim())
  ) {
    return "Letter grade must be A+, A, B, C, or D.";
  }

  if (!isValidDate(result_date)) {
    return "Result date must be a valid date in YYYY-MM-DD format.";
  }

  if (
    remarks !== undefined &&
    remarks !== null &&
    typeof remarks !== "string"
  ) {
    return "Remarks must be a valid string.";
  }

  return null;
};

// Get all grades
const getAllGrades = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        g.grade_id,
        g.enrollment_id,
        e.student_id,
        CONCAT(s.first_name, ' ', s.last_name) AS student_name,
        e.course_id,
        c.course_code,
        c.course_name,
        g.marks_obtained,
        g.total_marks,
        g.letter_grade,
        g.remarks,
        TO_CHAR(g.result_date, 'YYYY-MM-DD') AS result_date
      FROM public.grades g
      JOIN public.enrollments e
        ON g.enrollment_id = e.enrollment_id
      JOIN public.students s
        ON e.student_id = s.student_id
      JOIN public.courses c
        ON e.course_id = c.course_id
      ORDER BY g.grade_id
    `);

    res.status(200).json({
      success: true,
      total: result.rows.length,
      grades: result.rows,
    });
  } catch (error) {
    console.error("Get grades error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve grades.",
    });
  }
};

// Get grade by ID
const getGradeById = async (req, res) => {
  try {
    const gradeId = Number(req.params.id);

    if (!Number.isInteger(gradeId) || gradeId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid grade ID.",
      });
    }

    const result = await pool.query(
      `
      SELECT
        g.grade_id,
        g.enrollment_id,
        e.student_id,
        CONCAT(s.first_name, ' ', s.last_name) AS student_name,
        e.course_id,
        c.course_code,
        c.course_name,
        g.marks_obtained,
        g.total_marks,
        g.letter_grade,
        g.remarks,
        TO_CHAR(g.result_date, 'YYYY-MM-DD') AS result_date
      FROM public.grades g
      JOIN public.enrollments e
        ON g.enrollment_id = e.enrollment_id
      JOIN public.students s
        ON e.student_id = s.student_id
      JOIN public.courses c
        ON e.course_id = c.course_id
      WHERE g.grade_id = $1
      `,
      [gradeId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Grade not found.",
      });
    }

    res.status(200).json({
      success: true,
      grade: result.rows[0],
    });
  } catch (error) {
    console.error("Get grade by ID error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve grade.",
    });
  }
};

// Search grades
const searchGrades = async (req, res) => {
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
        g.grade_id,
        g.enrollment_id,
        e.student_id,
        CONCAT(s.first_name, ' ', s.last_name) AS student_name,
        e.course_id,
        c.course_code,
        c.course_name,
        g.marks_obtained,
        g.total_marks,
        g.letter_grade,
        g.remarks,
        TO_CHAR(g.result_date, 'YYYY-MM-DD') AS result_date
      FROM public.grades g
      JOIN public.enrollments e
        ON g.enrollment_id = e.enrollment_id
      JOIN public.students s
        ON e.student_id = s.student_id
      JOIN public.courses c
        ON e.course_id = c.course_id
      WHERE
        CAST(g.grade_id AS TEXT) ILIKE $1
        OR CAST(g.enrollment_id AS TEXT) ILIKE $1
        OR CONCAT(s.first_name, ' ', s.last_name) ILIKE $1
        OR c.course_code ILIKE $1
        OR c.course_name ILIKE $1
        OR g.letter_grade ILIKE $1
        OR g.remarks ILIKE $1
      ORDER BY g.grade_id
      `,
      [searchTerm],
    );

    res.status(200).json({
      success: true,
      total: result.rows.length,
      grades: result.rows,
    });
  } catch (error) {
    console.error("Search grades error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to search grades.",
    });
  }
};

// Create a new grade
const createGrade = async (req, res) => {
  try {
    const validationError = validateGrade(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const {
      enrollment_id,
      marks_obtained,
      total_marks,
      letter_grade,
      remarks,
      result_date,
    } = req.body;

    const result = await pool.query(
      `
      INSERT INTO public.grades (
        enrollment_id,
        marks_obtained,
        total_marks,
        letter_grade,
        remarks,
        result_date
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
      `,
      [
        Number(enrollment_id),
        Number(marks_obtained),
        Number(total_marks),
        letter_grade.trim(),
        remarks?.trim() || null,
        result_date,
      ],
    );

    res.status(201).json({
      success: true,
      message: "Grade created successfully!",
      grade: result.rows[0],
    });
  } catch (error) {
    console.error("Create grade error:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "A grade already exists for this enrollment.",
      });
    }

    if (error.code === "23503") {
      return res.status(400).json({
        success: false,
        message: "Invalid enrollment ID. Enrollment not found.",
      });
    }

    if (
      error.code === "23514" ||
      error.code === "22P02" ||
      error.code === "22007"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid grade data. Please check your input.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to create grade.",
    });
  }
};

// Update grade
const updateGrade = async (req, res) => {
  try {
    const gradeId = Number(req.params.id);

    if (!Number.isInteger(gradeId) || gradeId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid grade ID.",
      });
    }

    const validationError = validateGrade(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const {
      enrollment_id,
      marks_obtained,
      total_marks,
      letter_grade,
      remarks,
      result_date,
    } = req.body;

    const result = await pool.query(
      `
      UPDATE public.grades
      SET
        enrollment_id = $1,
        marks_obtained = $2,
        total_marks = $3,
        letter_grade = $4,
        remarks = $5,
        result_date = $6
      WHERE grade_id = $7
      RETURNING *
      `,
      [
        Number(enrollment_id),
        Number(marks_obtained),
        Number(total_marks),
        letter_grade.trim(),
        remarks?.trim() || null,
        result_date,
        gradeId,
      ],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Grade not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Grade updated successfully!",
      grade: result.rows[0],
    });
  } catch (error) {
    console.error("Update grade error:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "A grade already exists for this enrollment.",
      });
    }

    if (error.code === "23503") {
      return res.status(400).json({
        success: false,
        message: "Invalid enrollment ID. Enrollment not found.",
      });
    }

    if (
      error.code === "23514" ||
      error.code === "22P02" ||
      error.code === "22007"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid grade data. Please check your input.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to update grade.",
    });
  }
};

// Delete grade
const deleteGrade = async (req, res) => {
  try {
    const gradeId = Number(req.params.id);

    if (!Number.isInteger(gradeId) || gradeId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid grade ID.",
      });
    }

    const result = await pool.query(
      `
      DELETE FROM public.grades
      WHERE grade_id = $1
      RETURNING *
      `,
      [gradeId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Grade not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Grade deleted successfully!",
      grade: result.rows[0],
    });
  } catch (error) {
    console.error("Delete grade error:", error.message);

    if (error.code === "23503") {
      return res.status(409).json({
        success: false,
        message: "Cannot delete grade because related records exist.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to delete grade.",
    });
  }
};

module.exports = {
  getAllGrades,
  getGradeById,
  searchGrades,
  createGrade,
  updateGrade,
  deleteGrade,
};
