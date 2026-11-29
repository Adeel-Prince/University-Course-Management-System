"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent, ChangeEvent } from "react";

type Department = {
  department_id: number;
  department_name: string;
  building: string | null;
  budget: number | string | null;
};

type DepartmentForm = {
  department_name: string;
  building: string;
  budget: string;
};

const initialForm: DepartmentForm = {
  department_name: "",
  building: "",
  budget: "",
};

export default function DepartmentsPage() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const [departments, setDepartments] = useState<Department[]>([]);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingDepartmentId, setEditingDepartmentId] = useState<number | null>(
    null,
  );

  const [form, setForm] = useState<DepartmentForm>(initialForm);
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

  const [departmentToDelete, setDepartmentToDelete] =
    useState<Department | null>(null);
  const [deleting, setDeleting] = useState(false);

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
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [apiUrl]);

  // Initial data fetch
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchDepartments();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [fetchDepartments]);

  // Handle Form Input Changes
  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Open Add Department Modal
  const openAddModal = () => {
    setIsEditing(false);
    setEditingDepartmentId(null);
    setForm(initialForm);
    setFormError("");
    setActionError("");
    setIsModalOpen(true);
  };

  // Open Edit Department Modal
  const openEditModal = async (departmentId: number) => {
    try {
      setFormError("");
      setActionError("");

      if (!apiUrl) {
        throw new Error("API URL is not configured.");
      }

      const response = await fetch(`${apiUrl}/departments/${departmentId}`);

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to retrieve department.");
      }

      const department: Department = data.department;

      setForm({
        department_name: department.department_name || "",
        building: department.building || "",
        budget:
          department.budget !== null && department.budget !== undefined
            ? String(department.budget)
            : "",
      });

      setIsEditing(true);
      setEditingDepartmentId(departmentId);
      setIsModalOpen(true);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    }
  };

  // Add / Update Department
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setSaving(true);
      setFormError("");
      setSuccessMessage("");

      if (!apiUrl) {
        throw new Error("API URL is not configured.");
      }

      const url = isEditing
        ? `${apiUrl}/departments/${editingDepartmentId}`
        : `${apiUrl}/departments`;

      const method = isEditing ? "PUT" : "POST";

      const payload = {
        department_name: form.department_name.trim(),
        building: form.building.trim() || null,
        budget: form.budget.trim() ? Number(form.budget) : null,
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
            `Failed to ${isEditing ? "update" : "create"} department.`,
        );
      }

      await fetchDepartments();

      setIsModalOpen(false);
      setForm(initialForm);
      setEditingDepartmentId(null);

      setSuccessMessage(
        isEditing
          ? "Department updated successfully!"
          : "Department created successfully!",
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
  const openDeleteModal = (department: Department) => {
    setActionError("");
    setSuccessMessage("");
    setDepartmentToDelete(department);
  };

  // Close Delete Confirmation Modal
  const closeDeleteModal = () => {
    if (!deleting) {
      setDepartmentToDelete(null);
    }
  };

  // Delete Department
  const handleDeleteDepartment = async () => {
    if (!departmentToDelete) return;

    try {
      setDeleting(true);
      setActionError("");
      setSuccessMessage("");

      if (!apiUrl) {
        throw new Error("API URL is not configured.");
      }

      const response = await fetch(
        `${apiUrl}/departments/${departmentToDelete.department_id}`,
        {
          method: "DELETE",
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to delete department.");
      }

      const deletedName = departmentToDelete.department_name;

      setDepartmentToDelete(null);
      setSuccessMessage(`${deletedName} deleted successfully!`);

      await fetchDepartments();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setDeleting(false);
    }
  };

  // Filter Departments
  const filteredDepartments = departments.filter((department) => {
    const searchValue = search.toLowerCase();

    return (
      department.department_name.toLowerCase().includes(searchValue) ||
      (department.building || "").toLowerCase().includes(searchValue)
    );
  });

  // Format Budget
  const formatBudget = (budget: number | string | null) => {
    if (budget === null || budget === undefined || budget === "") {
      return "Not specified";
    }

    const numericBudget = Number(budget);

    if (!Number.isFinite(numericBudget)) {
      return String(budget);
    }

    return new Intl.NumberFormat("en-US", {
      maximumFractionDigits: 2,
    }).format(numericBudget);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Departments
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage university departments and their information.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            disabled={saving || deleting}
            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50"
          >
            + Add Department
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

        {/* Summary and Search */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Departments
              </p>

              <p className="mt-2 text-3xl font-bold text-slate-900">
                {departments.length}
              </p>
            </div>

            <div className="w-full sm:max-w-md">
              <label
                htmlFor="department-search"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Search Departments
              </label>

              <input
                id="department-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by department or building..."
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>
        </div>

        {/* Departments Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-5">
            <h2 className="text-lg font-semibold text-slate-900">
              All Departments
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              View, update and delete department records.
            </p>
          </div>

          {error ? (
            <div className="p-6 text-sm text-red-600">{error}</div>
          ) : loading ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Loading departments...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-212.5 text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">ID</th>
                    <th className="px-6 py-4 font-semibold">Department Name</th>
                    <th className="px-6 py-4 font-semibold">Building</th>
                    <th className="px-6 py-4 font-semibold">Budget</th>
                    <th className="px-6 py-4 font-semibold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredDepartments.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-6 py-12 text-center text-sm text-slate-500"
                      >
                        No departments found.
                      </td>
                    </tr>
                  ) : (
                    filteredDepartments.map((department) => (
                      <tr
                        key={department.department_id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-6 py-4 text-sm font-medium text-slate-600">
                          #{department.department_id}
                        </td>

                        <td className="px-6 py-4 text-sm font-semibold text-slate-900">
                          {department.department_name}
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          {department.building || "Not specified"}
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          {formatBudget(department.budget)}
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                openEditModal(department.department_id)
                              }
                              disabled={saving || deleting}
                              className="rounded-lg bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 disabled:opacity-50"
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => openDeleteModal(department)}
                              disabled={saving || deleting}
                              className="rounded-lg bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                            >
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

      {/* Add / Edit Department Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {isEditing ? "Edit Department" : "Add New Department"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {isEditing
                    ? "Update department information."
                    : "Enter the details to create a department."}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                disabled={saving}
                className="rounded-lg px-3 py-2 text-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {formError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {formError}
                </div>
              )}

              {/* Department Name */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Department Name *
                </label>

                <input
                  type="text"
                  name="department_name"
                  value={form.department_name}
                  onChange={handleInputChange}
                  placeholder="e.g. Software Engineering"
                  required
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Building */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Building
                </label>

                <input
                  type="text"
                  name="building"
                  value={form.building}
                  onChange={handleInputChange}
                  placeholder="e.g. Block A"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Budget */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Budget
                </label>

                <input
                  type="number"
                  name="budget"
                  value={form.budget}
                  onChange={handleInputChange}
                  placeholder="Enter department budget"
                  min="0"
                  step="any"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <p className="mt-1 text-xs text-slate-400">
                  Budget must be a non-negative number.
                </p>
              </div>

              {/* Form Buttons */}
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
                  className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : isEditing
                      ? "Update Department"
                      : "Create Department"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Delete Confirmation Modal */}
      {departmentToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-red-600"
              >
                <path d="M3 6h18" />
                <path d="M8 6V4h8v2" />
                <path d="m19 6-1 14H6L5 6" />
                <path d="M10 11v5" />
                <path d="M14 11v5" />
              </svg>
            </div>

            <h2 className="mt-5 text-xl font-bold text-slate-900">
              Delete Department?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-900">
                {departmentToDelete.department_name}
              </span>
              ? This action cannot be undone.
            </p>

            <p className="mt-2 text-xs leading-5 text-slate-500">
              Departments linked to existing records cannot be deleted.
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
                onClick={handleDeleteDepartment}
                disabled={deleting}
                className="rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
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
