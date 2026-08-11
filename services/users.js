import { apiFetch } from "./api";

export const userService = {
  async getAll() {
    const res = await apiFetch("/users", { method: "GET" });
    return res.data;
  },

  async getById(id) {
    const res = await apiFetch(`/users/${id}`, { method: "GET" });
    return res.data;
  },

  async update(id, data) {
    const res = await apiFetch(`/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
    return res.data;
  },

  async delete(id) {
    const res = await apiFetch(`/users/${id}`, { method: "DELETE" });
    return res;
  },
};
