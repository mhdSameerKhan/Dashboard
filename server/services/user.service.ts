import { User } from '../models/User.model.js';
import type { IUser } from '../types/index.js';
import { ApiError } from '../utils/ApiError.js';
import { asText, contains, paginate } from '../utils/paginate.js';

export type UserInput = Partial<
  Pick<IUser, 'firstName' | 'lastName' | 'email' | 'password' | 'role' | 'isActive'>
>;

async function assertEmailIsFree(email?: string, exceptId?: string) {
  if (email && (await User.exists({ email, ...(exceptId && { _id: { $ne: exceptId } }) }))) {
    throw ApiError.conflict('Another user has this email address', {
      email: ['Another user has this email address'],
    });
  }
}

/** `status` is "active" or "inactive". */
export function listUsers(query: Record<string, unknown>) {
  const search = asText(query.search);
  const role = asText(query.role);
  const status = asText(query.status);
  const like = search && contains(search);

  return paginate(
    User,
    {
      ...(role && { role: role as IUser['role'] }),
      ...(status && { isActive: status === 'active' }),
      ...(like && { $or: [{ firstName: like }, { lastName: like }, { email: like }] }),
    },
    query
  );
}

export async function getUserById(id: string) {
  const user = await User.findById(id);
  if (!user) throw ApiError.notFound('User not found');
  return user;
}

export async function createUser(data: UserInput) {
  await assertEmailIsFree(data.email);
  return User.create(data);
}

export async function updateUser(id: string, data: UserInput) {
  const user = await getUserById(id);
  await assertEmailIsFree(data.email, id);
  user.set(data);
  // A deactivated user is signed out everywhere.
  if (data.isActive === false) user.refreshTokens = [];
  await user.save();
  return user;
}

export async function deleteUser(id: string) {
  const user = await getUserById(id);
  await user.deleteOne();
}

/** An admin sets a new password for someone else. This signs them out everywhere. */
export async function resetUserPassword(id: string, password: string) {
  const user = await getUserById(id);
  user.set({ password, refreshTokens: [] });
  await user.save();
}
