const pool = require("../config/db");

// Get all students
const getAllStudents = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        s.student_id,
        s.first_name,
        s.last_name,
        s.email,
        s.gender,
        s.status,
        d.department_name
      FROM public.students s
      JOIN public.departments d
        ON s.department_id = d.department_id
      ORDER BY s.student_id
    `);

    res.status(200).json({
      success: true,
      total: result.rows.length,
      students: result.rows,
    });
  } catch (error) {
    console.error("Get students error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve students.",
    });
  }
};

// Get Student By ID
const getStudentById = async (req, res) => {
  try {
    const { id } = req.params;
    const studentId = Number(id);

    if (!Number.isInteger(studentId) || studentId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID.",
      });
    }

    const result = await pool.query(
      `
        SELECT
          s.student_id,
          s.first_name,
          s.last_name,
          s.email,
          s.phone,
          s.gender,
          TO_CHAR(s.date_of_birth, 'YYYY-MM-DD') AS date_of_birth,
          TO_CHAR(s.admission_date, 'YYYY-MM-DD') AS admission_date,
          s.department_id,
          s.status,
          d.department_name
        FROM public.students s
        JOIN public.departments d
          ON s.department_id = d.department_id
        WHERE s.student_id = $1
      `,
      [studentId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    res.status(200).json({
      success: true,
      student: result.rows[0],
    });
  } catch (error) {
    console.error("Get student by ID error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve student.",
    });
  }
};

// Search Student
const searchStudents = async (req, res) => {
  try {
    const { search } = req.query;

    if (!search || !search.trim()) {
      return res.status(400).json({
        success: false,
        message: "Search query is required.",
      });
    }

    const searchTerm = `%${search.trim()}%`;

    const result = await pool.query(
      `
        SELECT
          s.student_id,
          s.first_name,
          s.last_name,
          s.email,
          s.gender,
          s.status,
          d.department_name
        FROM public.students s
        JOIN public.departments d
          ON s.department_id = d.department_id
        WHERE
          s.first_name ILIKE $1
          OR s.last_name ILIKE $1
          OR s.email ILIKE $1
        ORDER BY s.student_id
      `,
      [searchTerm],
    );

    res.status(200).json({
      success: true,
      total: result.rows.length,
      students: result.rows,
    });
  } catch (error) {
    console.error("Search students error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to search students.",
    });
  }
};

const filterStudents = async (req, res) => {
  try {
    const { department, status } = req.query;

    const conditions = [];
    const values = [];

    if (department) {
      values.push(department);
      conditions.push(`s.department_id = $${values.length}`);
    }

    if (status) {
      values.push(status);
      conditions.push(`s.status = $${values.length}`);
    }

    let query = `
      SELECT
        s.student_id,
        s.first_name,
        s.last_name,
        s.email,
        s.gender,
        s.status,
        d.department_id,
        d.department_name
      FROM public.students s
      JOIN public.departments d
        ON s.department_id = d.department_id
    `;

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(" AND ")}`;
    }

    query += " ORDER BY s.student_id";

    const result = await pool.query(query, values);

    res.status(200).json({
      success: true,
      total: result.rows.length,
      students: result.rows,
    });
  } catch (error) {
    console.error("Filter students error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to filter students.",
    });
  }
};
// Craete Student
const createStudent = async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      email,
      phone,
      gender,
      date_of_birth,
      department_id,
      status,
    } = req.body;

    // Validate required fields
    if (
      !first_name ||
      !last_name ||
      !email ||
      !gender ||
      !date_of_birth ||
      !department_id
    ) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be provided.",
      });
    }
    if (
      typeof first_name !== "string" ||
      typeof last_name !== "string" ||
      typeof email !== "string" ||
      typeof gender !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid student field values.",
      });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }
    if (!first_name.trim() || !last_name.trim()) {
      return res.status(400).json({
        success: false,
        message: "First name and last name cannot be empty.",
      });
    }

    const result = await pool.query(
      `
        INSERT INTO public.students (
          first_name,
          last_name,
          email,
          phone,
          gender,
          date_of_birth,
          department_id,
          status
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *
      `,
      [
        first_name.trim(),
        last_name.trim(),
        email.trim(),
        phone?.trim() || null,
        gender,
        date_of_birth,
        department_id,
        status || "Active",
      ],
    );

    res.status(201).json({
      success: true,
      message: "Student created successfully!",
      student: result.rows[0],
    });
  } catch (error) {
    console.error("Create student error:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "A student with this email already exists.",
      });
    }

    if (error.code === "23503" || error.code === "23514") {
      return res.status(400).json({
        success: false,
        message: "Invalid department or student information.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to create student.",
    });
  }
};
// Update Student
const updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const studentId = Number(id);

    if (!Number.isInteger(studentId) || studentId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID.",
      });
    }
    const {
      first_name,
      last_name,
      email,
      phone,
      gender,
      date_of_birth,
      admission_date,
      department_id,
      status,
    } = req.body;

    // Validate required fields
    if (
      !first_name ||
      !last_name ||
      !email ||
      !gender ||
      !date_of_birth ||
      !department_id ||
      !status
    ) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be provided.",
      });
    }
    if (
      typeof first_name !== "string" ||
      typeof last_name !== "string" ||
      typeof email !== "string" ||
      typeof gender !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid student field values.",
      });
    }

    if (!first_name.trim() || !last_name.trim()) {
      return res.status(400).json({
        success: false,
        message: "First name and last name cannot be empty.",
      });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }
    const result = await pool.query(
      `
        UPDATE public.students
        SET
          first_name = $1,
          last_name = $2,
          email = $3,
          phone = $4,
          gender = $5,
          date_of_birth = $6,
          admission_date = $7,
          department_id = $8,
          status = $9
        WHERE student_id = $10
        RETURNING *
      `,
      [
        first_name,
        last_name,
        email,
        phone ?? null,
        gender,
        date_of_birth,
        admission_date,
        department_id,
        status,
        studentId,
      ],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Student updated successfully!",
      student: result.rows[0],
    });
  } catch (error) {
    console.error("Update student error:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "A student with this email already exists.",
      });
    }

    if (error.code === "23503" || error.code === "23514") {
      return res.status(400).json({
        success: false,
        message: "Invalid department or student information.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to update student.",
    });
  }
};
// Delete Student
const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const studentId = Number(id);

    if (!Number.isInteger(studentId) || studentId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID.",
      });
    }
    const result = await pool.query(
      `
        DELETE FROM public.students
        WHERE student_id = $1
        RETURNING *
      `,
      [studentId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Student deleted successfully!",
      student: result.rows[0],
    });
  } catch (error) {
    console.error("Delete student error:", error.message);

    if (error.code === "23503") {
      return res.status(409).json({
        success: false,
        message: "Cannot delete student because related records exist.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to delete student.",
    });
  }
};

module.exports = {
  getAllStudents,
  getStudentById,
  searchStudents,
  filterStudents,
  createStudent,
  updateStudent,
  deleteStudent,
};
