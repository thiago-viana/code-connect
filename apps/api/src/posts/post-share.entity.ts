import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { User } from '../users/user.entity.js';
import { Post } from './post.entity.js';

@Entity({ name: 'post_shares' })
export class PostShare {
  @PrimaryGeneratedColumn('uuid', {
    primaryKeyConstraintName: 'post_shares_pkey',
  })
  id: string;

  @Index('post_shares_post_id_idx')
  @Column({ name: 'post_id', type: 'uuid' })
  postId: string;

  @ManyToOne(() => Post, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({
    name: 'post_id',
    foreignKeyConstraintName: 'post_shares_post_id_fkey',
  })
  post?: Relation<Post>;

  /** `null` quando quem compartilhou é um visitante. */
  @Index('post_shares_user_id_idx')
  @Column({ name: 'user_id', type: 'uuid', nullable: true })
  userId: string | null;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({
    name: 'user_id',
    foreignKeyConstraintName: 'post_shares_user_id_fkey',
  })
  user?: Relation<User>;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
