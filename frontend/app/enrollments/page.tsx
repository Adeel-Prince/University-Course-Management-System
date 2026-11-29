"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type Enrollment = {
  enrollment_id: number;
  student_id: number;
  student_name: string;
  course_id: number;
  course_code: string;
  course_name: string;
  enrollment_date: string;
  semester: string;
  academic_year: string;
  status: string;
};

type Student = {
  student_id: number;
  first_name: string;
  last_name: string;
  email: string;
};

type Course = {
  course_id: number;
  course_code: string;
  course_name: string;
};

type EnrollmentForm = {
  student_id: string;
  course_id: string;
  enrollment_date: string;
  semester: string;
  academic_year: string;
  status: string;
};

const initialForm: EnrollmentForm = {
  student_id: "",
  course_id: "",
  enrollment_date: "",
  semester: "Fall",
  academic_year: "",
  status: "Enrolled",
};

// Convert API date into a local date input value
const formatDateForInput = (value: string) => {
  if (!value) return "";

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatDate = (value: string) => {
  const dateValue = formatDateForInput(value);

  if (!dateValue) return "—";

  const [year, month, day] = dateValue.split("-");

  return `${day}/${month}/${year}`;
};

export default function EnrollmentsPage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<EnrollmentForm>(initialForm);
  const [formError, setFormError] = useState("");

  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Success and action error notifications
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

  // FetchEnrollments
  const fetchEnrollments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/enrollments`, {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load enrollments.");
      }

      setEnrollments(data.enrollments || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  // FetchFormOptions
  const fetchFormOptions = useCallback(async () => {
    try {
      const [studentsResponse, coursesResponse] = await Promise.all([
        fetch(`${API_URL}/students`, { cache: "no-store" }),
        fetch(`${API_URL}/courses`, { cache: "no-store" }),
      ]);

      const studentsData = await studentsResponse.json();
      const coursesData = await coursesResponse.json();

      if (!studentsResponse.ok || !studentsData.success) {
        throw new Error("Failed to load students.");
      }

      if (!coursesResponse.ok || !coursesData.success) {
        throw new Error("Failed to load courses.");
      }

      setStudents(studentsData.students || []);
      setCourses(coursesData.courses || []);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to load form options.",
      );
    }
  }, []);

  useEffect(() => {
    let isCancelled = false;

    const loadInitialData = () => {
      if (isCancelled) return;

      fetchEnrollments();
      fetchFormOptions();
    };

    queueMicrotask(loadInitialData);

    return () => {
      isCancelled = true;
    };
  }, [fetchEnrollments, fetchFormOptions]);

  // Filter Enrollments
  const filteredEnrollments = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return enrollments;

    return enrollments.filter((enrollment) => {
      return (
        String(enrollment.enrollment_id).includes(keyword) ||
        enrollment.student_name?.toLowerCase().includes(keyword) ||
        enrollment.course_code?.toLowerCase().includes(keyword) ||
        enrollment.course_name?.toLowerCase().includes(keyword) ||
        enrollment.semester?.toLowerCase().includes(keyword) ||
        enrollment.academic_year?.toLowerCase().includes(keyword) ||
        enrollment.status?.toLowerCase().includes(keyword)
      );
    });
  }, [enrollments, search]);

  // Open Add Modal
  const openAddModal = () => {
    setEditingId(null);
    setForm(initialForm);
    setFormError("");
    setActionError("");
    setSuccessMessage("");
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = async (id: number) => {
    try {
      setFormError("");
      setActionError("");
      setSuccessMessage("");

      const response = await fetch(`${API_URL}/enrollments/${id}`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to retrieve enrollment.");
      }

      const enrollment: Enrollment = data.enrollment;

      setEditingId(id);
      setForm({
        student_id: String(enrollment.student_id),
        course_id: String(enrollment.course_id),
        enrollment_date: formatDateForInput(enrollment.enrollment_date),
        semester: enrollment.semester,
        academic_year: enrollment.academic_year,
        status: enrollment.status,
      });

      setIsModalOpen(true);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    }
  };

  // Close Modal
  const closeModal = () => {
    if (saving) return;

    setIsModalOpen(false);
    setEditingId(null);
    setForm(initialForm);
    setFormError("");
  };

  // Add / Update Enrollment
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError("");

    if (
      !form.student_id ||
      !form.course_id ||
      !form.enrollment_date ||
      !form.semester ||
      !form.academic_year.trim() ||
      !form.status.trim()
    ) {
      setFormError("Please fill in all required fields.");
      return;
    }

    const payload = {
      student_id: Number(form.student_id),
      course_id: Number(form.course_id),
      enrollment_date: form.enrollment_date,
      semester: form.semester,
      academic_year: form.academic_year.trim(),
      status: form.status.trim(),
    };

    try {
      setSaving(true);

      const url = editingId
        ? `${API_URL}/enrollments/${editingId}`
        : `${API_URL}/enrollments`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to save enrollment.");
      }

      const wasEditing = editingId !== null;

      setIsModalOpen(false);
      setEditingId(null);
      setForm(initialForm);

      setActionError("");
      setSuccessMessage(
        wasEditing
          ? "Enrollment updated successfully!"
          : "Enrollment created successfully!",
      );

      await fetchEnrollments();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete Enrollment
  const handleDelete = async () => {
    if (deleteId === null) return;

    try {
      setDeleting(true);
      setActionError("");
      setSuccessMessage("");

      const response = await fetch(`${API_URL}/enrollments/${deleteId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to delete enrollment.");
      }

      setDeleteId(null);
      setActionError("");
      setSuccessMessage("Enrollment deleted successfully!");

      await fetchEnrollments();
    } catch (err) {
      setDeleteId(null);
      setActionError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setDeleting(false);
    }
  };

  const enrolledCount = enrollments.filter(
    (item) => item.status.toLowerCase() === "enrolled",
  ).length;

  const completedCount = enrollments.filter(
    (item) => item.status.toLowerCase() === "completed",
  ).length;

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 sm:text-3xl">
              Enrollments
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage student course enrollments and academic records.
            </p>
          </div>

          <button
            onClick={openAddModal}
            className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            + Add Enrollment
          </button>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="mb-5 flex items-center justify-between rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            <span>{successMessage}</span>
            <button onClick={() => setSuccessMessage("")} className="font-bold">
              ✕
            </button>
          </div>
        )}

        {/* Action Error */}
        {actionError && (
          <div className="mb-5 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{actionError}</span>
            <button onClick={() => setActionError("")} className="font-bold">
              ✕
            </button>
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Total Enrollments
            </p>
            <p className="mt-2 text-3xl font-bold text-slate-800">
              {enrollments.length}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Currently Enrolled
            </p>
            <p className="mt-2 text-3xl font-bold text-blue-600">
              {enrolledCount}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Completed</p>
            <p className="mt-2 text-3xl font-bold text-emerald-600">
              {completedCount}
            </p>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                All Enrollments
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {filteredEnrollments.length} enrollment
                {filteredEnrollments.length !== 1 ? "s" : ""} found
              </p>
            </div>

            <div className="w-full sm:max-w-sm">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search enrollments..."
                className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {error && (
            <div className="m-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
              <button
                onClick={fetchEnrollments}
                className="ml-2 font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="p-12 text-center text-sm text-slate-500">
              Loading enrollments...
            </div>
          ) : filteredEnrollments.length === 0 ? (
            <div className="p-12 text-center">
              <p className="font-medium text-slate-700">
                No enrollments found.
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {search
                  ? "Try a different search term."
                  : "Add your first enrollment to get started."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-262.5 text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">ID</th>
                    <th className="px-5 py-4 font-semibold">Student</th>
                    <th className="px-5 py-4 font-semibold">Course</th>
                    <th className="px-5 py-4 font-semibold">Date</th>
                    <th className="px-5 py-4 font-semibold">Semester</th>
                    <th className="px-5 py-4 font-semibold">Academic Year</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredEnrollments.map((enrollment) => (
                    <tr
                      key={enrollment.enrollment_id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 font-medium text-slate-600">
                        #{enrollment.enrollment_id}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {enrollment.student_name}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          Student ID: {enrollment.student_id}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {enrollment.course_code}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {enrollment.course_name}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {formatDate(enrollment.enrollment_date)}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {enrollment.semester}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {enrollment.academic_year}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            enrollment.status.toLowerCase() === "enrolled"
                              ? "bg-blue-100 text-blue-700"
                              : enrollment.status.toLowerCase() === "completed"
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {enrollment.status}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() =>
                              openEditModal(enrollment.enrollment_id)
                            }
                            className="rounded-lg border border-blue-200 px-3 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-50"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => {
                              setActionError("");
                              setSuccessMessage("");
                              setDeleteId(enrollment.enrollment_id);
                            }}
                            className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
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
          <div className="my-8 w-full max-w-2xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  {editingId ? "Edit Enrollment" : "Add Enrollment"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the enrollment information below.
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg px-3 py-2 text-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {formError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {formError}
                </div>
              )}

              {/* Student */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Student <span className="text-red-500">*</span>
                </label>

                <select
                  required
                  value={form.student_id}
                  onChange={(e) =>
                    setForm({ ...form, student_id: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">Select a student</option>
                  {students.map((student) => (
                    <option key={student.student_id} value={student.student_id}>
                      {student.first_name} {student.last_name} — {student.email}
                    </option>
                  ))}
                </select>
              </div>

              {/* Course */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Course <span className="text-red-500">*</span>
                </label>

                <select
                  required
                  value={form.course_id}
                  onChange={(e) =>
                    setForm({ ...form, course_id: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">Select a course</option>
                  {courses.map((course) => (
                    <option key={course.course_id} value={course.course_id}>
                      {course.course_code} — {course.course_name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Enrollment Date */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Enrollment Date <span className="text-red-500">*</span>
                </label>

                <input
                  type="date"
                  required
                  value={form.enrollment_date}
                  onChange={(e) =>
                    setForm({ ...form, enrollment_date: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Semester and Academic Year */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Semester <span className="text-red-500">*</span>
                  </label>

                  <select
                    required
                    value={form.semester}
                    onChange={(e) =>
                      setForm({ ...form, semester: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="Spring">Spring</option>
                    <option value="Summer">Summer</option>
                    <option value="Fall">Fall</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Academic Year <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="text"
                    required
                    value={form.academic_year}
                    onChange={(e) =>
                      setForm({ ...form, academic_year: e.target.value })
                    }
                    placeholder="e.g. 2026-2027"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Status <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  required
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  placeholder="e.g. Enrolled"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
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
                    : editingId
                      ? "Update Enrollment"
                      : "Create Enrollment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId !== null && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-xl text-red-600">
              !
            </div>

            <h2 className="text-lg font-bold text-slate-800">
              Delete Enrollment?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Are you sure you want to delete this enrollment? This action
              cannot be undone. Enrollments linked to grade records cannot be
              deleted.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setDeleteId(null)}
                disabled={deleting}
                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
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
