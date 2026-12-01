import { PasswordHasher } from '@nestjs/authentication';
import { ConflictException, Injectable } from '@nestjs/common';
import type { User } from '../users/user.entity.js';
import { UsersRepository } from '../users/users.repository.js';
import type { CreateUserDto } from '../users/users.schemas.js';

@Injectable()
export class CredentialsService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async register({ name, email, password }: CreateUserDto): Promise<User> {
    const passwordHash = await this.passwordHasher.hash(password);
    const user = await this.usersRepository.create({
      name,
      email,
      passwordHash,
    });
    if (!user) {
      throw new ConflictException('Email já cadastrado.');
    }
    return user;
  }

  /** O usuário, ou `null` quando o email ou a senha estão errados. */
  async verify(email: string, password: string): Promise<User | null> {
    const user = await this.usersRepository.findByEmail(email);
    // Sem usuário, o `verify` confere um hash falso: assim o tempo de resposta
    // não revela quais emails estão cadastrados.
    const valid = await this.passwordHasher.verify(
      password,
      user?.passwordHash,
    );
    return valid ? user : null;
  }
}
