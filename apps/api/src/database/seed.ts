import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PasswordHasher } from '@nestjs/authentication';
import type { StorageDisk } from '@nestjs/storage';
import type {
  DataSource,
  EntityManager,
  EntityTarget,
  ObjectLiteral,
} from 'typeorm';
import type { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity.js';
import { Comment } from '../comments/comment.entity.js';
import { Image } from '../images/image.entity.js';
import { PostLike } from '../posts/post-like.entity.js';
import { PostShare } from '../posts/post-share.entity.js';
import { Post } from '../posts/post.entity.js';
import { User } from '../users/user.entity.js';
import {
  conversations,
  posts,
  SEED_PASSWORD,
  snippets,
  users,
} from './seed-data.js';

const IMAGES_DIR = resolve(import.meta.dirname, '../../seed/images');
const IMAGES_COUNT = 9;
// Data fixa, para o resultado ser sempre o mesmo. Posts novos vêm antes.
const BASE_DATE = Date.parse('2026-11-30T12:00:00.000Z');
const HOUR = 60 * 60 * 1000;

const kinds = { user: 1, image: 2, post: 3, comment: 4, share: 5 };

/** Ids fixos: rodar o seed de novo não duplica nada. */
function seedId(kind: keyof typeof kinds, index: number) {
  const suffix = String(index).padStart(12, '0');
  return `5eed000${kinds[kind]}-0000-4000-8000-${suffix}`;
}

const hoursAgo = (hours: number) => new Date(BASE_DATE - hours * HOUR);

// O que já existe fica como está.
async function insertMissing<T extends ObjectLiteral>(
  manager: EntityManager,
  entity: EntityTarget<T>,
  rows: QueryDeepPartialEntity<T>[],
) {
  await manager
    .createQueryBuilder()
    .insert()
    .into(entity)
    .values(rows)
    .orIgnore()
    .updateEntity(false)
    .execute();
}

export async function seed(dataSource: DataSource, disk: StorageDisk) {
  const passwordHash = await new PasswordHasher().hash(SEED_PASSWORD);
  const userId = (index: number) => seedId('user', index % users.length);

  // Os três últimos posts ficam sem imagem, para mostrar a imagem padrão.
  const imagesCount = posts.length - 3;
  const images: QueryDeepPartialEntity<Image>[] = [];
  for (let index = 0; index < imagesCount; index++) {
    const file = readFileSync(
      resolve(IMAGES_DIR, `ilustracao-${(index % IMAGES_COUNT) + 1}.webp`),
    );
    const key = `seed/post-${index + 1}.webp`;
    await disk.put(key, file);
    images.push({
      id: seedId('image', index),
      ownerId: userId(index),
      key,
      contentType: 'image/webp',
      size: file.length,
    });
  }

  await dataSource.transaction(async (manager) => {
    await insertMissing(
      manager,
      User,
      users.map((user, index) => ({
        ...user,
        id: seedId('user', index),
        passwordHash,
      })),
    );
    await insertMissing(manager, Image, images);
    await insertMissing(
      manager,
      Post,
      posts.map(({ code, ...post }, index) => ({
        ...post,
        id: seedId('post', index),
        authorId: userId(index),
        code: code ? snippets[code] : null,
        imageId: index < imagesCount ? seedId('image', index) : null,
        createdAt: hoursAgo(index * 7),
      })),
    );

    const likes: QueryDeepPartialEntity<PostLike>[] = [];
    const shares: QueryDeepPartialEntity<PostShare>[] = [];
    const comments: QueryDeepPartialEntity<Comment>[] = [];
    posts.forEach((_, post) => {
      const postId = seedId('post', post);
      // Quantidades variadas, para a aba "Populares" ter o que ordenar.
      for (let user = 0; user < (post * 5) % (users.length + 1); user++) {
        likes.push({ postId, userId: userId(user) });
      }
      for (let share = 0; share < (post * 3) % 4; share++) {
        shares.push({
          id: seedId('share', post * 10 + share),
          postId,
          userId: userId(post + share),
        });
      }
      conversations.slice(0, post % 5).forEach((conversation, index) => {
        const base = post * 100 + index * 10;
        const createdAt = hoursAgo(post * 7 - 1);
        comments.push({
          id: seedId('comment', base),
          postId,
          authorId: userId(post + index + 1),
          parentId: null,
          text: conversation.text,
          createdAt: new Date(createdAt.getTime() + index * 60_000),
        });
        conversation.replies.forEach((text, reply) => {
          comments.push({
            id: seedId('comment', base + reply + 1),
            postId,
            // O autor do post responde primeiro.
            authorId: userId(reply === 0 ? post : post + index + 1),
            parentId: seedId('comment', base),
            text,
            createdAt: new Date(
              createdAt.getTime() + index * 60_000 + (reply + 1) * 1000,
            ),
          });
        });
      });
    });

    await insertMissing(manager, PostLike, likes);
    await insertMissing(manager, PostShare, shares);
    await insertMissing(manager, Comment, comments);
  });
}
