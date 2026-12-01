import { QueryFailedError, type Repository } from 'typeorm';
import type { User } from './user.entity.js';
import { UsersRepository } from './users.repository.js';

const ana = {
  name: 'Ana',
  email: '  Ana@Example.com ',
  passwordHash: 'hash',
};

function queryError(code: string, constraint?: string) {
  const driverError = Object.assign(new Error('falha'), { code, constraint });
  return new QueryFailedError('INSERT', [], driverError);
}

// Sem banco: aqui se testa o que o repositório faz em volta do TypeORM.
// O comportamento contra o Postgres fica nos e2e.
describe('UsersRepository', () => {
  const orm = {
    create: vi.fn((data: Partial<User>) => data),
    save: vi.fn(),
    findOneBy: vi.fn(),
  };
  let repository: UsersRepository;

  beforeEach(() => {
    vi.clearAllMocks();
    repository = new UsersRepository(orm as unknown as Repository<User>);
  });

  it('grava o usuário com o email normalizado', async () => {
    orm.save.mockImplementation(async (user) => ({ ...user, id: '1' }));

    await expect(repository.create(ana)).resolves.toEqual({
      id: '1',
      name: 'Ana',
      email: 'ana@example.com',
      passwordHash: 'hash',
    });
  });

  it('devolve null quando o banco recusa o email repetido', async () => {
    orm.save.mockRejectedValue(queryError('23505', 'users_email_key'));

    await expect(repository.create(ana)).resolves.toBeNull();
  });

  it.each([
    ['outra restrição única', queryError('23505', 'users_pkey')],
    ['outro erro do banco', queryError('23502')],
    ['falha de conexão', new Error('ECONNREFUSED')],
  ])('repassa o erro em caso de %s', async (_, error) => {
    orm.save.mockRejectedValue(error);

    await expect(repository.create(ana)).rejects.toBe(error);
  });

  it('busca por email normalizado', async () => {
    await repository.findByEmail(' ANA@Example.com ');

    expect(orm.findOneBy).toHaveBeenCalledExactlyOnceWith({
      email: 'ana@example.com',
    });
  });

  it('busca por id', async () => {
    const id = '680a9728-57d9-42c3-a08f-bf134604f194';

    await repository.findById(id);

    expect(orm.findOneBy).toHaveBeenCalledExactlyOnceWith({ id });
  });

  it.each(['', 'abc', "1' OR '1'='1"])(
    'não consulta o banco com o id inválido "%s"',
    async (id) => {
      await expect(repository.findById(id)).resolves.toBeNull();
      expect(orm.findOneBy).not.toHaveBeenCalled();
    },
  );
});
