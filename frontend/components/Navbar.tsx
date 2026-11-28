"use client";

import { usePathname } from "next/navigation";

const pageTitles: Record<string, string> = {
  "/": "Dashboard",
  "/students": "Students Management",
  "/departments": "Departments Management",
  "/instructors": "Instructors Management",
  "/courses": "Courses Management",
  "/enrollments": "Enrollments Management",
  "/grades": "Grades Management",
};

export default function Navbar() {
  const pathname = usePathname();
  const title = pageTitles[pathname] || "UCMS";

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
      <div>
        <h2 className="text-lg font-bold text-slate-800 sm:text-xl">{title}</h2>
        <p className="hidden text-sm text-slate-500 sm:block">
          University Course Management System
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold text-slate-800">Administrator</p>
          <p className="text-xs text-slate-500">UCMS Admin</p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
          A
        </div>
      </div>
    </header>
  );
}
