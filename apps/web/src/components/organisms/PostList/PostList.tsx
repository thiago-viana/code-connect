import type { Post } from '../../../api/posts.ts'
import type { PostNotice } from '../../../hooks/usePostActions.ts'
import { Button } from '../../atoms/Button/Button.tsx'
import { PostCard } from '../PostCard/PostCard.tsx'

type PostListProps = {
  posts: Post[]
  notice?: PostNotice
  hasMore: boolean
  loadingMore: boolean
  onLoadMore: () => void
  onLike: (post: Post) => void
  onShare: (post: Post) => void
}

export function PostList({
  posts,
  notice,
  hasMore,
  loadingMore,
  onLoadMore,
  onLike,
  onShare,
}: PostListProps) {
  return (
    <div className="flex flex-col items-center gap-8">
      <ul className="grid w-full grid-cols-1 gap-6 lg:grid-cols-2">
        {posts.map((post, index) => (
          <li key={post.id} className="min-w-0">
            <PostCard
              post={post}
              priority={index < 2}
              notice={notice?.postId === post.id ? notice.message : undefined}
              onLike={onLike}
              onShare={onShare}
            />
          </li>
        ))}
      </ul>
      {hasMore && (
        <div className="w-full max-w-xs">
          <Button
            variant="outline"
            onClick={onLoadMore}
            aria-disabled={loadingMore || undefined}
          >
            {loadingMore ? 'Carregando…' : 'Carregar mais'}
          </Button>
        </div>
      )}
    </div>
  )
}
