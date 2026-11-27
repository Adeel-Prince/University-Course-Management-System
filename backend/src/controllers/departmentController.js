const pool = require("../config/db");

// Get all departments
const getAllDepartments = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        department_id,
        department_name,
        building,
        budget
      FROM public.departments
      ORDER BY department_id
    `);

    res.status(200).json({
      success: true,
      total: result.rows.length,
      departments: result.rows,
    });
  } catch (error) {
    console.error("Get departments error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve departments.",
    });
  }
};

// Get department by ID
const getDepartmentById = async (req, res) => {
  try {
    const { id } = req.params;
    const departmentId = Number(id);

if (!Number.isInteger(departmentId) || departmentId <= 0) {
  return res.status(400).json({
    success: false,
    message: "Invalid department ID.",
  });
}
    const result = await pool.query(
      `
        SELECT
          department_id,
          department_name,
          building,
          budget
        FROM public.departments
        WHERE department_id = $1
      `,
      [departmentId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Department not found.",
      });
    }

    res.status(200).json({
      success: true,
      department: result.rows[0],
    });
  } catch (error) {
    console.error("Get department by ID error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve department.",
    });
  }
};

// Search departments
const searchDepartments = async (req, res) => {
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
          department_id,
          department_name,
          building,
          budget
        FROM public.departments
        WHERE
          department_name ILIKE $1
          OR building ILIKE $1
        ORDER BY department_id
      `,
      [searchTerm],
    );

    res.status(200).json({
      success: true,
      total: result.rows.length,
      departments: result.rows,
    });
  } catch (error) {
    console.error("Search departments error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to search departments.",
    });
  }
};

// Create new department
const createDepartment = async (req, res) => {
  try {
    const { department_name, building, budget } = req.body;

    // Validate required field
    if (typeof department_name !== "string") {
  return res.status(400).json({
    success: false,
    message: "Department name must be a valid string.",
  });
}
    if (!department_name || !department_name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Department name is required.",
      });
    }

    
   // Validate budget
if (
  budget !== undefined &&
  budget !== null &&
  (
    (typeof budget !== "number" && typeof budget !== "string") ||
    (typeof budget === "string" && !budget.trim()) ||
    !Number.isFinite(Number(budget)) ||
    Number(budget) < 0
  )
) {
  return res.status(400).json({
    success: false,
    message: "Budget must be a valid non-negative number.",
  });
}

    const result = await pool.query(
      `
        INSERT INTO public.departments (
          department_name,
          building,
          budget
        )
        VALUES ($1, $2, $3)
        RETURNING *
      `,
      [department_name.trim(), building?.trim() || null, budget ?? null],
    );

    res.status(201).json({
      success: true,
      message: "Department created successfully!",
      department: result.rows[0],
    });
  } catch (error) {
    console.error("Create department error:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Department already exists.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to create department.",
    });
  }
};
// Update Departments
const updateDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    const departmentId = Number(id);

if (!Number.isInteger(departmentId) || departmentId <= 0) {
  return res.status(400).json({
    success: false,
    message: "Invalid department ID.",
  });
}
    const { department_name, building, budget } = req.body;

    if (typeof department_name !== "string") {
  return res.status(400).json({
    success: false,
    message: "Department name must be a valid string.",
  });
}

if (!department_name.trim()) {
  return res.status(400).json({
    success: false,
    message: "Department name is required.",
  });
}

if (
  building !== undefined &&
  building !== null &&
  typeof building !== "string"
) {
  return res.status(400).json({
    success: false,
    message: "Building must be a valid string.",
  });
}
    // Validate budget
if (
  budget !== undefined &&
  budget !== null &&
  (
    (typeof budget !== "number" && typeof budget !== "string") ||
    (typeof budget === "string" && !budget.trim()) ||
    !Number.isFinite(Number(budget)) ||
    Number(budget) < 0
  )
) {
  return res.status(400).json({
    success: false,
    message: "Budget must be a valid non-negative number.",
  });
}

    const result = await pool.query(
      `
        UPDATE public.departments
        SET
          department_name = $1,
          building = $2,
          budget = $3
        WHERE department_id = $4
        RETURNING *
      `,
      [department_name.trim(), building?.trim() || null, budget ?? null, departmentId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Department not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Department updated successfully!",
      department: result.rows[0],
    });
  } catch (error) {
    console.error("Update department error:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Department name already exists.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to update department.",
    });
  }
};
// Delete Departments
const deleteDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    const departmentId = Number(id);

if (!Number.isInteger(departmentId) || departmentId <= 0) {
  return res.status(400).json({
    success: false,
    message: "Invalid department ID.",
  });
}
    const result = await pool.query(
      `
        DELETE FROM public.departments
        WHERE department_id = $1
        RETURNING *
      `,
      [departmentId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Department not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Department deleted successfully!",
      department: result.rows[0],
    });
  } catch (error) {
    console.error("Delete department error:", error.message);

    if (error.code === "23503") {
      return res.status(409).json({
        success: false,
        message: "Cannot delete department because related records exist.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to delete department.",
    });
  }
};

module.exports = {
  getAllDepartments,
  getDepartmentById,
  searchDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
};
