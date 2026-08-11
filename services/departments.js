import { apiFetch } from "./api";

export const departmentService = {
  async getAll() {
    const res = await apiFetch("/departments", { method: "GET" });
    return res.data;
  },

  async getById(id) {
    const res = await apiFetch(`/departments/${id}`, { method: "GET" });
    return res.data;
  },

  async create(data) {
    const res = await apiFetch("/departments", {
      method: "POST",
      body: JSON.stringify(data),
    });
    return res.data;
  },

  async update(id, data) {
    const res = await apiFetch(`/departments/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
    return res.data;
  },

  async delete(id) {
    const res = await apiFetch(`/departments/${id}`, { method: "DELETE" });
    return res;
  },
};
