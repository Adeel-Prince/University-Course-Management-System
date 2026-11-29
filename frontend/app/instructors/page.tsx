"use client";

import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";

type Instructor = {
  instructor_id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  qualification: string;
  hire_date: string;
  salary: number | string | null;
  status: string;
  department_name: string;
};

type Department = {
  department_id: number;
  department_name: string;
};

type InstructorForm = {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  qualification: string;
  hire_date: string;
  salary: string;
  department_id: string;
  status: string;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const initialForm: InstructorForm = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  qualification: "",
  hire_date: "",
  salary: "",
  department_id: "",
  status: "Active",
};

export default function InstructorsPage() {
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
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
  const [editingInstructorId, setEditingInstructorId] = useState<number | null>(
    null,
  );

  const [form, setForm] = useState<InstructorForm>(initialForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [instructorToDelete, setInstructorToDelete] =
    useState<Instructor | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Fetch instructors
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

 useEffect(() => {
  const timer = window.setTimeout(() => {
    void fetchInstructors();
    void fetchDepartments();
  }, 0);

  return () => window.clearTimeout(timer);
}, [fetchInstructors, fetchDepartments]);

  // Handle form input
  const handleInputChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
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
    setEditingInstructorId(null);
    setForm(initialForm);
    setFormError("");
    setActionError("");
    setIsModalOpen(true);
  };

  // Convert API date to date input value
  const getDateInputValue = (value: string) => {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value.substring(0, 10);
    }

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // Open Edit Modal
  const openEditModal = async (id: number) => {
    try {
      setFormError("");
      setActionError("");

      const response = await fetch(`${API_URL}/instructors/${id}`, {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load instructor details.");
      }

      const instructor = data.instructor;

      setForm({
        first_name: instructor.first_name || "",
        last_name: instructor.last_name || "",
        email: instructor.email || "",
        phone: instructor.phone || "",
        qualification: instructor.qualification || "",
        hire_date: getDateInputValue(instructor.hire_date),
        salary:
          instructor.salary !== null && instructor.salary !== undefined
            ? String(instructor.salary)
            : "",
        department_id: String(instructor.department_id || ""),
        status: instructor.status || "Active",
      });

      setIsEditing(true);
      setEditingInstructorId(id);
      setIsModalOpen(true);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Unable to load instructor.",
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

    if (!form.first_name.trim() || !form.last_name.trim()) {
      setFormError("Please enter the instructor's full name.");
      return;
    }

    if (!form.email.trim()) {
      setFormError("Email address is required.");
      return;
    }

    if (!form.qualification.trim()) {
      setFormError("Qualification is required.");
      return;
    }

    if (!form.hire_date || !form.department_id) {
      setFormError("Please provide hire date and department.");
      return;
    }

    if (form.salary.trim() && Number(form.salary) < 0) {
      setFormError("Salary cannot be negative.");
      return;
    }

    if (form.salary.trim() && !Number.isFinite(Number(form.salary))) {
      setFormError("Please enter a valid salary.");
      return;
    }

    const payload = {
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || null,
      qualification: form.qualification.trim(),
      hire_date: form.hire_date,
      salary: form.salary.trim() ? Number(form.salary) : null,
      department_id: Number(form.department_id),
      status: form.status,
    };

    try {
      setSaving(true);

      const url = isEditing
        ? `${API_URL}/instructors/${editingInstructorId}`
        : `${API_URL}/instructors`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save instructor.");
      }

      setIsModalOpen(false);
      setForm(initialForm);
      setSuccessMessage(
        isEditing
          ? "Instructor updated successfully!"
          : "Instructor added successfully!",
      );

      await fetchInstructors();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Open Delete Confirmation Modal
  const openDeleteModal = (instructor: Instructor) => {
    setInstructorToDelete(instructor);
    setActionError("");
    setSuccessMessage("");
  };

  // Close Delete Confirmation Modal
  const closeDeleteModal = () => {
    if (deleting) return;
    setInstructorToDelete(null);
  };

  // Delete Instructor
  const handleDeleteInstructor = async () => {
    if (!instructorToDelete) return;

    try {
      setDeleting(true);
      setActionError("");

      const response = await fetch(
        `${API_URL}/instructors/${instructorToDelete.instructor_id}`,
        {
          method: "DELETE",
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete instructor.");
      }

      setInstructorToDelete(null);
      setSuccessMessage("Instructor deleted successfully!");

      await fetchInstructors();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Unable to delete instructor.",
      );
      setInstructorToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  // Client-side search
  const filteredInstructors = instructors.filter((instructor) => {
    const keyword = search.toLowerCase().trim();

    if (!keyword) return true;

    const fullName =
      `${instructor.first_name} ${instructor.last_name}`.toLowerCase();

    return (
      fullName.includes(keyword) ||
      instructor.email.toLowerCase().includes(keyword) ||
      instructor.qualification.toLowerCase().includes(keyword) ||
      instructor.department_name.toLowerCase().includes(keyword) ||
      instructor.status.toLowerCase().includes(keyword)
    );
  });

  // Format salary
  const formatSalary = (salary: number | string | null) => {
    if (salary === null || salary === undefined || salary === "") {
      return "—";
    }

    return new Intl.NumberFormat("en-PK", {
      maximumFractionDigits: 2,
    }).format(Number(salary));
  };

  // Format date for table
  const formatDate = (value: string) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value.substring(0, 10);
    }

    return date.toLocaleDateString("en-GB");
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Page Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-800">
              Instructors
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Manage university instructors and their information.
            </p>
          </div>

          <button
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <span className="text-lg">+</span>
            Add Instructor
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
                Total Instructors
              </p>
              <p className="mt-1 text-3xl font-bold text-slate-800">
                {instructors.length}
              </p>
            </div>

            <div className="w-full sm:max-w-sm">
              <label
                htmlFor="instructor-search"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Search Instructors
              </label>

              <input
                id="instructor-search"
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by name, email, qualification..."
                className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>
        </div>

        {/* Instructors Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-800">Instructor Records</h2>
            <p className="mt-1 text-sm text-slate-500">
              Showing {filteredInstructors.length} of {instructors.length}{" "}
              instructors
            </p>
          </div>

          {loading ? (
            <div className="p-12 text-center text-sm text-slate-500">
              Loading instructors...
            </div>
          ) : error ? (
            <div className="p-8 text-center">
              <p className="text-sm text-red-600">{error}</p>
              <button
                onClick={() => {
                  fetchInstructors();
                  fetchDepartments();
                }}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Try Again
              </button>
            </div>
          ) : filteredInstructors.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              {search
                ? "No instructors found matching your search."
                : "No instructor records available."}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-275 text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">ID</th>
                    <th className="px-5 py-4 font-semibold">Instructor</th>
                    <th className="px-5 py-4 font-semibold">Email</th>
                    <th className="px-5 py-4 font-semibold">Qualification</th>
                    <th className="px-5 py-4 font-semibold">Department</th>
                    <th className="px-5 py-4 font-semibold">Hire Date</th>
                    <th className="px-5 py-4 font-semibold">Salary</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 text-center font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredInstructors.map((instructor) => (
                    <tr
                      key={instructor.instructor_id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 font-medium text-slate-600">
                        {instructor.instructor_id}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-800">
                        {instructor.first_name} {instructor.last_name}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {instructor.email}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {instructor.qualification}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {instructor.department_name}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {formatDate(instructor.hire_date)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {formatSalary(instructor.salary)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            instructor.status?.toLowerCase() === "active"
                              ? "bg-green-100 text-green-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {instructor.status}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() =>
                              openEditModal(instructor.instructor_id)
                            }
                            className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => openDeleteModal(instructor)}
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
                  {isEditing ? "Edit Instructor" : "Add New Instructor"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the instructor details below.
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
                {/* First Name */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    First Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="first_name"
                    value={form.first_name}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter first name"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Last Name */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Last Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="last_name"
                    value={form.last_name}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter last name"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleInputChange}
                    required
                    placeholder="instructor@example.com"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleInputChange}
                    placeholder="03001234567"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Qualification */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Qualification <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="qualification"
                    value={form.qualification}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g. MS Computer Science"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Hire Date */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Hire Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="hire_date"
                    value={form.hire_date}
                    onChange={handleInputChange}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Salary */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Salary
                  </label>
                  <input
                    type="number"
                    name="salary"
                    value={form.salary}
                    onChange={handleInputChange}
                    min="0"
                    step="any"
                    placeholder="Enter salary"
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

                {/* Status */}
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Status
                  </label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleInputChange}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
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
                      ? "Update Instructor"
                      : "Create Instructor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {instructorToDelete && (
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
              Delete Instructor?
            </h2>

            <p className="mt-3 text-center text-sm leading-6 text-slate-500">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-800">
                {instructorToDelete.first_name} {instructorToDelete.last_name}
              </span>
              ? This action cannot be undone.
            </p>

            <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-center text-xs text-amber-700">
              Instructors assigned to existing courses cannot be deleted.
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
                onClick={handleDeleteInstructor}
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
