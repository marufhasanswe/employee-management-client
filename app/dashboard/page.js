"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { attendanceService } from "@/services/attendance";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const router = useRouter();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login");
      return;
    }

    async function loadSummary() {
      try {
        const data = await attendanceService.getDashboardSummary();
        setSummary(data);
      } catch (error) {
        console.error("Failed to load dashboard summary:", error);
      } finally {
        setLoading(false);
      }
    }

    if (isAuthenticated) {
      loadSummary();
    }
  }, [isAuthenticated, authLoading, router]);

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Employees",
      value: summary?.totalEmployees ?? 0,
      icon: "👥",
      color: "from-blue-600 to-indigo-600",
      href: "/employees",
    },
    {
      title: "Total Departments",
      value: summary?.totalDepartments ?? 0,
      icon: "🏢",
      color: "from-purple-600 to-indigo-600",
      href: "/departments",
    },
    {
      title: "Present Today",
      value: summary?.presentToday ?? 0,
      icon: "✅",
      color: "from-emerald-600 to-teal-600",
      href: "/attendance",
    },
    {
      title: "Absent Today",
      value: summary?.absentToday ?? 0,
      icon: "❌",
      color: "from-rose-600 to-pink-600",
      href: "/attendance",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Hello, {user?.employee?.name || user?.email || "User"}! 👋
            </h1>
            <p className="text-slate-400 mt-1">
              Welcome to your Employee Management dashboard. Here is today&apos;s summary.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/attendance"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl transition-all shadow-md"
            >
              Mark Attendance
            </Link>
          </div>
        </div>
      </div>

      {/* Metric Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card) => (
          <Link
            key={card.title}
            href={card.href}
            className="group relative bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-2xl p-6 shadow-xl transition-all duration-200 hover:-translate-y-1"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {card.title}
                </p>
                <h3 className="text-3xl font-bold text-white mt-2">
                  {card.value}
                </h3>
              </div>
              <div className="text-3xl p-3 bg-slate-800 rounded-xl group-hover:scale-110 transition-transform">
                {card.icon}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <div className="text-xl mb-2">🏬</div>
          <h3 className="text-lg font-bold text-white">Department Management</h3>
          <p className="text-sm text-slate-400 mt-1 mb-4">
            View, create, edit, and organize organizational departments.
          </p>
          <Link
            href="/departments"
            className="inline-flex items-center text-sm font-semibold text-indigo-400 hover:text-indigo-300"
          >
            Manage Departments &rarr;
          </Link>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <div className="text-xl mb-2">👨‍💼</div>
          <h3 className="text-lg font-bold text-white">Employee Directory</h3>
          <p className="text-sm text-slate-400 mt-1 mb-4">
            Manage employee profiles, designations, positions, and accounts.
          </p>
          <Link
            href="/employees"
            className="inline-flex items-center text-sm font-semibold text-indigo-400 hover:text-indigo-300"
          >
            Manage Employees &rarr;
          </Link>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <div className="text-xl mb-2">📅</div>
          <h3 className="text-lg font-bold text-white">Attendance Log</h3>
          <p className="text-sm text-slate-400 mt-1 mb-4">
            Track daily attendance records (Present, Absent, Late, Leave).
          </p>
          <Link
            href="/attendance"
            className="inline-flex items-center text-sm font-semibold text-indigo-400 hover:text-indigo-300"
          >
            Manage Attendance &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
