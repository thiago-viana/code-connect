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
import { Post } from '../posts/post.entity.js';
import { User } from '../users/user.entity.js';

@Entity({ name: 'comments' })
@Index('comments_post_id_idx', ['postId', 'createdAt'])
export class Comment {
  @PrimaryGeneratedColumn('uuid', {
    primaryKeyConstraintName: 'comments_pkey',
  })
  id: string;

  @Column({ name: 'post_id', type: 'uuid' })
  postId: string;

  @ManyToOne(() => Post, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({
    name: 'post_id',
    foreignKeyConstraintName: 'comments_post_id_fkey',
  })
  post?: Relation<Post>;

  @Index('comments_author_id_idx')
  @Column({ name: 'author_id', type: 'uuid' })
  authorId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({
    name: 'author_id',
    foreignKeyConstraintName: 'comments_author_id_fkey',
  })
  author?: Relation<User>;

  /** `null` nos comentários de primeiro nível; respostas não têm respostas. */
  @Index('comments_parent_id_idx')
  @Column({ name: 'parent_id', type: 'uuid', nullable: true })
  parentId: string | null;

  @ManyToOne(() => Comment, { onDelete: 'CASCADE', nullable: true })
  @JoinColumn({
    name: 'parent_id',
    foreignKeyConstraintName: 'comments_parent_id_fkey',
  })
  parent?: Relation<Comment>;

  @Column({ type: 'text' })
  text: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
