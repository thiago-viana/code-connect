import {
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  type Relation,
} from 'typeorm';
import { User } from '../users/user.entity.js';
import { Post } from './post.entity.js';

export const POST_LIKE_PRIMARY_KEY = 'post_likes_pkey';

// A chave primária composta impede curtir o mesmo post duas vezes.
@Entity({ name: 'post_likes' })
export class PostLike {
  @PrimaryColumn({
    name: 'post_id',
    type: 'uuid',
    primaryKeyConstraintName: POST_LIKE_PRIMARY_KEY,
  })
  postId: string;

  @Index('post_likes_user_id_idx')
  @PrimaryColumn({
    name: 'user_id',
    type: 'uuid',
    primaryKeyConstraintName: POST_LIKE_PRIMARY_KEY,
  })
  userId: string;

  @ManyToOne(() => Post, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({
    name: 'post_id',
    foreignKeyConstraintName: 'post_likes_post_id_fkey',
  })
  post?: Relation<Post>;

  @ManyToOne(() => User, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({
    name: 'user_id',
    foreignKeyConstraintName: 'post_likes_user_id_fkey',
  })
  user?: Relation<User>;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
