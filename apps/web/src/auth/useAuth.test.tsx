import { renderHook } from '@testing-library/react'
import { useAuth } from './useAuth.ts'

describe('useAuth', () => {
  it('exige o AuthProvider', () => {
    const silence = vi.spyOn(console, 'error').mockImplementation(() => {})

    expect(() => renderHook(() => useAuth())).toThrow(/AuthProvider/)
    silence.mockRestore()
  })
})
