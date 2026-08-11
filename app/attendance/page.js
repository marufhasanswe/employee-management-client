"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { attendanceService } from "@/services/attendance";
import { employeeService } from "@/services/employees";
import Modal from "@/components/Modal";
import { useRouter } from "next/navigation";

export default function AttendancePage() {
  const { user, isAdmin, isAuthenticated, loading: authLoading } = useAuth();
  const router = useRouter();

  const [attendances, setAttendances] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAtt, setEditingAtt] = useState(null);
  const [formData, setFormData] = useState({
    employeeId: "",
    date: new Date().toISOString().split("T")[0],
    status: "PRESENT",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login");
      return;
    }
    if (isAuthenticated) {
      if (isAdmin) {
        fetchEmployees();
      }
      fetchAttendances();
    }
  }, [isAuthenticated, authLoading, router, statusFilter, dateFilter]);

  const fetchEmployees = async () => {
    try {
      const data = await employeeService.getAll();
      setEmployees(data || []);
      if (data && data.length > 0 && !formData.employeeId) {
        setFormData((prev) => ({ ...prev, employeeId: data[0].id }));
      }
    } catch (err) {
      console.error("Failed to fetch employees:", err);
    }
  };

  const fetchAttendances = async () => {
    try {
      setLoading(true);
      setError("");
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (dateFilter) params.date = dateFilter;

      const data = await attendanceService.getAll(params);
      setAttendances(data || []);
    } catch (err) {
      setError(err.message || "Failed to fetch attendance records");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setEditingAtt(null);
    setFormData({
      employeeId: employees[0]?.id || "",
      date: new Date().toISOString().split("T")[0],
      status: "PRESENT",
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (att) => {
    setEditingAtt(att);
    setFormData({
      employeeId: att.employeeId,
      date: new Date(att.date).toISOString().split("T")[0],
      status: att.status,
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingAtt(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      if (editingAtt) {
        await attendanceService.update(editingAtt.id, {
          status: formData.status,
          date: formData.date,
        });
        setSuccess("Attendance record updated successfully");
      } else {
        await attendanceService.create(formData);
        setSuccess("Attendance marked successfully");
      }

      handleCloseModal();
      await fetchAttendances();
    } catch (err) {
      setError(err.message || "Failed to submit attendance");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this attendance record?")) return;

    setError("");
    setSuccess("");
    try {
      await attendanceService.delete(id);
      setSuccess("Attendance record soft deleted successfully");
      await fetchAttendances();
    } catch (err) {
      setError(err.message || "Failed to delete attendance record");
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "PRESENT":
        return <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full font-medium text-xs">Present</span>;
      case "ABSENT":
        return <span className="px-2.5 py-1 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-full font-medium text-xs">Absent</span>;
      case "LATE":
        return <span className="px-2.5 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full font-medium text-xs">Late</span>;
      case "LEAVE":
        return <span className="px-2.5 py-1 bg-sky-500/10 text-sky-400 border border-sky-500/20 rounded-full font-medium text-xs">Leave</span>;
      default:
        return <span className="px-2.5 py-1 bg-slate-800 text-slate-400 rounded-full font-medium text-xs">{status}</span>;
    }
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Attendance Tracking</h1>
          <p className="text-sm text-slate-400 mt-1">
            Monitor and mark daily attendance records
          </p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl shadow-lg transition-all"
        >
          + Mark Attendance
        </button>
      </div>

      {/* Filters */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <label className="text-xs font-semibold uppercase text-slate-400">Date Filter:</label>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3.5 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500"
          />
          {dateFilter && (
            <button
              onClick={() => setDateFilter("")}
              className="text-xs text-indigo-400 hover:underline"
            >
              Clear Date
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <label className="text-xs font-semibold uppercase text-slate-400">Status Filter:</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500"
          >
            <option value="">All Statuses</option>
            <option value="PRESENT">PRESENT</option>
            <option value="ABSENT">ABSENT</option>
            <option value="LATE">LATE</option>
            <option value="LEAVE">LEAVE</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-sm">
          {success}
        </div>
      )}

      {/* Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading attendance...</div>
        ) : attendances.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            No attendance records found matching filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase text-xs tracking-wider border-b border-slate-800">
                <tr>
                  <th className="px-6 py-4 font-semibold">Date</th>
                  <th className="px-6 py-4 font-semibold">Employee</th>
                  <th className="px-6 py-4 font-semibold">Department</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  {isAdmin && <th className="px-6 py-4 font-semibold text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {attendances.map((att) => (
                  <tr key={att.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-white">
                      {new Date(att.date).toLocaleDateString(undefined, {
                        timeZone: "UTC",
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-white">
                        {att.employee?.name || "N/A"}
                      </div>
                      <div className="text-xs text-slate-400">
                        {att.employee?.email}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-lg text-xs font-medium">
                        {att.employee?.department?.name || "N/A"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(att.status)}
                    </td>
                    {isAdmin && (
                      <td className="px-6 py-4 text-right space-x-2">
                        <button
                          onClick={() => handleOpenEditModal(att)}
                          className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-indigo-400 rounded-lg text-xs font-medium transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(att.id)}
                          className="px-3 py-1 bg-slate-800 hover:bg-rose-600/20 text-rose-400 rounded-lg text-xs font-medium transition-colors"
                        >
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal for Mark / Edit Attendance */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingAtt ? "Edit Attendance Record" : "Mark Attendance"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {isAdmin && !editingAtt && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">
                Select Employee *
              </label>
              <select
                required
                value={formData.employeeId}
                onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white"
              >
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} ({emp.email})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              Date *
            </label>
            <input
              type="date"
              required
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              Attendance Status *
            </label>
            <select
              required
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white"
            >
              <option value="PRESENT">PRESENT</option>
              <option value="ABSENT">ABSENT</option>
              <option value="LATE">LATE</option>
              <option value="LEAVE">LEAVE</option>
            </select>
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={handleCloseModal}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-sm transition-all disabled:opacity-50"
            >
              {submitting ? "Submitting..." : editingAtt ? "Update Record" : "Mark Attendance"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
