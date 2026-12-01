import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router'

/** Leva ao login e, depois dele, de volta à página atual. */
export function useRequireLogin() {
  const navigate = useNavigate()
  const { pathname, search } = useLocation()

  return useCallback(() => {
    navigate('/login', { state: { from: pathname + search } })
  }, [navigate, pathname, search])
}
