"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  CheckCircle2,
  CircleAlert,
  ClipboardList,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Save,
  Trash2,
  UserRound,
  X,
} from "lucide-react";

type Grade = {
  grade_id: number;
  enrollment_id: number;
  student_id: number;
  student_name: string;
  course_id: number;
  course_code: string;
  course_name: string;
  marks_obtained: number;
  total_marks: number;
  letter_grade: string;
  remarks: string | null;
  result_date: string;
};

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

type GradeForm = {
  enrollment_id: string;
  marks_obtained: string;
  total_marks: string;
  letter_grade: string;
  remarks: string;
  result_date: string;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const getLocalDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const initialForm: GradeForm = {
  enrollment_id: "",
  marks_obtained: "",
  total_marks: "100",
  letter_grade: "A",
  remarks: "",
  result_date: getLocalDate(),
};

export default function GradesPage() {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<GradeForm>(initialForm);
  const [formError, setFormError] = useState("");

  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Auto-dismiss notifications
  useEffect(() => {
    if (!success && !error) return;

    const timer = window.setTimeout(() => {
      setSuccess("");
      setError("");
    }, 4000);

    return () => window.clearTimeout(timer);
  }, [success, error]);

  // Fetch grades and enrollments
  const fetchData = useCallback(async () => {
    try {
      const [gradesResponse, enrollmentsResponse] = await Promise.all([
        fetch(`${API_URL}/grades`, { cache: "no-store" }),
        fetch(`${API_URL}/enrollments`, { cache: "no-store" }),
      ]);

      const gradesData = await gradesResponse.json();
      const enrollmentsData = await enrollmentsResponse.json();

      if (!gradesResponse.ok) {
        throw new Error(gradesData.message || "Failed to load grades.");
      }

      if (!enrollmentsResponse.ok) {
        throw new Error(
          enrollmentsData.message || "Failed to load enrollments.",
        );
      }

      setGrades(gradesData.grades || []);
      setEnrollments(enrollmentsData.enrollments || []);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchData();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [fetchData]);

  // Enrollments without existing grade records
  const availableEnrollments = useMemo(() => {
    const gradedEnrollmentIds = new Set(
      grades.map((grade) => grade.enrollment_id),
    );

    return enrollments.filter(
      (enrollment) => !gradedEnrollmentIds.has(enrollment.enrollment_id),
    );
  }, [enrollments, grades]);

  // Search and filter grades
  const filteredGrades = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return grades;

    return grades.filter((grade) => {
      return (
        String(grade.grade_id).includes(keyword) ||
        String(grade.enrollment_id).includes(keyword) ||
        grade.student_name?.toLowerCase().includes(keyword) ||
        grade.course_code?.toLowerCase().includes(keyword) ||
        grade.course_name?.toLowerCase().includes(keyword) ||
        grade.letter_grade?.toLowerCase().includes(keyword) ||
        grade.remarks?.toLowerCase().includes(keyword)
      );
    });
  }, [grades, search]);

  const showMessage = (message: string, type: "success" | "error") => {
    if (type === "success") {
      setSuccess(message);
      setError("");
    } else {
      setError(message);
      setSuccess("");
    }
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm({
      ...initialForm,
      result_date: getLocalDate(),
    });
    setFormError("");
    setShowForm(true);
  };

  const openEditForm = async (gradeId: number) => {
    try {
      setFormError("");
      setError("");

      const response = await fetch(`${API_URL}/grades/${gradeId}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load grade.");
      }

      const grade: Grade = data.grade;

      setEditingId(gradeId);

      setForm({
        enrollment_id: String(grade.enrollment_id),
        marks_obtained: String(grade.marks_obtained),
        total_marks: String(grade.total_marks),
        letter_grade: grade.letter_grade,
        remarks: grade.remarks || "",
        result_date: String(grade.result_date).slice(0, 10),
      });

      setShowForm(true);
    } catch (err) {
      showMessage(
        err instanceof Error ? err.message : "Failed to load grade.",
        "error",
      );
    }
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingId(null);
    setForm(initialForm);
    setFormError("");
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError("");

    const marks = Number(form.marks_obtained);
    const totalMarks = Number(form.total_marks);

    if (!form.enrollment_id) {
      setFormError("Please select an enrollment.");
      return;
    }

    if (
      form.marks_obtained.trim() === "" ||
      form.total_marks.trim() === "" ||
      !Number.isFinite(marks) ||
      !Number.isFinite(totalMarks)
    ) {
      setFormError("Please enter valid numeric marks.");
      return;
    }

    if (marks < 0 || marks > 100 || totalMarks <= 0 || marks > totalMarks) {
      setFormError(
        "Invalid marks. Obtained marks must be between 0 and 100 and cannot exceed total marks.",
      );
      return;
    }

    if (!form.result_date) {
      setFormError("Please select a result date.");
      return;
    }

    const payload = {
      enrollment_id: Number(form.enrollment_id),
      marks_obtained: marks,
      total_marks: totalMarks,
      letter_grade: form.letter_grade,
      remarks: form.remarks.trim(),
      result_date: form.result_date,
    };

    try {
      setSaving(true);

      const url = editingId
        ? `${API_URL}/grades/${editingId}`
        : `${API_URL}/grades`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save grade.");
      }

      closeForm();
      await fetchData();

      showMessage(
        editingId
          ? "Grade updated successfully!"
          : "Grade created successfully!",
        "success",
      );
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      setDeleting(true);

      const response = await fetch(`${API_URL}/grades/${deleteId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete grade.");
      }

      setDeleteId(null);
      await fetchData();

      showMessage("Grade deleted successfully!", "success");
    } catch (err) {
      showMessage(
        err instanceof Error ? err.message : "Failed to delete grade.",
        "error",
      );
    } finally {
      setDeleting(false);
    }
  };

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case "A+":
      case "A":
        return "bg-green-100 text-green-700";
      case "B":
        return "bg-blue-100 text-blue-700";
      case "C":
        return "bg-yellow-100 text-yellow-700";
      case "D":
        return "bg-red-100 text-red-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  const formatDate = (date: string) => {
    if (!date) return "—";

    const datePart = String(date).slice(0, 10);
    const [year, month, day] = datePart.split("-");

    if (!year || !month || !day) return datePart;

    return `${day}-${month}-${year}`;
  };

  const averagePercentage = useMemo(() => {
    if (grades.length === 0) return "0.0";

    const total = grades.reduce((sum, grade) => {
      const percentage =
        (Number(grade.marks_obtained) / Number(grade.total_marks)) * 100;

      return sum + percentage;
    }, 0);

    return (total / grades.length).toFixed(1);
  }, [grades]);

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mb-1 text-sm font-medium text-blue-600">
              Academic Management
            </p>

            <h1 className="text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
              Grades Management
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage student grades, marks, and academic results.
            </p>
          </div>

          <button
            onClick={openAddForm}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Grade
          </button>
        </div>

        {/* Notifications */}
        {success && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={18} className="shrink-0" />
              <span>{success}</span>
            </div>

            <button
              onClick={() => setSuccess("")}
              aria-label="Dismiss success message"
              className="rounded-md p-1 transition hover:bg-green-100"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {error && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <div className="flex items-center gap-2">
              <CircleAlert size={18} className="shrink-0" />
              <span>{error}</span>
            </div>

            <button
              onClick={() => setError("")}
              aria-label="Dismiss error message"
              className="rounded-md p-1 transition hover:bg-red-100"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Statistics */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total Grade Records
                </p>

                <h2 className="mt-2 text-3xl font-bold text-slate-800">
                  {grades.length}
                </h2>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <ClipboardList size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Average Percentage
                </p>

                <h2 className="mt-2 text-3xl font-bold text-slate-800">
                  {averagePercentage}%
                </h2>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-600">
                <ChartNoAxesColumnIncreasing size={24} />
              </div>
            </div>
          </div>
        </div>

        {/* Grades Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                All Grades
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                View and manage student academic results.
              </p>
            </div>

            <div className="relative w-full sm:max-w-sm">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search grades, students, courses..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
                >
                  <X size={17} />
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 p-12 text-sm text-slate-500">
              <LoaderCircle size={28} className="animate-spin text-blue-600" />
              Loading grades...
            </div>
          ) : filteredGrades.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                <BookOpen size={28} />
              </div>

              <h3 className="font-semibold text-slate-700">
                {search ? "No matching grades found" : "No grades available"}
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                {search
                  ? "Try searching with another keyword."
                  : "Create a grade record to get started."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-275 text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">ID</th>
                    <th className="px-5 py-4 font-semibold">Student</th>
                    <th className="px-5 py-4 font-semibold">Course</th>
                    <th className="px-5 py-4 font-semibold">Marks</th>
                    <th className="px-5 py-4 font-semibold">Percentage</th>
                    <th className="px-5 py-4 font-semibold">Letter Grade</th>
                    <th className="px-5 py-4 font-semibold">Result Date</th>
                    <th className="px-5 py-4 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredGrades.map((grade) => {
                    const percentage =
                      (Number(grade.marks_obtained) /
                        Number(grade.total_marks)) *
                      100;

                    return (
                      <tr
                        key={grade.grade_id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-5 py-4 font-medium text-slate-700">
                          #{grade.grade_id}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                              <UserRound size={17} />
                            </div>

                            <div>
                              <p className="font-semibold text-slate-800">
                                {grade.student_name}
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                Enrollment #{grade.enrollment_id}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <BookOpen
                              size={16}
                              className="shrink-0 text-slate-400"
                            />

                            <div>
                              <p className="font-semibold text-slate-800">
                                {grade.course_code}
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                {grade.course_name}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 font-medium text-slate-700">
                          {grade.marks_obtained} / {grade.total_marks}
                        </td>

                        <td className="px-5 py-4 text-slate-700">
                          {percentage.toFixed(1)}%
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getGradeColor(
                              grade.letter_grade,
                            )}`}
                          >
                            {grade.letter_grade}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          <div className="flex items-center gap-2">
                            <CalendarDays
                              size={15}
                              className="text-slate-400"
                            />
                            {formatDate(grade.result_date)}
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => openEditForm(grade.grade_id)}
                              className="inline-flex items-center gap-1.5 rounded-md bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                            >
                              <Pencil size={14} />
                              Edit
                            </button>

                            <button
                              onClick={() => setDeleteId(grade.grade_id)}
                              className="inline-flex items-center gap-1.5 rounded-md bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                            >
                              <Trash2 size={14} />
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="border-t border-slate-200 px-5 py-4 text-xs text-slate-500">
            Showing {filteredGrades.length} of {grades.length} grade records
          </div>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-[2px]">
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  {editingId ? "Update Grade" : "Add New Grade"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Enter the student&apos;s academic result details.
                </p>
              </div>

              <button
                onClick={closeForm}
                disabled={saving}
                aria-label="Close form"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {formError && (
                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  <CircleAlert size={18} className="mt-0.5 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Enrollment <span className="text-red-500">*</span>
                </label>

                <select
                  name="enrollment_id"
                  value={form.enrollment_id}
                  onChange={handleChange}
                  required
                  disabled={Boolean(editingId)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                >
                  <option value="">Select an enrollment</option>

                  {editingId &&
                    enrollments
                      .filter(
                        (enrollment) =>
                          enrollment.enrollment_id ===
                          Number(form.enrollment_id),
                      )
                      .map((enrollment) => (
                        <option
                          key={enrollment.enrollment_id}
                          value={enrollment.enrollment_id}
                        >
                          #{enrollment.enrollment_id} —{" "}
                          {enrollment.student_name} ({enrollment.course_code})
                        </option>
                      ))}

                  {!editingId &&
                    availableEnrollments.map((enrollment) => (
                      <option
                        key={enrollment.enrollment_id}
                        value={enrollment.enrollment_id}
                      >
                        #{enrollment.enrollment_id} — {enrollment.student_name}{" "}
                        ({enrollment.course_code} - {enrollment.course_name})
                      </option>
                    ))}
                </select>

                {!editingId && availableEnrollments.length === 0 && (
                  <p className="mt-2 text-xs text-amber-700">
                    All existing enrollments already have grades. Create a new
                    enrollment first to add another grade.
                  </p>
                )}

                {editingId && (
                  <p className="mt-2 text-xs text-slate-500">
                    The enrollment linked to this grade cannot be changed here.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Marks Obtained <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="number"
                    name="marks_obtained"
                    value={form.marks_obtained}
                    onChange={handleChange}
                    min="0"
                    max="100"
                    step="any"
                    required
                    placeholder="e.g. 85"
                    className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Total Marks <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="number"
                    name="total_marks"
                    value={form.total_marks}
                    onChange={handleChange}
                    min="0.01"
                    step="any"
                    required
                    placeholder="e.g. 100"
                    className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Letter Grade <span className="text-red-500">*</span>
                  </label>

                  <select
                    name="letter_grade"
                    value={form.letter_grade}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="A+">A+</option>
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                    <option value="D">D</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Result Date <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="date"
                    name="result_date"
                    value={form.result_date}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Remarks
                </label>

                <textarea
                  name="remarks"
                  value={form.remarks}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Optional remarks about student performance..."
                  className="w-full resize-none rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    saving || (!editingId && availableEnrollments.length === 0)
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={17} />
                      {editingId ? "Update Grade" : "Save Grade"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <Trash2 size={23} />
            </div>

            <h2 className="text-lg font-bold text-slate-800">Delete Grade?</h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Are you sure you want to delete this grade record? This action
              cannot be undone.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                onClick={() => setDeleteId(null)}
                disabled={deleting}
                className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? (
                  <>
                    <LoaderCircle size={17} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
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
