import { Suspense } from "react";
type Student = {
  student_id: number;
  first_name: string;
  last_name: string;
  department_name: string | null;
};

type Instructor = {
  instructor_id: number;
};

type Course = {
  course_id: number;
};

type Department = {
  department_id: number;
  department_name: string;
};

type Enrollment = {
  enrollment_id: number;
  student_name: string;
  course_name: string;
  course_code: string;
  semester: string;
  status: string;
};

async function fetchData<T>(
  endpoint: string,
  key: string,
): Promise<{ total: number; records: T[] }> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!baseUrl) {
    throw new Error("API URL is not configured.");
  }

  const response = await fetch(`${baseUrl}/${endpoint}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ${endpoint}`);
  }

  const data = await response.json();

  if (
    !data.success ||
    !Array.isArray(data[key]) ||
    typeof data.total !== "number"
  ) {
    throw new Error(`Invalid response from ${endpoint}`);
  }

  return {
    total: data.total,
    records: data[key],
  };
}

async function DashboardContent() {
  let students: Student[] = [];
  let departments: Department[] = [];
  let enrollments: Enrollment[] = [];

  let studentTotal = 0;
  let instructorTotal = 0;
  let courseTotal = 0;
  let departmentTotal = 0;

  let error = "";

  try {
    const [
      studentsData,
      instructorsData,
      coursesData,
      departmentsData,
      enrollmentsData,
    ] = await Promise.all([
      fetchData<Student>("students", "students"),
      fetchData<Instructor>("instructors", "instructors"),
      fetchData<Course>("courses", "courses"),
      fetchData<Department>("departments", "departments"),
      fetchData<Enrollment>("enrollments", "enrollments"),
    ]);

    students = studentsData.records;
    departments = departmentsData.records;
    enrollments = enrollmentsData.records;

    studentTotal = studentsData.total;
    instructorTotal = instructorsData.total;
    courseTotal = coursesData.total;
    departmentTotal = departmentsData.total;
  } catch (err) {
    error =
      err instanceof Error ? err.message : "Unable to load dashboard data.";
  }

  const stats = [
    {
      title: "Total Students",
      value: studentTotal,
      subtitle: "Registered students",
      icon: "🎓",
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Total Instructors",
      value: instructorTotal,
      subtitle: "University faculty",
      icon: "👨‍🏫",
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Total Courses",
      value: courseTotal,
      subtitle: "Available courses",
      icon: "📚",
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Departments",
      value: departmentTotal,
      subtitle: "Academic departments",
      icon: "🏛️",
      color: "bg-orange-50 text-orange-600",
    },
  ];

  const recentEnrollments = [...enrollments]
    .sort((a, b) => b.enrollment_id - a.enrollment_id)
    .slice(0, 5);

  const departmentStats = departments.map((department) => {
    const count = students.filter(
      (student) => student.department_name === department.department_name,
    ).length;

    return {
      name: department.department_name,
      students: count,
      percentage: students.length > 0 ? (count / students.length) * 100 : 0,
    };
  });

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <section>
        <h1 className="text-2xl font-bold text-slate-900">
          Welcome Back, Admin!
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Here is what is happening at your university today.
        </p>
      </section>

      {/* Error Message */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Unable to load dashboard data: {error}
        </div>
      )}

      {/* Statistics Cards */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">{stat.title}</p>

              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${stat.color}`}
              >
                {stat.icon}
              </div>
            </div>

            <h2 className="mt-5 text-3xl font-bold text-slate-900">
              {stat.value}
            </h2>

            <p className="mt-2 text-xs text-slate-500">{stat.subtitle}</p>
          </div>
        ))}
      </section>

      {/* Recent Enrollments */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
          <div>
            <h2 className="font-bold text-slate-900">Recent Enrollments</h2>
            <p className="mt-1 text-xs text-slate-500">
              Latest student course registrations
            </p>
          </div>

          <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
            Latest 5 Records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-162.5 text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Enrollment ID</th>
                <th className="px-5 py-4 font-semibold">Student</th>
                <th className="px-5 py-4 font-semibold">Course</th>
                <th className="px-5 py-4 font-semibold">Semester</th>
                <th className="px-5 py-4 font-semibold">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {recentEnrollments.map((item) => (
                <tr
                  key={item.enrollment_id}
                  className="transition hover:bg-slate-50"
                >
                  <td className="px-5 py-4 font-medium text-blue-700">
                    #{item.enrollment_id}
                  </td>

                  <td className="px-5 py-4 font-medium text-slate-800">
                    {item.student_name}
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    <span className="font-medium">{item.course_code}</span>
                    <span className="block text-xs text-slate-500">
                      {item.course_name}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-slate-600">{item.semester}</td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        item.status === "Enrolled"
                          ? "bg-emerald-50 text-emerald-700"
                          : item.status === "Completed"
                            ? "bg-blue-50 text-blue-700"
                            : "bg-orange-50 text-orange-700"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}

              {recentEnrollments.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-slate-500"
                  >
                    No enrollment records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Department Overview */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-6">
          <h2 className="font-bold text-slate-900">Department Overview</h2>
          <p className="mt-1 text-xs text-slate-500">
            Student distribution across departments
          </p>
        </div>

        <div className="space-y-6">
          {departmentStats.map((department) => (
            <div key={department.name}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-slate-700">
                  {department.name}
                </p>

                <p className="text-sm font-semibold text-slate-900">
                  {department.students} Students
                </p>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-500"
                  style={{
                    width: `${department.percentage}%`,
                  }}
                />
              </div>
            </div>
          ))}

          {departmentStats.length === 0 && (
            <p className="py-5 text-center text-sm text-slate-500">
              No department records found.
            </p>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-5 text-center text-xs text-slate-500">
        © 2026 University Course Management System. All rights reserved.
      </footer>
    </div>
  );
}
export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-100 items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />

            <p className="mt-4 text-sm font-medium text-slate-600">
              Loading dashboard data...
            </p>
          </div>
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
