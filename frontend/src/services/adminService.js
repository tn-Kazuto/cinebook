import api from './api';

const adminService = {
    // Generic CRUD
    getList: (resource, params) => api.get(`/admin/${resource}`, { params }),
    getResources: (resource, params) => api.get(`/admin/${resource}`, { params }), // Alias
    getResource: (resource, id) => api.get(`/admin/${resource}/${id}`),
    createResource: (resource, data) => api.post(`/admin/${resource}`, data),
    updateResource: (resource, id, data) => api.put(`/admin/${resource}/${id}`, data),
    deleteResource: (resource, id) => api.delete(`/admin/${resource}/${id}`),

    // Dashboard
    getDashboardStats: () => api.get('/admin/dashboard/stats'),
    getRecentBookings: () => api.get('/admin/dashboard/recent-bookings'),
    exportDashboardStats: () => api.get('/admin/dashboard/export', { responseType: 'blob' }),

    // Reviews
    approveReview: (id) => api.put(`/admin/reviews/${id}/approve`),
    rejectReview: (id) => api.put(`/admin/reviews/${id}/reject`),

    // Metadata
    getMetadata: () => api.get('/admin/metadata')
};

export default adminService;
