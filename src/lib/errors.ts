import { isAxiosError } from 'axios';

export type FieldErrors = Record<string, string[]>;

interface ErrorBody {
  message?: string;
  errors?: FieldErrors;
}

const bodyOf = (error: unknown): ErrorBody | undefined =>
  isAxiosError<ErrorBody>(error) ? error.response?.data : undefined;

/** A sentence that can be shown to people. */
export function getErrorMessage(error: unknown): string {
  const message = bodyOf(error)?.message;
  if (message) return message;
  if (isAxiosError(error) && !error.response) {
    return 'The server did not answer. Check your connection and try again.';
  }
  return 'Something went wrong. Please try again.';
}

/** What the server said about single fields of a form. */
export const getFieldErrors = (error: unknown): FieldErrors => bodyOf(error)?.errors ?? {};
