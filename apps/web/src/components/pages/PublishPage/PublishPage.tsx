import { useNavigate } from 'react-router'
import { uploadImage } from '../../../api/images.ts'
import { createPost } from '../../../api/posts.ts'
import { useAuth } from '../../../auth/useAuth.ts'
import { useAppMenu } from '../../../hooks/useAppMenu.tsx'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle.ts'
import { PostForm, type PostDraft } from '../../organisms/PostForm/PostForm.tsx'
import { AppTemplate } from '../../templates/AppTemplate/AppTemplate.tsx'

export function PublishPage() {
  useDocumentTitle('Publicar')
  const { menu, notice } = useAppMenu()
  const { withToken } = useAuth()
  const navigate = useNavigate()

  // Primeiro a imagem; o post leva o id dela.
  async function publish({ image, ...draft }: PostDraft) {
    const imageId = image
      ? (await withToken((token) => uploadImage(image, token))).id
      : null
    const post = await withToken((token) =>
      createPost({ ...draft, imageId }, token),
    )
    navigate(`/posts/${post.id}`)
  }

  return (
    <AppTemplate menu={menu} notice={notice}>
      <PostForm onSubmit={publish} onDiscard={() => navigate('/')} />
    </AppTemplate>
  )
}
