import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Image } from './image.entity.js';
import { ImagesController } from './images.controller.js';
import { ImagesRepository } from './images.repository.js';

@Module({
  imports: [TypeOrmModule.forFeature([Image])],
  controllers: [ImagesController],
  providers: [ImagesRepository],
  exports: [ImagesRepository],
})
export class ImagesModule {}
