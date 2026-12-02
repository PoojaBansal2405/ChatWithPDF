
import api from "./api";

const chatService = {
  sendMessage: async (notebookId, question) => {
    const response = await api.post(
      `/notebooks/${notebookId}/chat/`,
      { question }
    );

    return response.data;
  },

  getChatHistory: async (notebookId) => {
    const response = await api.get(
      `/notebooks/${notebookId}/chat/`
    );

    return response.data;
  },

  clearChatHistory: async (notebookId) => {
    const response = await api.delete(
      `/notebooks/${notebookId}/chat/`
    );

    return response.data;
  },
};

export default chatService;
