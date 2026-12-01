import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { InMemoryDisk } from '@nestjs/storage';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { seed } from '../src/database/seed.js';
import { createTestApp, PNG, signUpAndIn } from './app.js';
import { clearDatabase } from './database.js';

type Session = Awaited<ReturnType<typeof signUpAndIn>>;

describe('Posts (e2e)', () => {
  let app: INestApplication<App>;
  let disk: InMemoryDisk;
  let ana: Session;
  let bia: Session;

  beforeEach(async () => {
    ({ app, disk } = await createTestApp());
    await clearDatabase(app);
    ana = await signUpAndIn(app, 'Ana');
    bia = await signUpAndIn(app, 'Bia');
  });

  afterEach(async () => {
    await app.close();
  });

  const http = () => request(app.getHttpServer());

  async function publish(body: object = {}, session = ana) {
    const response = await http()
      .post('/v1/posts')
      .set(session.auth)
      .send({ title: 'Título', description: 'Descrição', ...body })
      .expect(201);
    return response.body;
  }

  const titles = async (query: string) => {
    const response = await http().get(`/v1/posts?${query}`).expect(200);
    return response.body.items.map((post: { title: string }) => post.title);
  };

  describe('feed', () => {
    it('é aberto a visitantes e nunca expõe o email', async () => {
      await publish({ tags: ['React'] });

      const response = await http().get('/v1/posts').expect(200);

      expect(response.headers['cache-control']).toBe('private, no-cache');
      expect(response.headers.vary).toContain('Authorization');
      expect(response.body).toMatchObject({ page: 1, limit: 12, total: 1 });
      expect(response.body.items[0]).toMatchObject({
        title: 'Título',
        tags: ['React'],
        code: null,
        author: { id: ana.id, name: 'Ana' },
        likesCount: 0,
        sharesCount: 0,
        commentsCount: 0,
        likedByMe: false,
      });
      expect(JSON.stringify(response.body)).not.toContain(ana.email);
    });

    it('pagina, com links que preservam os filtros', async () => {
      for (const title of ['um', 'dois', 'três']) await publish({ title });

      const first = await http().get('/v1/posts?limit=2').expect(200);

      expect(
        first.body.items.map((post: { title: string }) => post.title),
      ).toEqual(['três', 'dois']);
      expect(first.body._links.next.href).toBe(
        '/v1/posts?sort=-createdAt&page=2&limit=2',
      );
      expect(first.body._links.prev).toBeUndefined();
      await expect(titles('limit=2&page=2')).resolves.toEqual(['um']);
    });

    it('ordena pelos mais curtidos', async () => {
      const old = await publish({ title: 'curtido' });
      await publish({ title: 'recente' });
      await http().post(`/v1/posts/${old.id}/likes`).set(bia.auth).expect(201);

      await expect(titles('sort=-likes')).resolves.toEqual([
        'curtido',
        'recente',
      ]);
    });

    it.each([
      'limit=0',
      'limit=51',
      'page=abc',
      'sort=title',
      `q=${'a'.repeat(101)}`,
      'q=%00',
    ])('recusa a query inválida %s', async (query) => {
      await http().get(`/v1/posts?${query}`).expect(400);
    });

    it('recusa um token inválido, mesmo sendo aberto', async () => {
      await http()
        .get('/v1/posts')
        .set('Authorization', 'Bearer invalido')
        .expect(401);
    });
  });

  describe('busca full text', () => {
    beforeEach(async () => {
      await publish({
        title: 'Botões acessíveis',
        description: 'Componentes com foco visual',
        tags: ['Front-end'],
      });
      await publish({
        title: 'Relatórios',
        description: 'Consultas para o painel',
        tags: ['SQL'],
        code: 'const total = pedidos.reduce(somar)',
      });
    });

    it.each([
      ['botao', ['Botões acessíveis']],
      ['botões', ['Botões acessíveis']],
      ['componente', ['Botões acessíveis']],
      ['acessivel', ['Botões acessíveis']],
      ['visuais', ['Botões acessíveis']],
      ['relatorio', ['Relatórios']],
      ['front-end', ['Botões acessíveis']],
      ['reduce', ['Relatórios']],
      ['inexistente', []],
    ])('encontra "%s"', async (term, expected) => {
      await expect(titles(`q=${encodeURIComponent(term)}`)).resolves.toEqual(
        expected,
      );
    });

    it('exige todos os termos', async () => {
      await expect(titles('q=botao&q=front-end')).resolves.toEqual([
        'Botões acessíveis',
      ]);
      await expect(titles('q=botao&q=sql')).resolves.toEqual([]);

      const response = await http().get('/v1/posts?q=botao&q=front-end');
      expect(response.body.total).toBe(1);
      expect(response.body._links.self.href).toContain('q=botao&q=front-end');
    });

    it('trata a entrada como texto, não como SQL nem sintaxe', async () => {
      for (const term of [
        "'; DROP TABLE posts; --",
        '& | ! ( ) :*',
        '"aspas sem par',
        '\\',
      ]) {
        await http()
          .get(`/v1/posts?q=${encodeURIComponent(term)}`)
          .expect(200);
      }
      await expect(titles('q=')).resolves.toHaveLength(2);
    });
  });

  describe('publicação', () => {
    it('exige login', async () => {
      await http()
        .post('/v1/posts')
        .send({ title: 'a', description: 'b' })
        .expect(401);
    });

    it('responde 201 com Location', async () => {
      const response = await http()
        .post('/v1/posts')
        .set(ana.auth)
        .send({
          title: ' Meu projeto ',
          description: 'Texto',
          code: '  const a = 1',
          authorId: bia.id,
        })
        .expect(201);

      expect(response.headers.location).toBe(`/v1/posts/${response.body.id}`);
      expect(response.body).toMatchObject({
        title: 'Meu projeto',
        code: '  const a = 1',
        author: { id: ana.id },
      });
      await http().get(response.headers.location).expect(200);
    });

    it('valida os campos', async () => {
      const response = await http()
        .post('/v1/posts')
        .set(ana.auth)
        .send({ title: ' ', description: '', tags: ['a', 'A'] })
        .expect(400);

      expect(response.body.message).toEqual(
        expect.arrayContaining([
          'title: Informe o nome do projeto.',
          'description: Informe a descrição.',
          'tags: Não repita tags.',
        ]),
      );
    });

    it('aceita a própria imagem, uma única vez', async () => {
      const upload = await http()
        .post('/v1/images')
        .set(ana.auth)
        .attach('file', PNG, 'foto.png')
        .expect(201);
      const imageId = upload.body.id;

      await http()
        .post('/v1/posts')
        .set(bia.auth)
        .send({ title: 'a', description: 'b', imageId })
        .expect(422);
      const post = await publish({ imageId });
      expect(post._links.image.href).toBe(`/v1/images/${imageId}`);
      await http()
        .post('/v1/posts')
        .set(ana.auth)
        .send({ title: 'a', description: 'b', imageId })
        .expect(422);
      await http()
        .post('/v1/posts')
        .set(ana.auth)
        .send({ title: 'a', description: 'b', imageId: randomUUID() })
        .expect(422);
    });

    it.each(['nao-e-uuid', randomUUID()])(
      'responde 404 para o post %s',
      async (id) => {
        await http().get(`/v1/posts/${id}`).expect(404);
        await http().get(`/v1/posts/${id}/comments`).expect(404);
        await http().post(`/v1/posts/${id}/likes`).set(ana.auth).expect(404);
        await http().post(`/v1/posts/${id}/shares`).expect(404);
      },
    );
  });

  describe('curtidas', () => {
    it('visitante não curte', async () => {
      const { id } = await publish();

      await http().post(`/v1/posts/${id}/likes`).expect(401);
      await http().delete(`/v1/posts/${id}/likes/me`).expect(401);
    });

    it('curte uma vez e desfaz', async () => {
      const { id } = await publish();
      const likes = `/v1/posts/${id}/likes`;

      const created = await http().post(likes).set(bia.auth).expect(201);
      expect(created.headers.location).toBe(`${likes}/me`);
      expect(created.body.likesCount).toBe(1);
      await http().post(likes).set(bia.auth).expect(409);
      await http().get(`${likes}/me`).set(bia.auth).expect(200);

      const mine = await http().get(`/v1/posts/${id}`).set(bia.auth);
      expect(mine.body).toMatchObject({ likesCount: 1, likedByMe: true });
      const others = await http().get(`/v1/posts/${id}`).set(ana.auth);
      expect(others.body.likedByMe).toBe(false);

      await http().delete(`${likes}/me`).set(bia.auth).expect(204);
      await http().delete(`${likes}/me`).set(bia.auth).expect(204);
      await http().get(`${likes}/me`).set(bia.auth).expect(404);
    });

    it('contabiliza uma só curtida em pedidos simultâneos', async () => {
      const { id } = await publish();

      const responses = await Promise.all(
        [1, 2, 3].map(() => http().post(`/v1/posts/${id}/likes`).set(bia.auth)),
      );

      expect(
        responses.map(({ status }) => status).sort((a, b) => a - b),
      ).toEqual([201, 409, 409]);
    });
  });

  describe('compartilhamentos', () => {
    it('conta os de visitantes e os de usuários', async () => {
      const { id } = await publish();

      await http().post(`/v1/posts/${id}/shares`).expect(201);
      const second = await http()
        .post(`/v1/posts/${id}/shares`)
        .set(ana.auth)
        .expect(201);

      expect(second.body.sharesCount).toBe(2);
      expect(second.headers.location).toBe(`/v1/posts/${id}`);
    });
  });

  describe('comentários', () => {
    const comment = (postId: string, body: object, session = bia) =>
      http().post(`/v1/posts/${postId}/comments`).set(session.auth).send(body);

    it('visitante lê, mas não comenta', async () => {
      const { id } = await publish();

      await http()
        .post(`/v1/posts/${id}/comments`)
        .send({ text: 'oi' })
        .expect(401);
      await http().get(`/v1/posts/${id}/comments`).expect(200);
    });

    it('comenta, responde e lista em um nível', async () => {
      const { id } = await publish();
      const first = await comment(id, { text: ' Muito bom! ' }).expect(201);
      await comment(
        id,
        { text: 'Obrigada', parentId: first.body.id },
        ana,
      ).expect(201);

      expect(first.headers.location).toBe(`/v1/comments/${first.body.id}`);
      await http().get(first.headers.location).expect(200);

      const top = await http().get(`/v1/posts/${id}/comments`).expect(200);
      expect(top.body.total).toBe(1);
      expect(top.body.items[0]).toMatchObject({
        text: 'Muito bom!',
        repliesCount: 1,
        author: { name: 'Bia' },
      });
      const replies = await http()
        .get(`/v1/posts/${id}/comments?parentId=${first.body.id}`)
        .expect(200);
      expect(replies.body.items[0]).toMatchObject({ text: 'Obrigada' });
      expect(JSON.stringify([top.body, replies.body])).not.toContain('@');

      const post = await http().get(`/v1/posts/${id}`);
      expect(post.body.commentsCount).toBe(2);
    });

    it('recusa texto vazio e pais inválidos', async () => {
      const { id } = await publish();
      const other = await publish();
      const first = await comment(id, { text: 'a' }).expect(201);
      const reply = await comment(id, {
        text: 'b',
        parentId: first.body.id,
      }).expect(201);

      await comment(id, { text: '  ' }).expect(400);
      await comment(id, { text: 'c', parentId: reply.body.id }).expect(422);
      await comment(other.id, { text: 'c', parentId: first.body.id }).expect(
        422,
      );
      await comment(id, { text: 'c', parentId: randomUUID() }).expect(422);
      await http().get(`/v1/comments/${randomUUID()}`).expect(404);
    });
  });

  describe('tags', () => {
    it('lista das mais usadas, sem distinguir maiúsculas', async () => {
      await publish({ tags: ['React', 'CSS'] });
      await publish({ tags: ['react'] });

      const response = await http().get('/v1/tags').expect(200);

      expect(response.body.total).toBe(2);
      expect(
        response.body.items.map((tag: { name: string; postsCount: number }) => [
          tag.name.toLowerCase(),
          tag.postsCount,
        ]),
      ).toEqual([
        ['react', 2],
        ['css', 1],
      ]);
    });
  });

  describe('seed', () => {
    it('popula o banco e pode rodar de novo sem duplicar', async () => {
      const dataSource = app.get(DataSource);

      await seed(dataSource, disk);
      const first = await http().get('/v1/posts').expect(200);
      await seed(dataSource, disk);
      const second = await http().get('/v1/posts').expect(200);

      expect(first.body.total).toBe(24);
      expect(second.body.total).toBe(24);
      expect(disk.keys()).toHaveLength(21);
      await expect(titles('q=barbearia')).resolves.toEqual([
        'Aplicativo de agendamento para barbearia',
      ]);
    });
  });
});
