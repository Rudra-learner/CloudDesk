import api from './api';

export const userService = {
  async list(params = {}) {
    const { data } = await api.get('/users', { params });
    return data.data.users;
  },
};
