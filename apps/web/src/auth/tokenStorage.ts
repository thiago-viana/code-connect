// "Lembrar-me" marcado guarda o token no `localStorage`; desmarcado, no
// `sessionStorage`, que termina com a aba. O armazenamento pode estar
// bloqueado pelo navegador: nesse caso a sessão só dura até recarregar.
const KEY = 'code-connect.token'

const storages = () => [() => localStorage, () => sessionStorage]

function safely<T>(action: () => T): T | null {
  try {
    return action()
  } catch {
    return null
  }
}

export const tokenStorage = {
  read(): string | null {
    for (const storage of storages()) {
      const token = safely(() => storage().getItem(KEY))
      if (token) return token
    }
    return null
  },

  save(token: string, remember: boolean) {
    this.clear()
    safely(() =>
      (remember ? localStorage : sessionStorage).setItem(KEY, token),
    )
  },

  clear() {
    for (const storage of storages()) {
      safely(() => storage().removeItem(KEY))
    }
  },
}
