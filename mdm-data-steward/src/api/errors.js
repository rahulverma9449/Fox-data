import api from "./apiClient";

const BASE_URL = "/api";

 
export async function fetchErrors(datasetId, params = {}) {
  try {
    const res = await api.get(`${BASE_URL}/datasets/${datasetId}/errors`, {
      params,
    });
    return res.data; // { rows, total }
  } catch (err) {
    throw new Error(err.response?.data?.detail || "Failed to fetch errors");
  }
}

export async function bulkUpdateErrors(datasetId, payload) {
  try {
    const res = await api.post(
      `${BASE_URL}/datasets/${datasetId}/errors/bulk-update`,
      payload
    );
    return res.data;
  } catch (err) {
    throw new Error(err.response?.data?.detail || "Bulk update failed");
  }
}

export async function patchErrorRow(rowId, payload) {
  try {
    const res = await api.patch(`${BASE_URL}/errors/${rowId}`, payload);
    return res.data;
  } catch (err) {
    throw new Error(err.response?.data?.detail || "Update failed");
  }
}
export async function fetchErrorCounts(datasetId){
  const res = await fetch(`/api/error-records/counts/${datasetId}`);
  if (!res.ok) throw new Error("Failed to fetch error Counts");
  return res.json();
}