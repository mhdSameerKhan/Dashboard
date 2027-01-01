import { User } from '../models/User.model.js';
import { ApiError } from '../utils/ApiError.js';
import type { IUser } from '../types/index.js';
import { FilterQuery } from 'mongoose';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface GetUsersQuery {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  isActive?: boolean | string;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ─── Get Users (with pagination, search, filters) ─────────────────────────────

export async function getUsers(query: GetUsersQuery): Promise<PaginatedResult<IUser>> {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.max(1, Math.min(100, Number(query.limit) || 10));
  const skip = (page - 1) * limit;

  const filter: FilterQuery<IUser> = {};

  // Search filter
  if (query.search) {
    const searchRegex = new RegExp(query.search, 'i');
    filter.$or = [
      { firstName: searchRegex },
      { lastName: searchRegex },
      { email: searchRegex },
    ];
  }

  // Role filter
  if (query.role && query.role !== 'all') {
    filter.role = query.role;
  }

  // Status filter
  if (query.isActive !== undefined && query.isActive !== 'all') {
    filter.isActive = query.isActive === 'true' || query.isActive === true;
  }

  const [data, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-password -refreshTokens'),
    User.countDocuments(filter),
  ]);

  return {
    data,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

// ─── Get User By ID ───────────────────────────────────────────────────────────

export async function getUserById(id: string): Promise<IUser> {
  const user = await User.findById(id).select('-password -refreshTokens');
  
  if (!user) {
    throw ApiError.notFound('User not found');
  }

  return user;
}

// ─── Create User ──────────────────────────────────────────────────────────────

export async function createUser(data: Partial<IUser>): Promise<IUser> {
  // Check if email already exists
  const existingUser = await User.findOne({ email: data.email?.toLowerCase() });
  if (existingUser) {
    throw ApiError.conflict('User with this email already exists');
  }

  const user = await User.create(data);
  
  // Return user without sensitive fields
  return getUserById(user.id);
}

// ─── Update User ──────────────────────────────────────────────────────────────

export async function updateUser(id: string, data: Partial<IUser>): Promise<IUser> {
  // If email is being updated, check for conflicts
  if (data.email) {
    const existingUser = await User.findOne({ 
      email: data.email.toLowerCase(),
      _id: { $ne: id }
    });
    
    if (existingUser) {
      throw ApiError.conflict('Another user with this email already exists');
    }
  }

  // Don't allow password updates through this method
  const updateData = { ...data };
  delete updateData.password;

  const user = await User.findByIdAndUpdate(
    id,
    { $set: updateData },
    { new: true, runValidators: true }
  ).select('-password -refreshTokens');

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  // If user was deactivated, we should theoretically revoke their active sessions
  // but for simplicity in this implementation, we'll just let the token expire or 
  // check isActive in auth middleware (auth middleware already checks if user exists).
  // Ideally, auth.middleware should check user.isActive.
  if (data.isActive === false) {
    await User.findByIdAndUpdate(id, { $set: { refreshTokens: [] } });
  }

  return user;
}

// ─── Delete User ──────────────────────────────────────────────────────────────

export async function deleteUser(id: string): Promise<void> {
  const user = await User.findByIdAndDelete(id);
  
  if (!user) {
    throw ApiError.notFound('User not found');
  }
}

// ─── Reset Password (Admin) ───────────────────────────────────────────────────

export async function resetUserPassword(id: string, newPassword: string): Promise<void> {
  const user = await User.findById(id);
  
  if (!user) {
    throw ApiError.notFound('User not found');
  }

  user.password = newPassword;
  
  // Also clear all existing sessions when password is changed
  user.refreshTokens = [];
  
  await user.save();
}
