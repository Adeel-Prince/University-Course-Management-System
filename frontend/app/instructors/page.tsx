"use client";

import {
  useCallback,
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  Users,
  UserPlus,
  UserRound,
  Search,
  X,
  Pencil,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Save,
  LoaderCircle,
  GraduationCap,
  Mail,
  Phone,
  CalendarDays,
  Wallet,
  Building2,
} from "lucide-react";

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

  // Initial data fetch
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
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
              <Users size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Instructors
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Manage university instructors and their information.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            disabled={saving || deleting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <UserPlus size={18} />
            Add Instructor
          </button>
        </div>

        {/* Notifications */}
        {successMessage && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 size={19} className="shrink-0" />
              <span>{successMessage}</span>
            </div>

            <button
              type="button"
              onClick={() => setSuccessMessage("")}
              aria-label="Close success message"
              className="rounded-lg p-1 transition hover:bg-green-100"
            >
              <X size={18} />
            </button>
          </div>
        )}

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
              onClick={() => setActionError("")}
              aria-label="Close error message"
              className="rounded-lg p-1 transition hover:bg-red-100"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* Summary and Search */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Users size={23} />
              </div>

              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total Instructors
                </p>
                <p className="mt-1 text-3xl font-bold text-slate-900">
                  {instructors.length}
                </p>
              </div>
            </div>

            <div className="w-full sm:max-w-md">
              <label
                htmlFor="instructor-search"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Search Instructors
              </label>

              <div className="relative">
                <Search
                  size={18}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="instructor-search"
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by name, email, qualification..."
                  className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-10 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              <p className="mt-2 text-xs text-slate-400">
                Showing {filteredInstructors.length} of {instructors.length}{" "}
                instructors
              </p>
            </div>
          </div>
        </div>

        {/* Instructors Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-5 sm:px-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Users size={21} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Instructor Records
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                View, update and delete instructor records.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 p-12 text-sm text-slate-500">
              <LoaderCircle size={28} className="animate-spin text-blue-600" />
              Loading instructors...
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center p-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <AlertCircle size={24} />
              </div>

              <p className="mt-3 text-sm text-red-600">{error}</p>

              <button
                type="button"
                onClick={() => {
                  void fetchInstructors();
                  void fetchDepartments();
                }}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <LoaderCircle size={16} />
                Try Again
              </button>
            </div>
          ) : filteredInstructors.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 p-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <Users size={28} />
              </div>

              <p className="mt-2 text-sm font-semibold text-slate-700">
                {search
                  ? "No instructors found matching your search."
                  : "No instructor records available."}
              </p>

              <p className="text-xs text-slate-400">
                {search
                  ? "Try changing your search."
                  : "Add an instructor to get started."}
              </p>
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
                      <td className="px-5 py-4 font-medium text-slate-500">
                        #{instructor.instructor_id}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                            <UserRound size={18} />
                          </div>

                          <span className="font-semibold text-slate-900">
                            {instructor.first_name} {instructor.last_name}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        <div className="flex items-center gap-2">
                          <Mail size={15} className="shrink-0 text-slate-400" />
                          {instructor.email}
                        </div>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {instructor.qualification}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        <div className="flex items-center gap-2">
                          <Building2
                            size={15}
                            className="shrink-0 text-slate-400"
                          />
                          {instructor.department_name}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        <div className="flex items-center gap-2">
                          <CalendarDays
                            size={15}
                            className="shrink-0 text-slate-400"
                          />
                          {formatDate(instructor.hire_date)}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        <div className="flex items-center gap-2">
                          <Wallet
                            size={15}
                            className="shrink-0 text-slate-400"
                          />
                          {formatSalary(instructor.salary)}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                            instructor.status?.toLowerCase() === "active"
                              ? "bg-green-100 text-green-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              instructor.status?.toLowerCase() === "active"
                                ? "bg-green-500"
                                : "bg-slate-400"
                            }`}
                          />
                          {instructor.status}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              openEditModal(instructor.instructor_id)
                            }
                            disabled={saving || deleting}
                            aria-label={`Edit ${instructor.first_name} ${instructor.last_name}`}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 disabled:opacity-50"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => openDeleteModal(instructor)}
                            disabled={saving || deleting}
                            aria-label={`Delete ${instructor.first_name} ${instructor.last_name}`}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Trash2 size={14} />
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
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-5 sm:px-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  {isEditing ? <Pencil size={21} /> : <UserPlus size={22} />}
                </div>

                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {isEditing ? "Edit Instructor" : "Add New Instructor"}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Enter the instructor details below.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close modal"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6">
                {/* First Name */}
                <div>
                  <label
                    htmlFor="first_name"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    First Name <span className="text-red-500">*</span>
                  </label>

                  <input
                    id="first_name"
                    type="text"
                    name="first_name"
                    value={form.first_name}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter first name"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Last Name */}
                <div>
                  <label
                    htmlFor="last_name"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Last Name <span className="text-red-500">*</span>
                  </label>

                  <input
                    id="last_name"
                    type="text"
                    name="last_name"
                    value={form.last_name}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter last name"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Email Address <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <Mail
                      size={17}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="email"
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleInputChange}
                      required
                      placeholder="instructor@example.com"
                      className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label
                    htmlFor="phone"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Phone Number
                  </label>

                  <div className="relative">
                    <Phone
                      size={17}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="phone"
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={handleInputChange}
                      placeholder="03001234567"
                      className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                {/* Qualification */}
                <div>
                  <label
                    htmlFor="qualification"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Qualification <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <GraduationCap
                      size={18}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="qualification"
                      type="text"
                      name="qualification"
                      value={form.qualification}
                      onChange={handleInputChange}
                      required
                      placeholder="e.g. MS Computer Science"
                      className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                {/* Hire Date */}
                <div>
                  <label
                    htmlFor="hire_date"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Hire Date <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <CalendarDays
                      size={17}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="hire_date"
                      type="date"
                      name="hire_date"
                      value={form.hire_date}
                      onChange={handleInputChange}
                      required
                      className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                {/* Salary */}
                <div>
                  <label
                    htmlFor="salary"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Salary
                  </label>

                  <div className="relative">
                    <Wallet
                      size={17}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="salary"
                      type="number"
                      name="salary"
                      value={form.salary}
                      onChange={handleInputChange}
                      min="0"
                      step="any"
                      placeholder="Enter salary"
                      className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                {/* Department */}
                <div>
                  <label
                    htmlFor="department_id"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Department <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <Building2
                      size={17}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <select
                      id="department_id"
                      name="department_id"
                      value={form.department_id}
                      onChange={handleInputChange}
                      required
                      className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
                </div>

                {/* Status */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="status"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Status
                  </label>

                  <select
                    id="status"
                    name="status"
                    value={form.status}
                    onChange={handleInputChange}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              {/* Form Error */}
              {formError && (
                <div
                  role="alert"
                  className="mx-5 mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:mx-6"
                >
                  <AlertCircle size={18} className="shrink-0" />
                  {formError}
                </div>
              )}

              {/* Modal Actions */}
              <div className="flex flex-col-reverse gap-3 border-t border-slate-200 px-5 py-5 sm:flex-row sm:justify-end sm:px-6">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={17} />
                      {isEditing ? "Update Instructor" : "Create Instructor"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {instructorToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600">
              <Trash2 size={27} />
            </div>

            <h2 className="mt-5 text-xl font-bold text-slate-900">
              Delete Instructor?
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-900">
                {instructorToDelete.first_name} {instructorToDelete.last_name}
              </span>
              ? This action cannot be undone.
            </p>

            <p className="mt-3 rounded-xl bg-amber-50 px-3 py-3 text-xs leading-5 text-amber-700">
              Instructors assigned to existing courses cannot be deleted.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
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
                onClick={handleDeleteInstructor}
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
