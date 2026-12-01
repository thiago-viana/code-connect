import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
  Unique,
} from 'typeorm';
import { Image } from '../images/image.entity.js';
import { User } from '../users/user.entity.js';

export const POST_IMAGE_UNIQUE_CONSTRAINT = 'posts_image_id_key';

// A função é criada pela migration `AddPostsSearch`.
const SEARCH_VECTOR_EXPRESSION =
  'posts_search_vector(title, description, tags, code)';

@Entity({ name: 'posts' })
@Unique(POST_IMAGE_UNIQUE_CONSTRAINT, ['imageId'])
@Index('posts_created_at_idx', ['createdAt', 'id'])
export class Post {
  @PrimaryGeneratedColumn('uuid', { primaryKeyConstraintName: 'posts_pkey' })
  id: string;

  @Index('posts_author_id_idx')
  @Column({ name: 'author_id', type: 'uuid' })
  authorId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({
    name: 'author_id',
    foreignKeyConstraintName: 'posts_author_id_fkey',
  })
  author?: Relation<User>;

  @Column({ type: 'text' })
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text', nullable: true })
  code: string | null;

  @Column({ type: 'text', array: true, default: () => "'{}'" })
  tags: string[];

  @Column({ name: 'image_id', type: 'uuid', nullable: true })
  imageId: string | null;

  @ManyToOne(() => Image, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({
    name: 'image_id',
    foreignKeyConstraintName: 'posts_image_id_fkey',
  })
  image?: Relation<Image>;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  // Mantida pelo banco, para a busca full text. O índice GIN é criado na
  // migration, porque o TypeORM não descreve o tipo do índice aqui.
  @Index('posts_search_vector_idx', { synchronize: false })
  @Column({
    name: 'search_vector',
    type: 'tsvector',
    generatedType: 'STORED',
    asExpression: SEARCH_VECTOR_EXPRESSION,
    select: false,
    insert: false,
    update: false,
    nullable: true,
  })
  searchVector?: string;
}
