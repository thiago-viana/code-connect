import { type INestApplication, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { type Env, parseOrigins } from './config/env.js';

// Configuração comum ao `main.ts` e aos testes e2e.
export function setupApp(app: INestApplication) {
  app.enableVersioning({ type: VersioningType.URI });

  const config = app.get<ConfigService<Env, true>>(ConfigService);
  // Só as origens listadas podem chamar a API pelo navegador. A autenticação
  // vai no cabeçalho `Authorization`, sem cookies.
  app.enableCors({
    origin: parseOrigins(config.get('CORS_ORIGINS', { infer: true })),
    methods: ['GET', 'POST', 'DELETE'],
    allowedHeaders: ['Authorization', 'Content-Type'],
  });

  // Os guards não protegem as rotas do Swagger: fora de produção apenas.
  if (config.get('NODE_ENV', { infer: true }) === 'production') {
    return;
  }

  const document = new DocumentBuilder()
    .setTitle('Code Connect API')
    .setVersion('1.0')
    .addBearerAuth()
    .addSecurityRequirements('bearer')
    .build();
  SwaggerModule.setup('docs', app, () =>
    SwaggerModule.createDocument(app, document),
  );
}
