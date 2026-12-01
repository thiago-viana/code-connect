import { useLocation } from 'react-router'

export function CurrentPath() {
  return <p data-testid="path">{useLocation().pathname}</p>
}
