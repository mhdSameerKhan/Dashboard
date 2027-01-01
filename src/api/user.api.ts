import axiosInstance from './axios';
import type { User } from '@/types/auth.types';

export interface GetUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  isActive?: string;
}

export interface PaginatedUsers {
  data: User[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const userApi = {
  getUsers: async (params?: GetUsersParams): Promise<PaginatedUsers> => {
    const response = await axiosInstance.get('/users', { params });
    return response.data.data;
  },

  getUser: async (id: string): Promise<User> => {
    const response = await axiosInstance.get(`/users/${id}`);
    return response.data.data.user;
  },

  createUser: async (data: Partial<User> & { password?: string }): Promise<User> => {
    const response = await axiosInstance.post('/users', data);
    return response.data.data.user;
  },

  updateUser: async (id: string, data: Partial<User>): Promise<User> => {
    const response = await axiosInstance.patch(`/users/${id}`, data);
    return response.data.data.user;
  },

  deleteUser: async (id: string): Promise<void> => {
    await axiosInstance.delete(`/users/${id}`);
  },

  resetPassword: async (id: string, newPassword: string): Promise<void> => {
    await axiosInstance.post(`/users/${id}/reset-password`, { password: newPassword });
  },
};
