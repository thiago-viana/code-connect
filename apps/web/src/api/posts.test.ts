import { mockApi, pageOf, post } from '../test/api.ts'
import { listPosts, postImageUrl, unlikePost } from './posts.ts'

describe('api/posts', () => {
  it('manda cada termo, a ordem, a página e o token', async () => {
    const fetchMock = mockApi({ 'GET /v1/posts': { body: pageOf([post]) } })

    await listPosts({ terms: ['a b', 'c&d'], sort: '-likes', page: 2 }, 'abc')

    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe(
      'http://localhost:3000/v1/posts?q=a+b&q=c%26d&sort=-likes&page=2',
    )
    expect(init?.headers).toEqual({ Authorization: 'Bearer abc' })
  })

  it('desfaz a curtida com DELETE', async () => {
    const fetchMock = mockApi({
      [`DELETE /v1/posts/${post.id}/likes/me`]: { status: 204 },
    })

    await unlikePost(post.id, 'abc')

    expect(fetchMock).toHaveBeenCalledOnce()
  })

  it('usa a imagem do post ou a padrão', () => {
    expect(postImageUrl(post)).toBe('/post-placeholder.webp')
    expect(
      postImageUrl({ ...post, _links: { image: { href: '/v1/images/1' } } }),
    ).toBe('http://localhost:3000/v1/images/1')
  })
})
