const pool = require("../config/db");

// Get all instructors
const getAllInstructors = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        i.instructor_id,
        i.first_name,
        i.last_name,
        i.email,
        i.phone,
        i.qualification,
        i.hire_date,
        i.salary,
        i.status,
        d.department_name
      FROM public.instructors i
      JOIN public.departments d
        ON i.department_id = d.department_id
      ORDER BY i.instructor_id
    `);

    res.status(200).json({
      success: true,
      total: result.rows.length,
      instructors: result.rows,
    });
  } catch (error) {
    console.error("Get instructors error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve instructors.",
    });
  }
};
// Get Instructor By ID
const getInstructorById = async (req, res) => {
  try {
    const { id } = req.params;
    const instructorId = Number(id);

    if (!Number.isInteger(instructorId) || instructorId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid instructor ID.",
      });
    }
    const result = await pool.query(
      `
        SELECT
          i.instructor_id,
          i.first_name,
          i.last_name,
          i.email,
          i.phone,
          i.qualification,
          i.hire_date,
          i.salary,
          i.department_id,
          i.status,
          d.department_name
        FROM public.instructors i
        JOIN public.departments d
          ON i.department_id = d.department_id
        WHERE i.instructor_id = $1
      `,
      [instructorId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Instructor not found.",
      });
    }

    res.status(200).json({
      success: true,
      instructor: result.rows[0],
    });
  } catch (error) {
    console.error("Get instructor by ID error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve instructor.",
    });
  }
};

// search Instructors
const searchInstructors = async (req, res) => {
  try {
    const { search } = req.query;
    if (typeof search !== "string") {
      return res.status(400).json({
        success: false,
        message: "Search query must be a valid string.",
      });
    }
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
          i.instructor_id,
          i.first_name,
          i.last_name,
          i.email,
          i.phone,
          i.qualification,
          i.hire_date,
          i.salary,
          i.status,
          d.department_name
        FROM public.instructors i
        JOIN public.departments d
          ON i.department_id = d.department_id
        WHERE
          i.first_name ILIKE $1
          OR i.last_name ILIKE $1
          OR i.email ILIKE $1
        ORDER BY i.instructor_id
      `,
      [searchTerm],
    );

    res.status(200).json({
      success: true,
      total: result.rows.length,
      instructors: result.rows,
    });
  } catch (error) {
    console.error("Search instructors error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to search instructors.",
    });
  }
};

// Create Instructor
const createInstructor = async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      email,
      phone,
      qualification,
      hire_date,
      salary,
      department_id,
      status,
    } = req.body;

    // Validate required fields
    if (
      typeof first_name !== "string" ||
      typeof last_name !== "string" ||
      typeof email !== "string" ||
      typeof qualification !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and qualification must be valid strings.",
      });
    }

    if (
      !first_name.trim() ||
      !last_name.trim() ||
      !email.trim() ||
      !qualification.trim() ||
      !hire_date ||
      !department_id
    ) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be provided.",
      });
    }
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }
    // Validate phone
    if (phone !== undefined && phone !== null && typeof phone !== "string") {
      return res.status(400).json({
        success: false,
        message: "Phone must be a valid string.",
      });
    }
    // Validate salary
    if (
      salary !== undefined &&
      salary !== null &&
      ((typeof salary !== "number" && typeof salary !== "string") ||
        (typeof salary === "string" && !salary.trim()) ||
        !Number.isFinite(Number(salary)) ||
        Number(salary) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Salary must be a valid non-negative number.",
      });
    }
    // Validate status
if (
  status !== undefined &&
  status !== null &&
  (typeof status !== "string" || !status.trim())
) {
  return res.status(400).json({
    success: false,
    message: "Status must be a valid non-empty string.",
  });
}
// Validate hire date
if (Number.isNaN(Date.parse(hire_date))) {
  return res.status(400).json({
    success: false,
    message: "Please provide a valid hire date.",
  });
}
    const departmentId = Number(department_id);

    if (!Number.isInteger(departmentId) || departmentId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid department ID.",
      });
    }
    const result = await pool.query(
      `
        INSERT INTO public.instructors (
          first_name,
          last_name,
          email,
          phone,
          qualification,
          hire_date,
          salary,
          department_id,
          status
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *
      `,
      [
        first_name.trim(),
        last_name.trim(),
        email.trim(),
        phone?.trim() || null,
        qualification.trim(),
        hire_date,
        salary ?? null,
        departmentId,
        status || "Active",
      ],
    );

    res.status(201).json({
      success: true,
      message: "Instructor created successfully!",
      instructor: result.rows[0],
    });
  } catch (error) {
    console.error("Create instructor error:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "An instructor with this email already exists.",
      });
    }

    if (error.code === "23503" || error.code === "23514") {
      return res.status(400).json({
        success: false,
        message: "Invalid department or instructor information.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to create instructor.",
    });
  }
};


// Update Instructor
const updateInstructor = async (req, res) => {
  try {
    const { id } = req.params;
    const instructorId = Number(id);

    if (!Number.isInteger(instructorId) || instructorId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid instructor ID.",
      });
    }

    // Get instructor details from request body
    const {
      first_name,
      last_name,
      email,
      phone,
      qualification,
      hire_date,
      salary,
      department_id,
      status,
    } = req.body;

    // Validate required fields
    if (
      typeof first_name !== "string" ||
      typeof last_name !== "string" ||
      typeof email !== "string" ||
      typeof qualification !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and qualification must be valid strings.",
      });
    }

    if (
      !first_name.trim() ||
      !last_name.trim() ||
      !email.trim() ||
      !qualification.trim() ||
      !hire_date ||
      !department_id
    ) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be provided.",
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    // Validate phone
    if (
      phone !== undefined &&
      phone !== null &&
      typeof phone !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Phone must be a valid string.",
      });
    }

    // Validate salary
    if (
      salary !== undefined &&
      salary !== null &&
      (
        (typeof salary !== "number" && typeof salary !== "string") ||
        (typeof salary === "string" && !salary.trim()) ||
        !Number.isFinite(Number(salary)) ||
        Number(salary) < 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Salary must be a valid non-negative number.",
      });
    }
    // Validate status
if (
  status !== undefined &&
  status !== null &&
  (typeof status !== "string" || !status.trim())
) {
  return res.status(400).json({
    success: false,
    message: "Status must be a valid non-empty string.",
  });
}
// Validate hire date
if (Number.isNaN(Date.parse(hire_date))) {
  return res.status(400).json({
    success: false,
    message: "Please provide a valid hire date.",
  });
}
    // Validate department ID
    const departmentId = Number(department_id);

    if (!Number.isInteger(departmentId) || departmentId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid department ID.",
      });
    }

    const result = await pool.query(
      `
        UPDATE public.instructors
        SET
          first_name = $1,
          last_name = $2,
          email = $3,
          phone = $4,
          qualification = $5,
          hire_date = $6,
          salary = $7,
          department_id = $8,
          status = $9
        WHERE instructor_id = $10
        RETURNING *
      `,
      [
        first_name.trim(),
        last_name.trim(),
        email.trim(),
        phone?.trim() || null,
        qualification.trim(),
        hire_date,
        salary ?? null,
        departmentId,
        status || "Active",
        instructorId,
      ],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Instructor not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Instructor updated successfully!",
      instructor: result.rows[0],
    });
  } catch (error) {
    console.error("Update instructor error:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "An instructor with this email already exists.",
      });
    }

    if (error.code === "23503" || error.code === "23514") {
      return res.status(400).json({
        success: false,
        message: "Invalid department or instructor information.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to update instructor.",
    });
  }
};

// Delete Instructor
const deleteInstructor = async (req, res) => {
  try {
    const { id } = req.params;
    const instructorId = Number(id);

    if (!Number.isInteger(instructorId) || instructorId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid instructor ID.",
      });
    }
    const result = await pool.query(
      `
        DELETE FROM public.instructors
        WHERE instructor_id = $1
        RETURNING *
      `,
      [instructorId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Instructor not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Instructor deleted successfully!",
      instructor: result.rows[0],
    });
  } catch (error) {
    console.error("Delete instructor error:", error.message);

    if (error.code === "23503") {
      return res.status(409).json({
        success: false,
        message: "Cannot delete instructor because related courses exist.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to delete instructor.",
    });
  }
};

module.exports = {
  getAllInstructors,
  getInstructorById,
  searchInstructors,
  createInstructor,
  updateInstructor,
  deleteInstructor,
};
