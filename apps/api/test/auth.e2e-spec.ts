import { createHmac, randomUUID } from 'node:crypto';
import { PasswordHasher } from '@nestjs/authentication';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { setupApp } from '../src/app.setup.js';
import { User } from '../src/users/user.entity.js';
import { clearDatabase } from './database.js';

const ana = {
  name: 'Ana',
  email: 'ana@example.com',
  password: 'senha-secreta',
};

function encode(value: object) {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

// Monta um JWT com a chave dos testes, para simular tokens que a API não emite.
function signToken(sub: string, { expiresInSeconds = 60 } = {}) {
  const now = Math.floor(Date.now() / 1000);
  const body = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({
    sub,
    iss: 'code-connect-api',
    aud: 'code-connect-api',
    iat: now - 3600,
    exp: now + expiresInSeconds,
  })}`;
  const signature = createHmac('sha256', process.env.JWT_SECRET!)
    .update(body)
    .digest('base64url');
  return `${body}.${signature}`;
}

describe('Autenticação (e2e)', () => {
  let app: INestApplication<App>;

  async function createApp() {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    })
      // Custo reduzido só nos testes.
      .overrideProvider(PasswordHasher)
      .useValue(new PasswordHasher({ logN: 10 }))
      .compile();

    const created =
      moduleFixture.createNestApplication<INestApplication<App>>();
    setupApp(created);
    await created.init();
    return created;
  }

  beforeEach(async () => {
    app = await createApp();
    await clearDatabase(app);
  });

  afterEach(async () => {
    await app.close();
  });

  const signUp = (body: object = ana) =>
    request(app.getHttpServer()).post('/v1/users').send(body);

  const signIn = (body: object = ana) =>
    request(app.getHttpServer()).post('/v1/tokens').send(body);

  const me = (token?: string) => {
    const test = request(app.getHttpServer()).get('/v1/users/me');
    return token ? test.set('Authorization', `Bearer ${token}`) : test;
  };

  describe('POST /v1/users', () => {
    it('cadastra e responde 201 com Location, sem a senha', async () => {
      const response = await signUp({
        ...ana,
        name: '  Ana ',
        email: ' ANA@Example.com ',
        admin: true,
      }).expect(201);

      expect(response.headers.location).toBe('/v1/users/me');
      expect(response.body).toEqual({
        id: expect.any(String),
        name: 'Ana',
        email: 'ana@example.com',
        createdAt: expect.any(String),
        _links: { self: { href: '/v1/users/me' } },
      });
    });

    it('responde 409 para email já cadastrado', async () => {
      await signUp().expect(201);

      const response = await signUp({
        ...ana,
        email: 'ANA@example.com',
      }).expect(409);

      expect(response.body.message).toBe('Email já cadastrado.');
      expect(response.headers.location).toBeUndefined();
    });

    it.each([
      [{ ...ana, name: '   ' }, 'name: Informe seu nome.'],
      [{ ...ana, name: undefined }, 'name: Informe seu nome.'],
      [{ ...ana, email: '' }, 'email: Informe seu email.'],
      [{ ...ana, email: 'ana@' }, 'email: Informe um email válido.'],
      [{ ...ana, password: '' }, 'password: Informe sua senha.'],
      [
        { ...ana, password: '1234567' },
        'password: A senha deve ter pelo menos 8 caracteres.',
      ],
      [
        { ...ana, password: 'a'.repeat(129) },
        'password: A senha deve ter no máximo 128 caracteres.',
      ],
      [{ ...ana, password: 12345678 }, 'password: Informe sua senha.'],
    ])('responde 400 para %o', async (body, message) => {
      const response = await signUp(body).expect(400);

      expect(response.body.message).toEqual([message]);
    });

    it('responde 400 sem corpo', async () => {
      const response = await request(app.getHttpServer())
        .post('/v1/users')
        .expect(400);

      expect(response.body.message).toEqual(['Envie um corpo JSON.']);
    });
  });

  describe('POST /v1/tokens', () => {
    beforeEach(async () => {
      await signUp().expect(201);
    });

    it('emite um token, sem permitir cache', async () => {
      const response = await signIn({
        email: ' ANA@example.com',
        password: ana.password,
      }).expect(200);

      expect(response.headers['cache-control']).toBe('no-store');
      expect(response.body).toEqual({
        accessToken: expect.any(String),
        tokenType: 'Bearer',
        expiresIn: 3600,
        _links: { user: { href: '/v1/users/me' } },
      });
    });

    it('responde o mesmo 401 para email ou senha errados', async () => {
      const wrongPassword = await signIn({
        ...ana,
        password: 'errada',
      }).expect(401);
      const unknownEmail = await signIn({
        ...ana,
        email: 'outra@example.com',
      }).expect(401);

      expect(wrongPassword.body).toEqual(unknownEmail.body);
      expect(wrongPassword.body.message).toBe('Email ou senha inválidos.');
    });

    it('responde 400 sem senha', async () => {
      const response = await signIn({ email: ana.email }).expect(400);

      expect(response.body.message).toEqual(['password: Informe sua senha.']);
    });
  });

  describe('GET /v1/users/me', () => {
    it('devolve o usuário do token', async () => {
      const created = await signUp().expect(201);
      const token = await signIn().expect(200);

      const response = await me(token.body.accessToken).expect(200);

      expect(response.body).toEqual(created.body);
      expect(response.headers['cache-control']).toBe('private, no-cache');
    });

    it('aceita um token válido montado pelo teste', async () => {
      // Controle: garante que os 401 abaixo não vêm de um token malformado.
      const created = await signUp().expect(201);

      await me(signToken(created.body.id)).expect(200);
    });

    it('responde 401 sem token', async () => {
      const response = await me().expect(401);

      expect(response.headers['www-authenticate']).toContain('Bearer');
    });

    it('responde 401 com a assinatura adulterada', async () => {
      const created = await signUp().expect(201);
      const [header, payload] = signToken(created.body.id).split('.');
      const forged = `${header}.${payload}.${'A'.repeat(43)}`;

      await me(forged).expect(401);
    });

    it('responde 401 com o token expirado', async () => {
      const created = await signUp().expect(201);

      await me(signToken(created.body.id, { expiresInSeconds: -600 })).expect(
        401,
      );
    });

    it('responde 401 quando o id do token não é um uuid', async () => {
      await me(signToken('nao-e-um-uuid')).expect(401);
    });

    it('responde 401 quando o usuário do token não existe', async () => {
      await me(signToken(randomUUID())).expect(401);
    });
  });

  describe('Persistência', () => {
    it('mantém o usuário depois que a aplicação reinicia', async () => {
      const created = await signUp().expect(201);
      await app.close();
      app = await createApp();

      const token = await signIn().expect(200);
      const response = await me(token.body.accessToken).expect(200);

      expect(response.body).toEqual(created.body);
    });

    it('grava só o hash da senha', async () => {
      await signUp().expect(201);

      const [row, ...others] = await app
        .get(DataSource)
        .getRepository(User)
        .find();

      expect(others).toEqual([]);
      expect(row.passwordHash).toMatch(/^\$scrypt\$/);
      expect(JSON.stringify(row)).not.toContain(ana.password);
    });

    it('aceita só um entre cadastros simultâneos do mesmo email', async () => {
      // Com o servidor já ouvindo, as requisições chegam juntas.
      await app.listen(0);

      const responses = await Promise.all(
        Array.from({ length: 5 }, () => signUp()),
      );

      expect(
        responses.map(({ status }) => status).sort((a, b) => a - b),
      ).toEqual([201, 409, 409, 409, 409]);
      await expect(
        app.get(DataSource).getRepository(User).count(),
      ).resolves.toBe(1);
    });
  });

  describe('CORS', () => {
    const preflight = (origin: string) =>
      request(app.getHttpServer())
        .options('/v1/users/me')
        .set('Origin', origin)
        .set('Access-Control-Request-Method', 'GET')
        .set('Access-Control-Request-Headers', 'authorization');

    it('autoriza a origem do front, sem exigir token no preflight', async () => {
      const response = await preflight('http://localhost:5173').expect(204);

      expect(response.headers['access-control-allow-origin']).toBe(
        'http://localhost:5173',
      );
      expect(response.headers['access-control-allow-headers']).toBe(
        'Authorization,Content-Type',
      );
      expect(
        response.headers['access-control-allow-credentials'],
      ).toBeUndefined();
    });

    it('não autoriza outra origem', async () => {
      const response = await preflight('http://malicioso.example');

      expect(response.headers['access-control-allow-origin']).toBeUndefined();
    });

    it('envia o cabeçalho também nas respostas de erro', async () => {
      const response = await me()
        .set('Origin', 'http://localhost:5173')
        .expect(401);

      expect(response.headers['access-control-allow-origin']).toBe(
        'http://localhost:5173',
      );
    });
  });

  describe('Swagger', () => {
    it('documenta as rotas e quais exigem token', async () => {
      const { body } = await request(app.getHttpServer())
        .get('/docs-json')
        .expect(200);

      expect(Object.keys(body.paths)).toEqual(
        expect.arrayContaining(['/v1/users', '/v1/users/me', '/v1/tokens']),
      );
      expect(body.security).toEqual([{ bearer: [] }]);
      expect(body.paths['/'].get.security).toEqual([{}]);
      expect(body.paths['/v1/users'].post.security).toEqual([{}]);
      expect(body.paths['/v1/tokens'].post.security).toEqual([{}]);
      expect(body.paths['/v1/users/me'].get.security).toBeUndefined();
      const schema =
        body.paths['/v1/users'].post.requestBody.content['application/json']
          .schema;
      expect(
        JSON.stringify(schema) + JSON.stringify(body.components),
      ).toContain('password');
    });
  });
});
