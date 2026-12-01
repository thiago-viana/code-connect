import { Link } from 'react-router'
import { postImageUrl, type Post } from '../../../api/posts.ts'
import { Tag } from '../../atoms/Tag/Tag.tsx'
import { AuthorBadge } from '../../molecules/AuthorBadge/AuthorBadge.tsx'
import { PostAction } from '../../molecules/PostAction/PostAction.tsx'

// No feed, a descrição é um resumo: o texto todo está a um clique, no detalhe.
// O corte é no texto, e não por CSS, para não esconder nada ao ampliar a fonte.
const EXCERPT_LENGTH = 160

function excerpt(text: string) {
  if (text.length <= EXCERPT_LENGTH) return text
  const cut = text.slice(0, EXCERPT_LENGTH)
  const lastSpace = cut.lastIndexOf(' ')
  const end = lastSpace > EXCERPT_LENGTH / 2 ? lastSpace : EXCERPT_LENGTH
  return `${text.slice(0, end).trimEnd()}…`
}

const variants = {
  // No feed, o título leva ao detalhe e os cartões têm a mesma altura.
  feed: {
    card: 'min-h-134 md:min-h-122.5',
    frame: 'h-60 p-6',
    image: { width: 438, height: 192 },
    title: 'text-lg',
    description: '',
  },
  details: {
    card: '',
    frame: 'h-60 px-4 py-6 md:h-92',
    image: { width: 961, height: 320 },
    title: 'text-xl',
    description: 'whitespace-pre-line',
  },
}

type PostCardProps = {
  post: Post
  variant?: keyof typeof variants
  /** Retorno de uma ação, como "Link copiado.". */
  notice?: string
  /** A primeira imagem da tela não espera a rolagem. */
  priority?: boolean
  onLike: (post: Post) => void
  onShare: (post: Post) => void
}

export function PostCard({
  post,
  variant = 'feed',
  notice,
  priority,
  onLike,
  onShare,
}: PostCardProps) {
  const styles = variants[variant]
  const path = `/posts/${post.id}`
  const Title = variant === 'feed' ? 'h2' : 'h1'

  return (
    <article
      className={`flex h-full flex-col overflow-hidden rounded-lg bg-dark-gray ${styles.card}`}
    >
      <div className={`bg-medium-gray ${styles.frame}`}>
        <img
          src={postImageUrl(post)}
          {...styles.image}
          // O título, ao lado, já identifica o projeto.
          alt=""
          loading={priority ? 'eager' : 'lazy'}
          className="size-full rounded-lg object-cover shadow-editor"
        />
      </div>

      <div className="flex flex-1 flex-col gap-4 p-4">
        <div className="flex flex-col gap-2 text-light-gray">
          <Title className={`font-semibold ${styles.title}`}>
            {variant === 'feed' ? (
              <Link
                to={path}
                className="rounded-sm outline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-highlight"
              >
                {post.title}
              </Link>
            ) : (
              post.title
            )}
          </Title>
          <p className={`text-base ${styles.description}`}>
            {variant === 'feed' ? excerpt(post.description) : post.description}
          </p>
        </div>

        {post.tags.length > 0 && (
          <ul aria-label="Tags" className="flex flex-wrap gap-2.5">
            {post.tags.map((tag) => (
              <li key={tag}>
                <Tag label={tag} />
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-4">
          <div className="flex gap-4">
            <PostAction
              icon="code"
              label="Curtir"
              count={post.likesCount}
              pressed={post.likedByMe}
              onClick={() => onLike(post)}
            />
            <PostAction
              icon="share"
              label="Compartilhar"
              count={post.sharesCount}
              onClick={() => onShare(post)}
            />
            <PostAction
              icon="chat"
              label="Comentários"
              count={post.commentsCount}
              to={`${path}#comentarios`}
            />
          </div>
          <AuthorBadge name={post.author.name} />
        </div>

        {/* Sempre presente, para o leitor de tela anunciar o que entrar. */}
        <p role="status" className="text-base text-offwhite empty:-mt-4">
          {notice}
        </p>
      </div>
    </article>
  )
}
