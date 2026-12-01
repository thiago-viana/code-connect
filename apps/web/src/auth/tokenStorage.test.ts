import { tokenStorage } from './tokenStorage.ts'

const KEY = 'code-connect.token'

describe('tokenStorage', () => {
  it('com "Lembrar-me", guarda no localStorage', () => {
    tokenStorage.save('abc', true)

    expect(localStorage.getItem(KEY)).toBe('abc')
    expect(sessionStorage.getItem(KEY)).toBeNull()
    expect(tokenStorage.read()).toBe('abc')
  })

  it('sem "Lembrar-me", guarda só na sessão e apaga o anterior', () => {
    tokenStorage.save('antigo', true)
    tokenStorage.save('novo', false)

    expect(localStorage.getItem(KEY)).toBeNull()
    expect(sessionStorage.getItem(KEY)).toBe('novo')
    expect(tokenStorage.read()).toBe('novo')
  })

  it('apaga o token dos dois armazenamentos', () => {
    localStorage.setItem(KEY, 'a')
    sessionStorage.setItem(KEY, 'b')

    tokenStorage.clear()

    expect(tokenStorage.read()).toBeNull()
  })

  it('não quebra com o armazenamento bloqueado', () => {
    const blocked = () => {
      throw new DOMException('bloqueado', 'SecurityError')
    }
    const storage = { getItem: blocked, setItem: blocked, removeItem: blocked }
    vi.stubGlobal('localStorage', storage)
    vi.stubGlobal('sessionStorage', storage)

    expect(() => tokenStorage.save('abc', true)).not.toThrow()
    expect(tokenStorage.read()).toBeNull()
    vi.unstubAllGlobals()
  })
})
