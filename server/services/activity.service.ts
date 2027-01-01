import { Activity } from '../models/Activity.model.js';
import type { IUser } from '../types/index.js';
import { logger } from '../utils/logger.js';

export const fullName = (person: { firstName: string; lastName: string }) =>
  `${person.firstName} ${person.lastName}`;

/** Writes one line to the activity log. A failure here never fails the request itself. */
export async function logActivity(user: IUser, message: string, target: string): Promise<void> {
  try {
    await Activity.create({ actor: fullName(user), message, target });
  } catch (error) {
    logger.error('Could not write to the activity log:', error);
  }
}

export function getActivity(limit = 8) {
  return Activity.find().sort({ createdAt: -1 }).limit(limit);
}
