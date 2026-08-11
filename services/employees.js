import { apiFetch } from "./api";

export const employeeService = {
  async getAll(params = {}) {
    const query = new URLSearchParams();
    if (params.departmentId) query.append("departmentId", params.departmentId);
    if (params.search) query.append("search", params.search);

    const queryString = query.toString() ? `?${query.toString()}` : "";
    const res = await apiFetch(`/employees${queryString}`, { method: "GET" });
    return res.data;
  },

  async getById(id) {
    const res = await apiFetch(`/employees/${id}`, { method: "GET" });
    return res.data;
  },

  async getMyProfile() {
    const res = await apiFetch("/employees/me", { method: "GET" });
    return res.data;
  },

  async create(data) {
    const res = await apiFetch("/employees", {
      method: "POST",
      body: JSON.stringify(data),
    });
    return res.data;
  },

  async update(id, data) {
    const res = await apiFetch(`/employees/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
    return res.data;
  },

  async delete(id) {
    const res = await apiFetch(`/employees/${id}`, { method: "DELETE" });
    return res;
  },
};
