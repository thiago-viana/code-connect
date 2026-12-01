import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { InMemoryDisk } from '@nestjs/storage';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { createTestApp, PNG, signUpAndIn } from './app.js';
import { clearDatabase } from './database.js';

describe('Imagens (e2e)', () => {
  let app: INestApplication<App>;
  let disk: InMemoryDisk;
  let auth: { Authorization: string };

  beforeEach(async () => {
    ({ app, disk } = await createTestApp());
    await clearDatabase(app);
    ({ auth } = await signUpAndIn(app, 'Ana'));
  });

  afterEach(async () => {
    await app.close();
  });

  const upload = () =>
    request(app.getHttpServer()).post('/v1/images').set(auth);

  it('exige login para enviar, sem gravar nada', async () => {
    await request(app.getHttpServer()).post('/v1/images').expect(401);

    expect(disk.keys()).toEqual([]);
  });

  it('guarda a imagem e a serve a qualquer um, com cache longo', async () => {
    const created = await upload()
      // O nome e o tipo declarados não importam: vale o conteúdo.
      .attach('file', PNG, {
        filename: '../../x.html',
        contentType: 'text/html',
      })
      .expect(201);

    expect(created.body).toMatchObject({
      contentType: 'image/png',
      size: PNG.length,
    });
    expect(created.headers.location).toBe(`/v1/images/${created.body.id}`);
    expect(disk.keys()).toEqual([expect.stringMatching(/^[\w-]+\.png$/)]);

    const file = await request(app.getHttpServer())
      .get(created.headers.location)
      .expect(200);
    expect(file.headers['content-type']).toBe('image/png');
    expect(file.headers['cache-control']).toContain('immutable');
    expect(file.headers['x-content-type-options']).toBe('nosniff');
    expect(Buffer.from(file.body)).toEqual(PNG);
  });

  it.each([
    ['HTML disfarçado', Buffer.from('<script>alert(1)</script>')],
    ['SVG', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>')],
    ['GIF', Buffer.from('GIF89a000000000000')],
  ])('recusa %s com 415', async (_, content) => {
    await upload()
      .attach('file', content, { filename: 'a.png', contentType: 'image/png' })
      .expect(415);

    expect(disk.keys()).toEqual([]);
  });

  it('recusa arquivo acima de 5 MB com 413', async () => {
    const large = Buffer.concat([PNG, Buffer.alloc(5 * 1024 * 1024)]);

    await upload().attach('file', large, 'a.png').expect(413);

    expect(disk.keys()).toEqual([]);
  });

  it('exige o arquivo no campo certo', async () => {
    await upload().expect(400);
    await upload().attach('outro', PNG, 'a.png').expect(400);

    expect(disk.keys()).toEqual([]);
  });

  it.each(['nao-e-uuid', randomUUID()])(
    'responde 404 para a imagem %s',
    async (id) => {
      await request(app.getHttpServer()).get(`/v1/images/${id}`).expect(404);
    },
  );
});
