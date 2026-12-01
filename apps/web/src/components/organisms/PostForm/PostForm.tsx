import { useRef } from 'react'
import {
  useValidatedForm,
  type FormErrors,
} from '../../../hooks/useValidatedForm.ts'
import { validateImage } from '../../../lib/image.ts'
import { Button } from '../../atoms/Button/Button.tsx'
import { Icon } from '../../atoms/Icon/Icon.tsx'
import { FormAlert } from '../../molecules/FormAlert/FormAlert.tsx'
import { FormField } from '../../molecules/FormField/FormField.tsx'
import { ImageField } from '../../molecules/ImageField/ImageField.tsx'
import { TagsField } from '../../molecules/TagsField/TagsField.tsx'

// Os mesmos limites da API.
const TITLE_MAX = 120
const DESCRIPTION_MAX = 2000
const CODE_MAX = 10_000
const MAX_TAGS = 5
const TAG_MAX = 30

export type PostDraft = {
  title: string
  description: string
  code: string | null
  tags: string[]
  image: File | null
}

type PostFormProps = {
  onSubmit: (draft: PostDraft) => Promise<void>
  onDiscard: () => void
}

function readTags(data: FormData) {
  // O texto ainda não confirmado com Enter também vale.
  const typed = [...data.getAll('tag'), ...String(data.get('tags')).split(',')]
  const tags = new Map<string, string>()
  for (const value of typed) {
    const tag = String(value).trim()
    if (tag && !tags.has(tag.toLowerCase())) tags.set(tag.toLowerCase(), tag)
  }
  return [...tags.values()]
}

function readDraft(data: FormData, image: File | null): PostDraft {
  const code = String(data.get('code'))
  return {
    image,
    title: String(data.get('title')).trim(),
    description: String(data.get('description')).trim(),
    tags: readTags(data),
    code: code.trim() ? code : null,
  }
}

function validate(data: FormData, imageFile: File | null) {
  const { image, title, description, tags, code } = readDraft(data, imageFile)
  const errors: FormErrors<
    'imageId' | 'title' | 'description' | 'tags' | 'code'
  > = {}

  const imageError = image ? validateImage(image) : undefined
  if (imageError) errors.imageId = imageError

  if (!title) errors.title = 'Informe o nome do projeto.'
  else if (title.length > TITLE_MAX)
    errors.title = `O nome deve ter no máximo ${TITLE_MAX} caracteres.`

  if (!description) errors.description = 'Informe a descrição.'
  else if (description.length > DESCRIPTION_MAX)
    errors.description = `A descrição deve ter no máximo ${DESCRIPTION_MAX} caracteres.`

  if (tags.length > MAX_TAGS) errors.tags = `Use no máximo ${MAX_TAGS} tags.`
  else if (tags.some((tag) => tag.length > TAG_MAX))
    errors.tags = `Cada tag deve ter no máximo ${TAG_MAX} caracteres.`

  if (code && code.length > CODE_MAX)
    errors.code = `O código deve ter no máximo ${CODE_MAX} caracteres.`

  return errors
}

export function PostForm({ onSubmit, onDiscard }: PostFormProps) {
  // O arquivo fica à parte do `FormData`, que o devolve vazio quando não há.
  const image = useRef<File | null>(null)
  const { errors, formError, pending, handleSubmit } = useValidatedForm({
    validate: (data) => validate(data, image.current),
    onValid: (data) => onSubmit(readDraft(data, image.current)),
  })

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="flex flex-col gap-6 md:rounded-lg md:bg-dark-gray md:p-4 lg:flex-row lg:items-start lg:p-8"
    >
      <div className="lg:w-1/2 lg:shrink-0">
        <ImageField
          name="imageId"
          label="Carregar imagem"
          error={errors.imageId}
          onChange={(file) => {
            image.current = file
          }}
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-10">
        <h1 className="text-2xl font-semibold">Novo projeto</h1>

        <div className="flex flex-col gap-6">
          <FormField
            label="Nome do projeto"
            name="title"
            required
            autoComplete="off"
            error={errors.title}
          />
          <FormField
            multiline
            label="Descrição"
            name="description"
            rows={6}
            autoComplete="off"
            required
            error={errors.description}
          />
          <TagsField
            label="Tags"
            name="tags"
            entryName="tag"
            error={errors.tags}
          />
          <FormField
            multiline
            monospace
            label="Código (opcional)"
            name="code"
            rows={6}
            spellCheck={false}
            autoCapitalize="none"
            error={errors.code}
          />
        </div>

        {formError && <FormAlert message={formError} />}

        <div className="flex flex-wrap gap-6 *:min-w-36 *:flex-1">
          <div>
            <Button variant="outline" onClick={onDiscard}>
              Descartar
              <Icon name="delete" size="sm" />
            </Button>
          </div>
          <div>
            <Button type="submit" aria-disabled={pending || undefined}>
              {pending ? 'Publicando…' : 'Publicar'}
              <Icon name="publish" size="sm" />
            </Button>
          </div>
        </div>
      </div>
    </form>
  )
}
