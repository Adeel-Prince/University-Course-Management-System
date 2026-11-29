"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  GraduationCap,
  Building2,
  Users,
  BookOpen,
  ClipboardList,
  ChartNoAxesColumnIncreasing,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Students", href: "/students", icon: GraduationCap },
  { name: "Departments", href: "/departments", icon: Building2 },
  { name: "Instructors", href: "/instructors", icon: Users },
  { name: "Courses", href: "/courses", icon: BookOpen },
  { name: "Enrollments", href: "/enrollments", icon: ClipboardList },
  {
    name: "Grades",
    href: "/grades",
    icon: ChartNoAxesColumnIncreasing,
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-slate-900 text-white lg:flex">
        {/* Logo */}
        <div className="flex h-20 items-center gap-3 border-b border-slate-700 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-600/20">
            <GraduationCap size={25} strokeWidth={2.2} />
          </div>

          <div>
            <h1 className="text-lg font-bold tracking-wide">UCMS</h1>
            <p className="text-xs text-slate-400">Admin Panel</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2 px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Main Menu
          </p>

          {navigation.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`group flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200 ${
                  active
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon
                  size={19}
                  strokeWidth={2}
                  className={`shrink-0 transition-transform duration-200 ${
                    active ? "" : "group-hover:scale-110"
                  }`}
                />

                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-slate-700 p-5">
          <p className="text-xs text-slate-400">
            University Course Management System
          </p>
          <p className="mt-1 text-xs text-slate-500">Version 1.0.0</p>
        </div>
      </aside>

      {/* Mobile Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="flex gap-2 overflow-x-auto bg-slate-900 px-4 py-3 lg:hidden"
      >
        {navigation.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${
                active
                  ? "bg-blue-600 text-white shadow-md"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Icon size={17} strokeWidth={2} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
