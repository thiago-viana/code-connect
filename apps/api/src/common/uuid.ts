import { z } from 'zod';

// O Postgres recusa a consulta se o valor não tiver formato de uuid.
export function isUuid(value: string) {
  return z.guid().safeParse(value).success;
}
