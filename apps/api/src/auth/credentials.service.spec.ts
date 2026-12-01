import { PasswordHasher } from '@nestjs/authentication';
import { ConflictException } from '@nestjs/common';
import type { User } from '../users/user.entity.js';
import type { UsersRepository } from '../users/users.repository.js';
import { CredentialsService } from './credentials.service.js';

const ana = {
  name: 'Ana',
  email: 'ana@example.com',
  password: 'senha-secreta',
};

// Substitui o repositório para o teste não depender do banco.
function fakeRepository() {
  const users: User[] = [];
  const findByEmail = async (email: string) =>
    users.find((user) => user.email === email) ?? null;

  return {
    findByEmail,
    create: async (data: Pick<User, 'name' | 'email' | 'passwordHash'>) => {
      if (await findByEmail(data.email)) {
        return null;
      }
      const user: User = { ...data, id: '1', createdAt: new Date() };
      users.push(user);
      return user;
    },
  } as unknown as UsersRepository;
}

describe('CredentialsService', () => {
  let hasher: PasswordHasher;
  let service: CredentialsService;

  beforeEach(() => {
    // Custo reduzido só nos testes.
    hasher = new PasswordHasher({ logN: 10 });
    service = new CredentialsService(fakeRepository(), hasher);
  });

  it('guarda o hash, nunca a senha', async () => {
    const user = await service.register(ana);

    expect(user.passwordHash).toMatch(/^\$scrypt\$/);
    expect(user.passwordHash).not.toContain(ana.password);
  });

  it('recusa um email já cadastrado', async () => {
    await service.register(ana);

    await expect(service.register(ana)).rejects.toThrow(ConflictException);
  });

  it('devolve o usuário quando as credenciais estão certas', async () => {
    const user = await service.register(ana);

    await expect(service.verify(ana.email, ana.password)).resolves.toBe(user);
  });

  it('devolve null com a senha errada', async () => {
    await service.register(ana);

    await expect(service.verify(ana.email, 'errada')).resolves.toBeNull();
  });

  it('confere um hash mesmo quando o usuário não existe', async () => {
    const verify = vi.spyOn(hasher, 'verify');

    await expect(service.verify('x@example.com', 'senha')).resolves.toBeNull();
    expect(verify).toHaveBeenCalledExactlyOnceWith('senha', undefined);
  });
});
