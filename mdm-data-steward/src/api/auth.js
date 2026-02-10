import api from "./apiClient";

export const authApi = {
  async status() {
    const { data } = await api.get("/auth/status");
    return data;
  },
};
