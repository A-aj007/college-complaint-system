import { create } from 'zustand';
import { complaintService } from '../services/complaintService';

export const useComplaintStore = create((set, get) => ({
  complaints: [],
  activeComplaint: null,
  history: [],
  feedback: null,
  total: 0,
  page: 1,
  totalPages: 1,
  isLoading: false,
  error: null,
  filters: {
    status: 'all',
    category: 'all',
    priority: 'all',
    department: 'all',
    search: '',
  },

  setFilters: (newFilters) => {
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
      page: 1,
    }));
    get().fetchComplaints();
  },

  resetFilters: () => {
    set({
      filters: {
        status: 'all',
        category: 'all',
        priority: 'all',
        department: 'all',
        search: '',
      },
      page: 1,
    });
    get().fetchComplaints();
  },

  setPage: (page) => {
    set({ page });
    get().fetchComplaints();
  },

  fetchComplaints: async () => {
    set({ isLoading: true, error: null });
    try {
      const { filters, page } = get();
      const params = {
        page,
        limit: 10,
        ...filters,
      };
      const data = await complaintService.getComplaints(params);
      set({
        complaints: data.complaints,
        total: data.total,
        totalPages: data.totalPages,
        isLoading: false,
      });
    } catch (err) {
      set({
        isLoading: false,
        error: err.response?.data?.message || 'Failed to fetch complaints',
      });
    }
  },

  fetchComplaintById: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const data = await complaintService.getComplaintById(id);
      set({
        activeComplaint: data.complaint,
        history: data.history,
        feedback: data.feedback,
        isLoading: false,
      });
      return { success: true, data };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch complaint details';
      set({ isLoading: false, error: message });
      return { success: false, message };
    }
  },

  createComplaint: async (formData) => {
    set({ isLoading: true, error: null });
    try {
      const data = await complaintService.createComplaint(formData);
      set((state) => ({
        complaints: [data.complaint, ...state.complaints],
        isLoading: false,
      }));
      return { success: true, complaint: data.complaint };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to create complaint';
      set({ isLoading: false, error: message });
      return { success: false, message };
    }
  },

  updateComplaint: async (id, formData) => {
    set({ isLoading: true, error: null });
    try {
      const data = await complaintService.updateComplaint(id, formData);
      set({ activeComplaint: data.complaint, isLoading: false });
      return { success: true, complaint: data.complaint };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to update complaint';
      set({ isLoading: false, error: message });
      return { success: false, message };
    }
  },

  deleteComplaint: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await complaintService.deleteComplaint(id);
      set((state) => ({
        complaints: state.complaints.filter((c) => c._id !== id && c.complaintId !== id),
        isLoading: false,
      }));
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to delete complaint';
      set({ isLoading: false, error: message });
      return { success: false, message };
    }
  },

  updateStatus: async (id, statusData) => {
    try {
      const data = await complaintService.updateStatus(id, statusData);
      set((state) => ({
        activeComplaint: state.activeComplaint
          ? { ...state.activeComplaint, status: data.complaint.status }
          : null,
      }));
      get().fetchComplaintById(id);
      return { success: true };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Failed to update status' };
    }
  },

  assignComplaint: async (id, assignData) => {
    try {
      const data = await complaintService.assignComplaint(id, assignData);
      get().fetchComplaintById(id);
      return { success: true, complaint: data.complaint };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Failed to assign complaint' };
    }
  },

  addComment: async (id, commentData) => {
    try {
      const data = await complaintService.addComment(id, commentData);
      get().fetchComplaintById(id);
      return { success: true, comments: data.comments };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Failed to add comment' };
    }
  },

  resolveComplaint: async (id, formData) => {
    try {
      const data = await complaintService.resolveComplaint(id, formData);
      get().fetchComplaintById(id);
      return { success: true, complaint: data.complaint };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Failed to resolve complaint' };
    }
  },

  closeComplaint: async (id, closeData) => {
    try {
      const data = await complaintService.closeComplaint(id, closeData);
      get().fetchComplaintById(id);
      return { success: true, complaint: data.complaint };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Failed to close complaint' };
    }
  },

  submitFeedback: async (id, feedbackData) => {
    try {
      const data = await complaintService.submitFeedback(id, feedbackData);
      get().fetchComplaintById(id);
      return { success: true, feedback: data.feedback };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Failed to submit feedback' };
    }
  },
}));
