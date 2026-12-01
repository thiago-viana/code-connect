import { Comment } from '../comments/comment.entity.js';
import { Image } from '../images/image.entity.js';
import { PostLike } from '../posts/post-like.entity.js';
import { PostShare } from '../posts/post-share.entity.js';
import { Post } from '../posts/post.entity.js';
import { User } from '../users/user.entity.js';

// Usada pela CLI de migrations e pelo seed. A aplicação carrega as entidades
// registradas em cada módulo (`autoLoadEntities`).
export const entities = [User, Image, Post, PostLike, PostShare, Comment];
