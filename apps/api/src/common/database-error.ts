import { QueryFailedError } from 'typeorm';

export const UNIQUE_VIOLATION = '23505';

/** Verdadeiro se o banco recusou a escrita pela restrição informada. */
export function isConstraintViolation(
  error: unknown,
  code: string,
  constraint: string,
) {
  if (!(error instanceof QueryFailedError)) {
    return false;
  }
  const driverError = error.driverError as {
    code?: string;
    constraint?: string;
  };
  return driverError.code === code && driverError.constraint === constraint;
}
