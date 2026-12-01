import { PasswordHasher } from '@nestjs/authentication';
import { INestApplication } from '@nestjs/common';
import { InMemoryDisk, STORAGE_MODULE_OPTIONS } from '@nestjs/storage';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { setupApp } from '../src/app.setup.js';

/** A aplicação como no `main.ts`, com as imagens guardadas em memória. */
export async function createTestApp() {
  const disk = new InMemoryDisk();
  const moduleFixture = await Test.createTestingModule({ imports: [AppModule] })
    // Custo reduzido só nos testes.
    .overrideProvider(PasswordHasher)
    .useValue(new PasswordHasher({ logN: 10 }))
    .overrideProvider(STORAGE_MODULE_OPTIONS)
    .useValue({ disks: { images: disk } })
    .compile();

  const app = moduleFixture.createNestApplication<INestApplication<App>>();
  setupApp(app);
  await app.init();
  return { app, disk };
}

/** Cadastra um usuário e devolve o id e o cabeçalho de autenticação. */
export async function signUpAndIn(app: INestApplication<App>, name: string) {
  const user = {
    name,
    email: `${name.toLowerCase()}@example.com`,
    password: 'senha-secreta',
  };
  const created = await request(app.getHttpServer())
    .post('/v1/users')
    .send(user)
    .expect(201);
  const token = await request(app.getHttpServer())
    .post('/v1/tokens')
    .send(user)
    .expect(200);
  return {
    id: created.body.id as string,
    email: user.email,
    auth: { Authorization: `Bearer ${token.body.accessToken}` },
  };
}

// Começa com a assinatura de um PNG, que é o que a API confere.
export const PNG = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  Buffer.alloc(64),
]);
