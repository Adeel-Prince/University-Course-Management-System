"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  { name: "Dashboard", href: "/", icon: "⌂" },
  { name: "Students", href: "/students", icon: "♙" },
  { name: "Departments", href: "/departments", icon: "▦" },
  { name: "Instructors", href: "/instructors", icon: "♧" },
  { name: "Courses", href: "/courses", icon: "▤" },
  { name: "Enrollments", href: "/enrollments", icon: "☷" },
  { name: "Grades", href: "/grades", icon: "▣" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <>
      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-40 w-64 flex-col bg-slate-900 text-white">
        <div className="flex h-20 items-center gap-3 border-b border-slate-700 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold">
            U
          </div>
          <div>
            <h1 className="text-lg font-bold">UCMS</h1>
            <p className="text-xs text-slate-400">Admin Panel</p>
          </div>
        </div>

        <nav className="flex-1 space-y-2 px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Main Menu
          </p>

          {navigation.map((item) => {
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                  active
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <span className="w-5 text-center text-lg">{item.icon}</span>
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-700 p-5">
          <p className="text-xs text-slate-400">
            University Course Management System
          </p>
          <p className="mt-1 text-xs text-slate-500">Version 1.0.0</p>
        </div>
      </aside>

      <nav className="flex gap-2 overflow-x-auto bg-slate-900 px-4 py-3 lg:hidden">
        {navigation.map((item) => {
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`shrink-0 rounded-lg px-3 py-2 text-sm ${
                active
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              {item.name}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
