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
import { User } from '../users/user.entity.js';

@Entity({ name: 'images' })
@Unique('images_key_key', ['key'])
export class Image {
  @PrimaryGeneratedColumn('uuid', { primaryKeyConstraintName: 'images_pkey' })
  id: string;

  @Index('images_owner_id_idx')
  @Column({ name: 'owner_id', type: 'uuid' })
  ownerId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({
    name: 'owner_id',
    foreignKeyConstraintName: 'images_owner_id_fkey',
  })
  owner?: Relation<User>;

  /** Caminho do arquivo no armazenamento. */
  @Column({ type: 'text' })
  key: string;

  @Column({ name: 'content_type', type: 'text' })
  contentType: string;

  @Column({ type: 'integer' })
  size: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
