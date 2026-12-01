import { mockApi, pageOf } from '../test/api.ts'
import { listTags } from './tags.ts'

describe('listTags', () => {
  it('pede a quantidade informada', async () => {
    const fetchMock = mockApi({ 'GET /v1/tags': { body: pageOf([]) } })

    await listTags(6)

    expect(fetchMock.mock.calls[0][0]).toContain('/v1/tags?limit=6')
  })
})
