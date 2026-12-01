import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity.js';
import { UsersRepository } from './users.repository.js';

// O `UsersController` é registrado no `AuthModule`: o cadastro depende do
// `CredentialsService`, e o inverso criaria um ciclo entre os módulos.
@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [UsersRepository],
  exports: [UsersRepository],
})
export class UsersModule {}
