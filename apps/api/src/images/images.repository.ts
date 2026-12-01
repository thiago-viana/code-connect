import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { isUuid } from '../common/uuid.js';
import { Image } from './image.entity.js';

type NewImage = Pick<Image, 'ownerId' | 'key' | 'contentType' | 'size'>;

@Injectable()
export class ImagesRepository {
  constructor(
    @InjectRepository(Image) private readonly images: Repository<Image>,
  ) {}

  create(data: NewImage): Promise<Image> {
    return this.images.save(this.images.create(data));
  }

  async findById(id: string): Promise<Image | null> {
    return isUuid(id) ? this.images.findOneBy({ id }) : null;
  }
}
