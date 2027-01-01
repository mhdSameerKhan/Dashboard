import type { Model, QueryFilter, SortOrder } from 'mongoose';

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface PageQuery {
  page?: unknown;
  limit?: unknown;
}

export async function paginate<T>(
  model: Model<T>,
  filter: QueryFilter<T>,
  query: PageQuery,
  sort: Record<string, SortOrder> = { createdAt: -1 }
): Promise<PaginatedResult<T>> {
  const page = Math.max(1, Math.floor(Number(query.page)) || 1);
  const limit = Math.min(100, Math.max(1, Math.floor(Number(query.limit)) || 10));

  const [data, total] = await Promise.all([
    model
      .find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    model.countDocuments(filter),
  ]);

  return {
    data: data as T[],
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

/** A search that treats what people type as plain text, not as a regular expression. */
export function contains(text: string): RegExp {
  return new RegExp(
    text
      .trim()
      .slice(0, 100)
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
    'i'
  );
}

/** Query string values can be arrays or objects. Only a plain, non-empty string counts. */
export function asText(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() !== '' ? value : undefined;
}
