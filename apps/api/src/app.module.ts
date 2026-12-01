import { AuthenticationModule } from '@nestjs/authentication';
import { Module, StandardSchemaValidationPipe } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_PIPE } from '@nestjs/core';
import { LocalDisk, StorageModule } from '@nestjs/storage';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { envSchema, type Env } from './config/env.js';
import { databaseOptions } from './database/database.options.js';
import { PostsModule } from './posts/posts.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validationSchema: envSchema }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        ...databaseOptions(config.get('DATABASE_URL', { infer: true })),
        autoLoadEntities: true,
        // Em produção, as migrations são um passo do deploy (`db:migrate`).
        migrationsRun: config.get('NODE_ENV', { infer: true }) !== 'production',
        retryAttempts: 3,
        retryDelay: 2000,
      }),
    }),
    // Registra o guard global: toda rota exige login, salvo as `@Public()`.
    AuthenticationModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        accessToken: {
          key: config.get('JWT_SECRET', { infer: true }),
          issuer: 'code-connect-api',
          audience: 'code-connect-api',
          ttl: '1h',
        },
        refreshToken: false,
      }),
    }),
    // Disco local. Com mais de uma instância da API, troque por um `S3Disk`.
    StorageModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        disks: {
          images: new LocalDisk({
            root: config.get('STORAGE_DIR', { infer: true }),
          }),
        },
      }),
    }),
    AuthModule,
    PostsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_PIPE, useClass: StandardSchemaValidationPipe },
  ],
})
export class AppModule {}
