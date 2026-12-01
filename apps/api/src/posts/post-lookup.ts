import { NotFoundException } from '@nestjs/common';
import type { PostsRepository } from './posts.repository.js';

/** Usado pelas rotas aninhadas em `/posts/:postId`. */
export async function assertPostExists(
  repository: PostsRepository,
  postId: string,
) {
  if (!(await repository.exists(postId))) {
    throw new NotFoundException('Post não encontrado.');
  }
}
