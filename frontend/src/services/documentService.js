
import api from "./api";

const documentService = {
  uploadDocument: async (notebookId, file) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post(
      `/notebooks/${notebookId}/documents/upload`,
      formData
    );

    return response.data;
  },

  getAllDocuments: async (notebookId) => {
    const response = await api.get(
      `/notebooks/${notebookId}/documents/`
    );

    return response.data;
  },

  deleteDocument: async (notebookId, documentId) => {
    const response = await api.delete(
      `/notebooks/${notebookId}/documents/${documentId}`
    );

    return response.data;
  },

  getDocumentFile: async (notebookId, documentId) => {
    const response = await api.get(
      `/notebooks/${notebookId}/documents/${documentId}/file`,
      { responseType: "blob"}
    );

    return response.data
  }
};

export default documentService;

