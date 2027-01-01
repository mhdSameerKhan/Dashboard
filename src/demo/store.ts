import type { User } from '@/types';
import { createSampleData, type SampleData } from '../../shared/sample-data';

const KEY = 'dashboard_demo_data';
const SESSION_KEY = 'dashboard_demo_session';

// Storage can be full or switched off. The demo then still works, it just forgets on reload.
function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Nothing to do, see above.
  }
}

function load(): SampleData {
  try {
    const saved = JSON.parse(read(KEY) ?? 'null') as SampleData | null;
    if (saved?.users.length) return saved;
  } catch {
    // Unreadable data is replaced below.
  }
  return createSampleData();
}

/** The sample data. It is only saved once the visitor changes something, so it stays up to date. */
export const store: SampleData = load();

export const save = () => write(KEY, JSON.stringify(store));

export const session = {
  get userId() {
    return read(SESSION_KEY);
  },
  set userId(id: string | null) {
    write(SESSION_KEY, id);
  },
};

/**
 * Puts the original sample data back and returns the signed-in account. An account that was added
 * by hand no longer exists after this, so its owner goes on as the admin.
 */
export function resetStore(): User {
  write(KEY, null);
  Object.assign(store, createSampleData());
  const user = store.users.find(({ id }) => id === session.userId) ?? (store.users[0] as User);
  session.userId = user.id;
  return structuredClone(user);
}
