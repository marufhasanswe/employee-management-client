"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuth();

  if (!isAuthenticated) return null;

  const navLinks = [
    { name: "Dashboard", href: "/dashboard" },
    { name: "Departments", href: "/departments" },
    { name: "Employees", href: "/employees" },
    { name: "Attendance", href: "/attendance" },
  ];

  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link href="/dashboard" className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-lg text-white shadow-md">
                EM
              </div>
              <span className="font-bold text-xl tracking-tight text-white">
                EmpManager
              </span>
            </Link>
            <nav className="hidden md:flex space-x-2">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-indigo-600 text-white"
                        : "text-slate-300 hover:bg-slate-800 hover:text-white"
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-semibold text-white">
                {user?.employee?.name || user?.email}
              </div>
              <div className="text-xs text-indigo-400 font-medium">
                {user?.role} {user?.employee?.department?.name ? `• ${user.employee.department.name}` : ""}
              </div>
            </div>
            <button
              onClick={logout}
              className="bg-slate-800 hover:bg-rose-600 text-slate-200 hover:text-white px-3 py-1.5 rounded-md text-sm font-medium transition-colors border border-slate-700"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
