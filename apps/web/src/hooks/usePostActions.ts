import { useRef, useState } from 'react'
import { ApiError } from '../api/client.ts'
import { likePost, sharePost, unlikePost, type Post } from '../api/posts.ts'
import { useAuth } from '../auth/useAuth.ts'
import { errorMessage } from './usePagedList.ts'
import { useRequireLogin } from './useRequireLogin.ts'
import { useViewer } from './useViewer.ts'

type UpdatePost = (id: string, update: (post: Post) => Post) => void

export type PostNotice = { postId: string; message: string }

/** Curtir e compartilhar, no feed e no detalhe. */
export function usePostActions(updatePost: UpdatePost) {
  const { withToken } = useAuth()
  const { user } = useViewer()
  const requireLogin = useRequireLogin()
  const [notice, setNotice] = useState<PostNotice>()
  // Posts com uma curtida em andamento.
  const pending = useRef(new Set<string>())

  function setLiked(id: string, liked: boolean) {
    updatePost(id, (post) =>
      post.likedByMe === liked
        ? post
        : {
            ...post,
            likedByMe: liked,
            likesCount: post.likesCount + (liked ? 1 : -1),
          },
    )
  }

  async function toggleLike({ id, likedByMe }: Post) {
    if (!user) return requireLogin()
    if (pending.current.has(id)) return
    pending.current.add(id)
    setNotice(undefined)
    // A tela muda na hora e volta atrás se a API recusar.
    setLiked(id, !likedByMe)
    try {
      if (likedByMe) {
        await withToken((token) => unlikePost(id, token))
      } else {
        const { likesCount } = await withToken((token) => likePost(id, token))
        updatePost(id, (post) => ({ ...post, likesCount }))
      }
    } catch (error) {
      const status = error instanceof ApiError ? error.status : undefined
      // Já estava curtido: é o resultado que se queria.
      if (status === 409) return
      setLiked(id, likedByMe)
      if (status === 401) requireLogin()
      else setNotice({ postId: id, message: errorMessage(error) })
    } finally {
      pending.current.delete(id)
    }
  }

  async function share({ id, title }: Post) {
    setNotice(undefined)
    const url = `${window.location.origin}/posts/${id}`
    try {
      if (navigator.share) {
        await navigator.share({ title, url })
      } else {
        await navigator.clipboard.writeText(url)
        setNotice({ postId: id, message: 'Link copiado.' })
      }
    } catch (error) {
      // Fechar a janela de compartilhamento não é um erro.
      if ((error as Error | undefined)?.name === 'AbortError') return
      setNotice({
        postId: id,
        message: `Não foi possível compartilhar. Copie o endereço: ${url}`,
      })
      return
    }
    try {
      const { sharesCount } = await withToken(
        (token) => sharePost(id, token),
        { anonymousFallback: true },
      )
      updatePost(id, (post) => ({ ...post, sharesCount }))
    } catch {
      // O link já foi compartilhado: só a contagem ficou para trás.
    }
  }

  return { notice, toggleLike, share }
}
