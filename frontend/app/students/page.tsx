"use client";

import { useCallback, useEffect, useState } from "react";
import {
  UserPlus,
  Search,
  X,
  Pencil,
  Trash2,
  CheckCircle2,
  AlertCircle,
  GraduationCap,
  Users,
  Save,
  LoaderCircle,
  UserRound,
} from "lucide-react";

type Student = {
  student_id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string | null;
  gender: string;
  status: string;
  department_name: string | null;
};

type Department = {
  department_id: number;
  department_name: string;
};

type StudentForm = {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  gender: string;
  date_of_birth: string;
  admission_date: string;
  department_id: string;
  status: string;
};

const initialForm: StudentForm = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  gender: "",
  date_of_birth: "",
  admission_date: "",
  department_id: "",
  status: "Active",
};

const inputClass =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export default function StudentsPage() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const [students, setStudents] = useState<Student[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState<number | null>(null);

  const [form, setForm] = useState<StudentForm>(initialForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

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

  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Fetch Students
  const fetchStudents = useCallback(async () => {
    try {
      if (!apiUrl) {
        throw new Error("API URL is not configured.");
      }

      const response = await fetch(`${apiUrl}/students`, {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to fetch students.");
      }

      setStudents(data.students || []);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [apiUrl]);

  // Fetch Departments
  const fetchDepartments = useCallback(async () => {
    try {
      if (!apiUrl) {
        throw new Error("API URL is not configured.");
      }

      const response = await fetch(`${apiUrl}/departments`, {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to fetch departments.");
      }

      setDepartments(data.departments || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load departments.",
      );
    }
  }, [apiUrl]);

  // Initial Data Fetch
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchStudents();
      void fetchDepartments();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [fetchStudents, fetchDepartments]);

  // Handle Form Input Changes
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Open Add Student Modal
  const openAddModal = () => {
    setIsEditing(false);
    setEditingStudentId(null);
    setForm(initialForm);
    setFormError("");
    setActionError("");
    setIsModalOpen(true);
  };

  // Open Edit Student Modal
  const openEditModal = async (studentId: number) => {
    try {
      setFormError("");
      setActionError("");

      if (!apiUrl) {
        throw new Error("API URL is not configured.");
      }

      const response = await fetch(`${apiUrl}/students/${studentId}`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to retrieve student.");
      }

      const student = data.student;

      setForm({
        first_name: student.first_name || "",
        last_name: student.last_name || "",
        email: student.email || "",
        phone: student.phone || "",
        gender: student.gender || "",
        date_of_birth: student.date_of_birth || "",
        admission_date: student.admission_date || "",
        department_id: String(student.department_id || ""),
        status: student.status || "Active",
      });

      setIsEditing(true);
      setEditingStudentId(studentId);
      setIsModalOpen(true);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    }
  };

  // Add / Update Student
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setSaving(true);
      setFormError("");
      setSuccessMessage("");

      if (!apiUrl) {
        throw new Error("API URL is not configured.");
      }

      const url = isEditing
        ? `${apiUrl}/students/${editingStudentId}`
        : `${apiUrl}/students`;

      const method = isEditing ? "PUT" : "POST";

      const payload = isEditing
        ? {
            ...form,
            phone: form.phone.trim() || null,
            admission_date: form.admission_date || null,
            department_id: Number(form.department_id),
          }
        : {
            first_name: form.first_name,
            last_name: form.last_name,
            email: form.email,
            phone: form.phone.trim() || null,
            gender: form.gender,
            date_of_birth: form.date_of_birth,
            department_id: Number(form.department_id),
          };

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            `Failed to ${isEditing ? "update" : "create"} student.`,
        );
      }

      await fetchStudents();

      setIsModalOpen(false);
      setForm(initialForm);
      setEditingStudentId(null);

      setSuccessMessage(
        isEditing
          ? "Student updated successfully!"
          : "Student created successfully!",
      );
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Open Delete Confirmation Modal
  const openDeleteModal = (student: Student) => {
    setActionError("");
    setSuccessMessage("");
    setStudentToDelete(student);
  };

  // Close Delete Confirmation Modal
  const closeDeleteModal = () => {
    if (!deleting) {
      setStudentToDelete(null);
    }
  };

  // Delete Student
  const handleDeleteStudent = async () => {
    if (!studentToDelete) return;

    try {
      setDeleting(true);
      setActionError("");
      setSuccessMessage("");

      if (!apiUrl) {
        throw new Error("API URL is not configured.");
      }

      const response = await fetch(
        `${apiUrl}/students/${studentToDelete.student_id}`,
        {
          method: "DELETE",
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to delete student.");
      }

      const deletedName = `${studentToDelete.first_name} ${studentToDelete.last_name}`;

      setStudentToDelete(null);
      setSuccessMessage(`${deletedName} deleted successfully!`);

      await fetchStudents();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setDeleting(false);
    }
  };

  // Filter Students
  const filteredStudents = students.filter((student) => {
    const searchValue = search.toLowerCase();

    return (
      student.first_name.toLowerCase().includes(searchValue) ||
      student.last_name.toLowerCase().includes(searchValue) ||
      student.email.toLowerCase().includes(searchValue) ||
      (student.department_name || "").toLowerCase().includes(searchValue)
    );
  });

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <GraduationCap size={24} />
              </div>

              <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                  Students
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Manage student records and information.
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            disabled={saving || deleting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-md disabled:opacity-50"
          >
            <UserPlus size={18} />
            Add Student
          </button>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 size={19} className="shrink-0" />
              <span>{successMessage}</span>
            </div>

            <button
              type="button"
              aria-label="Close success message"
              onClick={() => setSuccessMessage("")}
              className="rounded-lg p-1 transition hover:bg-emerald-100"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Action Error */}
        {actionError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <div className="flex items-center gap-2">
              <AlertCircle size={19} className="shrink-0" />
              <span>{actionError}</span>
            </div>

            <button
              type="button"
              aria-label="Close error message"
              onClick={() => setActionError("")}
              className="rounded-lg p-1 transition hover:bg-red-100"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Summary and Search */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Users size={23} />
              </div>

              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total Students
                </p>
                <p className="mt-1 text-3xl font-bold text-slate-900">
                  {students.length}
                </p>
              </div>
            </div>

            <div className="w-full sm:max-w-md">
              <label
                htmlFor="student-search"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Search Students
              </label>

              <div className="relative">
                <Search
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="student-search"
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name, email or department..."
                  className="w-full rounded-xl border border-slate-300 py-3 pl-11 pr-11 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X size={17} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Students Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-5">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                All Students
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                View, update and delete student records.
              </p>
            </div>

            <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600">
              {filteredStudents.length} Records
            </span>
          </div>

          {error ? (
            <div className="flex items-center gap-2 p-6 text-sm text-red-600">
              <AlertCircle size={18} />
              {error}
            </div>
          ) : loading ? (
            <div className="flex flex-col items-center justify-center gap-3 p-12 text-sm text-slate-500">
              <LoaderCircle size={25} className="animate-spin text-blue-600" />
              Loading students...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-225 text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">ID</th>
                    <th className="px-6 py-4 font-semibold">Student Name</th>
                    <th className="px-6 py-4 font-semibold">Email</th>
                    <th className="px-6 py-4 font-semibold">Gender</th>
                    <th className="px-6 py-4 font-semibold">Department</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 font-semibold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-6 py-12 text-center text-sm text-slate-500"
                      >
                        <div className="flex flex-col items-center gap-2">
                          <Search size={25} className="text-slate-300" />
                          <p className="font-medium">No students found.</p>
                          {search && (
                            <button
                              type="button"
                              onClick={() => setSearch("")}
                              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                            >
                              Clear search
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((student) => (
                      <tr
                        key={student.student_id}
                        className="transition-colors duration-200 hover:bg-slate-50"
                      >
                        <td className="px-6 py-4 text-sm font-medium text-slate-600">
                          #{student.student_id}
                        </td>

                        <td className="px-6 py-4 text-sm font-semibold text-slate-900">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                              <UserRound size={17} />
                            </div>
                            {student.first_name} {student.last_name}
                          </div>
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          {student.email}
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          {student.gender}
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          {student.department_name || "N/A"}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                              student.status === "Active"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                student.status === "Active"
                                  ? "bg-emerald-500"
                                  : "bg-slate-400"
                              }`}
                            />
                            {student.status}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(student.student_id)}
                              disabled={saving || deleting}
                              aria-label={`Edit ${student.first_name} ${student.last_name}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:border-blue-200 hover:bg-blue-100 disabled:opacity-50"
                            >
                              <Pencil size={14} />
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => openDeleteModal(student)}
                              disabled={saving || deleting}
                              aria-label={`Delete ${student.first_name} ${student.last_name}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:border-red-200 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <Trash2 size={14} />
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Student Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  {isEditing ? <Pencil size={21} /> : <UserPlus size={22} />}
                </div>

                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {isEditing ? "Edit Student" : "Add New Student"}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {isEditing
                      ? "Update student information."
                      : "Enter the details to create a student record."}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                disabled={saving}
                aria-label="Close student form"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {formError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                  <AlertCircle size={18} className="shrink-0" />
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="first_name"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    First Name *
                  </label>
                  <input
                    id="first_name"
                    type="text"
                    name="first_name"
                    value={form.first_name}
                    onChange={handleInputChange}
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="last_name"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Last Name *
                  </label>
                  <input
                    id="last_name"
                    type="text"
                    name="last_name"
                    value={form.last_name}
                    onChange={handleInputChange}
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Email *
                  </label>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleInputChange}
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Phone
                  </label>
                  <input
                    id="phone"
                    type="text"
                    name="phone"
                    value={form.phone}
                    onChange={handleInputChange}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="gender"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Gender *
                  </label>
                  <select
                    id="gender"
                    name="gender"
                    value={form.gender}
                    onChange={handleInputChange}
                    required
                    className={inputClass}
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="date_of_birth"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Date of Birth *
                  </label>
                  <input
                    id="date_of_birth"
                    type="date"
                    name="date_of_birth"
                    value={form.date_of_birth}
                    onChange={handleInputChange}
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="admission_date"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Admission Date
                  </label>
                  <input
                    id="admission_date"
                    type="date"
                    name="admission_date"
                    value={form.admission_date}
                    onChange={handleInputChange}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="department_id"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Department *
                  </label>
                  <select
                    id="department_id"
                    name="department_id"
                    value={form.department_id}
                    onChange={handleInputChange}
                    required
                    className={inputClass}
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

                <div>
                  <label
                    htmlFor="status"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Status *
                  </label>
                  <select
                    id="status"
                    name="status"
                    value={form.status}
                    onChange={handleInputChange}
                    required
                    className={inputClass}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Graduated">Graduated</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={saving}
                  className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={17} />
                      {isEditing ? "Update Student" : "Create Student"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Delete Confirmation Modal */}
      {studentToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <Trash2 size={27} strokeWidth={1.9} />
            </div>

            <h2 className="mt-5 text-xl font-bold text-slate-900">
              Delete Student?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-900">
                {studentToDelete.first_name} {studentToDelete.last_name}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={deleting}
                className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteStudent}
                disabled={deleting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deleting ? (
                  <>
                    <LoaderCircle size={17} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={17} />
                    Yes, Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
