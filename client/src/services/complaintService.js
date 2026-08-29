import api from './api';

export const complaintService = {
  getComplaints: async (params = {}) => {
    const response = await api.get('/complaints', { params });
    return response.data;
  },

  getComplaintById: async (id) => {
    const response = await api.get(`/complaints/${id}`);
    return response.data;
  },

  createComplaint: async (formData) => {
    const response = await api.post('/complaints', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  updateComplaint: async (id, formData) => {
    const response = await api.put(`/complaints/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  deleteComplaint: async (id) => {
    const response = await api.delete(`/complaints/${id}`);
    return response.data;
  },

  assignComplaint: async (id, assignData) => {
    const response = await api.put(`/complaints/${id}/assign`, assignData);
    return response.data;
  },

  updateStatus: async (id, statusData) => {
    const response = await api.put(`/complaints/${id}/status`, statusData);
    return response.data;
  },

  updatePriority: async (id, priorityData) => {
    const response = await api.put(`/complaints/${id}/priority`, priorityData);
    return response.data;
  },

  addComment: async (id, commentData) => {
    const response = await api.post(`/complaints/${id}/comments`, commentData);
    return response.data;
  },

  resolveComplaint: async (id, formData) => {
    const response = await api.put(`/complaints/${id}/resolve`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  closeComplaint: async (id, closeData) => {
    const response = await api.put(`/complaints/${id}/close`, closeData);
    return response.data;
  },

  submitFeedback: async (id, feedbackData) => {
    const response = await api.post(`/complaints/${id}/feedback`, feedbackData);
    return response.data;
  },
};
