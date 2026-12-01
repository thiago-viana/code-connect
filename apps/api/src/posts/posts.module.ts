import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Comment } from '../comments/comment.entity.js';
import { CommentsController } from '../comments/comments.controller.js';
import { CommentsRepository } from '../comments/comments.repository.js';
import { PostCommentsController } from '../comments/post-comments.controller.js';
import { ImagesModule } from '../images/images.module.js';
import { PostLike } from './post-like.entity.js';
import { PostLikesController } from './post-likes.controller.js';
import { PostShare } from './post-share.entity.js';
import { PostSharesController } from './post-shares.controller.js';
import { Post } from './post.entity.js';
import { PostsController } from './posts.controller.js';
import { PostsRepository } from './posts.repository.js';
import { TagsController } from './tags.controller.js';

// Posts e o que vive dentro deles: curtidas, compartilhamentos, comentários.
@Module({
  imports: [
    TypeOrmModule.forFeature([Post, PostLike, PostShare, Comment]),
    ImagesModule,
  ],
  controllers: [
    PostsController,
    PostLikesController,
    PostSharesController,
    PostCommentsController,
    CommentsController,
    TagsController,
  ],
  providers: [PostsRepository, CommentsRepository],
})
export class PostsModule {}
