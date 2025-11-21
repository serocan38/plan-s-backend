/**
 * Type-safe error message extractor
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === 'string') {
    return error;
  }
  return 'Unknown error';
}

/**
 * Type guard to check if something is an Error
 */
export function isError(error: unknown): error is Error {
  return error instanceof Error;
}
