import api from "./apiClient";

export const datasetsApi = {
  async list() {
    const res = await api.get("/datasets");
    return res.data;
  }
};
