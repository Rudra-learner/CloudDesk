import api from './api';

export const ticketService = {
  async list(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
    );
    const { data } = await api.get('/tickets', { params: cleanParams });
    return {
      tickets: data.data.tickets,
      pagination: data.meta?.pagination,
    };
  },

  async getById(id) {
    const { data } = await api.get(`/tickets/${id}`);
    return data.data.ticket;
  },

  async create(payload) {
    const { data } = await api.post('/tickets', payload);
    return data.data.ticket;
  },

  async update(id, payload) {
    const { data } = await api.patch(`/tickets/${id}`, payload);
    return data.data.ticket;
  },

  async remove(id) {
    const { data } = await api.delete(`/tickets/${id}`);
    return data;
  },

  async addComment(id, body) {
    const { data } = await api.post(`/tickets/${id}/comments`, { body });
    return data.data.ticket;
  },

  async assign(id, assignedTo) {
    const { data } = await api.patch(`/tickets/${id}/assign`, {
      assignedTo: assignedTo || null,
    });
    return data.data.ticket;
  },

  async updateStatus(id, payload) {
    const { data } = await api.patch(`/tickets/${id}/status`, payload);
    return data.data.ticket;
  },
};
