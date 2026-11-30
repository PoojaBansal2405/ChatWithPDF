
import api from "./api";

const notebookService = {
  createNotebook: async (notebookData) => {
    const response = await api.post("/notebooks/", notebookData);
    return response.data;
  },

  getAllNotebooks: async () => {
    const response = await api.get("/notebooks/");
    return response.data;
  },

  getNotebook: async (notebookId) => {
    const response = await api.get(`/notebooks/${notebookId}`);
    return response.data;
  },

  deleteNotebook: async (notebookId) => {
    const response = await api.delete(`/notebooks/${notebookId}`);
    return response.data;
  },
};

export default notebookService;
