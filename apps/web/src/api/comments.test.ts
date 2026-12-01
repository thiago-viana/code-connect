import { comment, mockApi, pageOf, post } from '../test/api.ts'
import { createComment, listComments, listReplies } from './comments.ts'

const path = `/v1/posts/${post.id}/comments`

describe('api/comments', () => {
  it('lista os comentários e as respostas', async () => {
    const fetchMock = mockApi({ [`GET ${path}`]: { body: pageOf([comment]) } })

    await listComments(post.id, 2)
    await listReplies(post.id, comment.id, 1)

    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      `http://localhost:3000${path}?page=2`,
      `http://localhost:3000${path}?parentId=${comment.id}&page=1&limit=50`,
    ])
  })

  it('comenta com o token', async () => {
    const fetchMock = mockApi({
      [`POST ${path}`]: { status: 201, body: comment },
    })

    await createComment(post.id, { text: 'oi', parentId: null }, 'abc')

    expect(fetchMock.mock.calls[0][1]).toMatchObject({
      body: '{"text":"oi","parentId":null}',
      headers: { Authorization: 'Bearer abc' },
    })
  })
})
