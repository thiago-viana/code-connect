import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { z } from 'zod';
import { EMAIL_UNIQUE_CONSTRAINT, User } from './user.entity.js';

type NewUser = Pick<User, 'name' | 'email' | 'passwordHash'>;

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

// Violação de unicidade (23505) na restrição do email.
function isDuplicateEmail(error: unknown) {
  if (!(error instanceof QueryFailedError)) {
    return false;
  }
  const { code, constraint } = error.driverError as {
    code?: string;
    constraint?: string;
  };
  return code === '23505' && constraint === EMAIL_UNIQUE_CONSTRAINT;
}

@Injectable()
export class UsersRepository {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  /** `null` quando o email já está cadastrado. */
  async create({ name, email, passwordHash }: NewUser): Promise<User | null> {
    const user = this.users.create({
      name,
      email: normalizeEmail(email),
      passwordHash,
    });
    // Quem impede o duplicado é o banco: consultar antes de inserir deixaria
    // passar dois cadastros simultâneos.
    try {
      return await this.users.save(user);
    } catch (error) {
      if (isDuplicateEmail(error)) {
        return null;
      }
      throw error;
    }
  }

  findByEmail(email: string): Promise<User | null> {
    return this.users.findOneBy({ email: normalizeEmail(email) });
  }

  async findById(id: string): Promise<User | null> {
    // O Postgres recusa a consulta se o valor não tiver formato de uuid.
    if (!z.guid().safeParse(id).success) {
      return null;
    }
    return this.users.findOneBy({ id });
  }
}
