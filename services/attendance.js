import { apiFetch } from "./api";

export const attendanceService = {
  async getDashboardSummary() {
    const res = await apiFetch("/attendances/dashboard/summary", { method: "GET" });
    return res.data;
  },

  async getAll(params = {}) {
    const query = new URLSearchParams();
    if (params.employeeId) query.append("employeeId", params.employeeId);
    if (params.date) query.append("date", params.date);
    if (params.status) query.append("status", params.status);

    const queryString = query.toString() ? `?${query.toString()}` : "";
    const res = await apiFetch(`/attendances${queryString}`, { method: "GET" });
    return res.data;
  },

  async getById(id) {
    const res = await apiFetch(`/attendances/${id}`, { method: "GET" });
    return res.data;
  },

  async create(data) {
    const res = await apiFetch("/attendances", {
      method: "POST",
      body: JSON.stringify(data),
    });
    return res.data;
  },

  async update(id, data) {
    const res = await apiFetch(`/attendances/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
    return res.data;
  },

  async delete(id) {
    const res = await apiFetch(`/attendances/${id}`, { method: "DELETE" });
    return res;
  },
};
