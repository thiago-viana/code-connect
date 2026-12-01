import { z } from 'zod';

type TextOptions = {
  max: number;
  required: string;
  tooLong: string;
};

/** Texto obrigatório, sem espaços nas pontas e sem o byte nulo. */
export function textSchema({ max, required, tooLong }: TextOptions) {
  return (
    z
      .string({ error: required })
      .trim()
      .min(1, { error: required, abort: true })
      .max(max, tooLong)
      // O Postgres não aceita o byte nulo em colunas de texto.
      .refine((value) => !value.includes('\0'), 'Remova caracteres inválidos.')
  );
}
