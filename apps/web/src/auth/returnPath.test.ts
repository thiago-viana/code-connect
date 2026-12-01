import { returnPath } from './returnPath.ts'

describe('returnPath', () => {
  it('aceita um caminho interno', () => {
    expect(returnPath({ from: '/posts/1?a=b' })).toBe('/posts/1?a=b')
  })

  it.each([
    null,
    {},
    { from: 1 },
    { from: 'https://exemplo.com' },
    { from: '//exemplo.com' },
    { from: '/\\exemplo.com' },
  ])('volta ao início para %o', (state) => {
    expect(returnPath(state)).toBe('/')
  })
})
