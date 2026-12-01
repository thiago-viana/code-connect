/**
 * Para onde ir depois do login. Vem só do `state` da navegação, nunca da URL, e
 * aceita apenas caminhos internos.
 */
export function returnPath(state: unknown) {
  const from = (state as { from?: unknown } | null)?.from
  const internal =
    typeof from === 'string' && from.startsWith('/') && !/^\/[/\\]/.test(from)
  return internal ? from : '/'
}
