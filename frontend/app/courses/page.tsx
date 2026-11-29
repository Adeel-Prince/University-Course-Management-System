"use client";

import {
  useCallback,
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

type Course = {
  course_id: number;
  course_code: string;
  course_name: string;
  description: string | null;
  credit_hours: number;
  fee: number | string;
  department_id: number;
  department_name: string;
  instructor_id: number;
  instructor_name: string;
};

type Department = {
  department_id: number;
  department_name: string;
};

type Instructor = {
  instructor_id: number;
  first_name: string;
  last_name: string;
};

type CourseForm = {
  course_code: string;
  course_name: string;
  description: string;
  credit_hours: string;
  fee: string;
  department_id: string;
  instructor_id: string;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const initialForm: CourseForm = {
  course_code: "",
  course_name: "",
  description: "",
  credit_hours: "",
  fee: "",
  department_id: "",
  instructor_id: "",
};

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [instructors, setInstructors] = useState<Instructor[]>([]);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [successMessage, setSuccessMessage] = useState("");
  const [actionError, setActionError] = useState("");
   // Auto-dismiss success and error messages
useEffect(() => {
  if (!successMessage && !actionError) return;

  const timer = window.setTimeout(() => {
    setSuccessMessage("");
    setActionError("");
  }, 4000);

  return () => window.clearTimeout(timer);
}, [successMessage, actionError]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState<number | null>(null);

  const [form, setForm] = useState<CourseForm>(initialForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Fetch all courses
  const fetchCourses = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/courses`, {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load courses.");
      }

      setCourses(data.courses || []);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch departments for dropdown
  const fetchDepartments = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/departments`, {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load departments.");
      }

      setDepartments(data.departments || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load departments.",
      );
    }
  }, []);

  // Fetch instructors for dropdown
  const fetchInstructors = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/instructors`, {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load instructors.");
      }

      setInstructors(data.instructors || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load instructors.",
      );
    }
  }, []);

  useEffect(() => {
    let isCancelled = false;

    const loadInitialData = async () => {
      await Promise.resolve();

      if (!isCancelled) {
        fetchCourses();
        fetchDepartments();
        fetchInstructors();
      }
    };

    void loadInitialData();

    return () => {
      isCancelled = true;
    };
  }, [fetchCourses, fetchDepartments, fetchInstructors]);

  // Handle form changes
  const handleInputChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Open Add Modal
  const openAddModal = () => {
    setIsEditing(false);
    setEditingCourseId(null);
    setForm(initialForm);
    setFormError("");
    setActionError("");
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = async (id: number) => {
    try {
      setFormError("");
      setActionError("");

      const response = await fetch(`${API_URL}/courses/${id}`, {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load course details.");
      }

      const course = data.course;

      setForm({
        course_code: course.course_code || "",
        course_name: course.course_name || "",
        description: course.description || "",
        credit_hours: String(course.credit_hours ?? ""),
        fee: String(course.fee ?? ""),
        department_id: String(course.department_id ?? ""),
        instructor_id: String(course.instructor_id ?? ""),
      });

      setIsEditing(true);
      setEditingCourseId(id);
      setIsModalOpen(true);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Unable to load course.",
      );
    }
  };

  // Close Add/Edit Modal
  const closeModal = () => {
    if (saving) return;

    setIsModalOpen(false);
    setForm(initialForm);
    setFormError("");
  };

  // Submit Add/Edit Form
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setFormError("");
    setSuccessMessage("");

    if (!form.course_code.trim() || !form.course_name.trim()) {
      setFormError("Course code and course name are required.");
      return;
    }

    if (
      !form.credit_hours.trim() ||
      !Number.isInteger(Number(form.credit_hours)) ||
      Number(form.credit_hours) <= 0
    ) {
      setFormError("Credit hours must be a positive whole number.");
      return;
    }

    if (
      !form.fee.trim() ||
      !Number.isFinite(Number(form.fee)) ||
      Number(form.fee) < 0
    ) {
      setFormError("Please enter a valid non-negative course fee.");
      return;
    }

    if (!form.department_id || !form.instructor_id) {
      setFormError("Please select a department and an instructor.");
      return;
    }

    const payload = {
      course_code: form.course_code.trim(),
      course_name: form.course_name.trim(),
      description: form.description.trim() || null,
      credit_hours: Number(form.credit_hours),
      fee: Number(form.fee),
      department_id: Number(form.department_id),
      instructor_id: Number(form.instructor_id),
    };

    try {
      setSaving(true);

      const url = isEditing
        ? `${API_URL}/courses/${editingCourseId}`
        : `${API_URL}/courses`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save course.");
      }

      setIsModalOpen(false);
      setForm(initialForm);

      setSuccessMessage(
        isEditing
          ? "Course updated successfully!"
          : "Course added successfully!",
      );

      await fetchCourses();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Open Delete Confirmation Modal
  const openDeleteModal = (course: Course) => {
    setCourseToDelete(course);
    setActionError("");
    setSuccessMessage("");
  };

  // Close Delete Confirmation Modal
  const closeDeleteModal = () => {
    if (deleting) return;
    setCourseToDelete(null);
  };

  // Delete Course
  const handleDeleteCourse = async () => {
    if (!courseToDelete) return;

    try {
      setDeleting(true);
      setActionError("");

      const response = await fetch(
        `${API_URL}/courses/${courseToDelete.course_id}`,
        {
          method: "DELETE",
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete course.");
      }

      setCourseToDelete(null);
      setSuccessMessage("Course deleted successfully!");

      await fetchCourses();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Unable to delete course.",
      );
      setCourseToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  // Search courses by code, name, or description
  const filteredCourses = courses.filter((course) => {
    const keyword = search.toLowerCase().trim();

    if (!keyword) return true;

    return (
      course.course_code.toLowerCase().includes(keyword) ||
      course.course_name.toLowerCase().includes(keyword) ||
      (course.description || "").toLowerCase().includes(keyword)
    );
  });

  // Format course fee
  const formatFee = (fee: number | string) => {
    return new Intl.NumberFormat("en-PK", {
      maximumFractionDigits: 2,
    }).format(Number(fee));
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Page Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-800">
              Courses
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Manage university courses, fees, departments, and instructors.
            </p>
          </div>

          <button
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <span className="text-lg">+</span>
            Add Course
          </button>
        </div>

        {/* Notifications */}
        {successMessage && (
          <div className="mb-5 flex items-center justify-between rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            <span>{successMessage}</span>
            <button onClick={() => setSuccessMessage("")} className="font-bold">
              ✕
            </button>
          </div>
        )}

        {actionError && (
          <div className="mb-5 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{actionError}</span>
            <button onClick={() => setActionError("")} className="font-bold">
              ✕
            </button>
          </div>
        )}

        {/* Summary and Search */}
        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Courses
              </p>
              <p className="mt-1 text-3xl font-bold text-slate-800">
                {courses.length}
              </p>
            </div>

            <div className="w-full sm:max-w-sm">
              <label
                htmlFor="course-search"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Search Courses
              </label>

              <input
                id="course-search"
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by code, name, description..."
                className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>
        </div>

        {/* Courses Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-800">Course Records</h2>
            <p className="mt-1 text-sm text-slate-500">
              Showing {filteredCourses.length} of {courses.length} courses
            </p>
          </div>

          {loading ? (
            <div className="p-12 text-center text-sm text-slate-500">
              Loading courses...
            </div>
          ) : error ? (
            <div className="p-8 text-center">
              <p className="text-sm text-red-600">{error}</p>
              <button
                onClick={() => {
                  setLoading(true);
                  setError("");
                  fetchCourses();
                  fetchDepartments();
                  fetchInstructors();
                }}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Try Again
              </button>
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              {search
                ? "No courses found matching your search."
                : "No course records available."}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-262.5 text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">ID</th>
                    <th className="px-5 py-4 font-semibold">Course Code</th>
                    <th className="px-5 py-4 font-semibold">Course Name</th>
                    <th className="px-5 py-4 font-semibold">Credit Hours</th>
                    <th className="px-5 py-4 font-semibold">Fee</th>
                    <th className="px-5 py-4 font-semibold">Department</th>
                    <th className="px-5 py-4 font-semibold">Instructor</th>
                    <th className="px-5 py-4 text-center font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredCourses.map((course) => (
                    <tr
                      key={course.course_id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 font-medium text-slate-600">
                        {course.course_id}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-blue-700">
                        {course.course_code}
                      </td>

                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {course.course_name}
                        {course.description && (
                          <p className="mt-1 max-w-xs truncate text-xs font-normal text-slate-500">
                            {course.description}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {course.credit_hours}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {formatFee(course.fee)}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {course.department_name}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {course.instructor_name}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => openEditModal(course.course_id)}
                            className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => openDeleteModal(course)}
                            className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4">
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  {isEditing ? "Edit Course" : "Add New Course"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the course details below.
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg px-3 py-2 text-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2">
                {/* Course Code */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Course Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="course_code"
                    value={form.course_code}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g. SE301"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Course Name */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Course Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="course_name"
                    value={form.course_name}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter course name"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Credit Hours */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Credit Hours <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="credit_hours"
                    value={form.credit_hours}
                    onChange={handleInputChange}
                    required
                    min="1"
                    step="1"
                    placeholder="e.g. 3"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Fee */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Course Fee <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="fee"
                    value={form.fee}
                    onChange={handleInputChange}
                    required
                    min="0"
                    step="any"
                    placeholder="Enter course fee"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Department */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Department <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="department_id"
                    value={form.department_id}
                    onChange={handleInputChange}
                    required
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="">Select Department</option>
                    {departments.map((department) => (
                      <option
                        key={department.department_id}
                        value={department.department_id}
                      >
                        {department.department_name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Instructor */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Instructor <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="instructor_id"
                    value={form.instructor_id}
                    onChange={handleInputChange}
                    required
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="">Select Instructor</option>
                    {instructors.map((instructor) => (
                      <option
                        key={instructor.instructor_id}
                        value={instructor.instructor_id}
                      >
                        {instructor.first_name} {instructor.last_name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Description */}
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleInputChange}
                    rows={3}
                    placeholder="Enter course description (optional)"
                    className="w-full resize-y rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              {/* Form Error */}
              {formError && (
                <div className="mx-6 mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {formError}
                </div>
              )}

              {/* Modal Actions */}
              <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-200 px-6 py-5 sm:flex-row">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : isEditing
                      ? "Update Course"
                      : "Create Course"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {courseToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-7 w-7 text-red-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3m-12 0h18"
                />
              </svg>
            </div>

            <h2 className="mt-5 text-center text-xl font-bold text-slate-800">
              Delete Course?
            </h2>

            <p className="mt-3 text-center text-sm leading-6 text-slate-500">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-800">
                {courseToDelete.course_code} - {courseToDelete.course_name}
              </span>
              ? This action cannot be undone.
            </p>

            <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-center text-xs text-amber-700">
              Courses linked to existing enrollments cannot be deleted.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                onClick={closeDeleteModal}
                disabled={deleting}
                className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDeleteCourse}
                disabled={deleting}
                className="flex-1 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
