import type { FetchError } from 'ofetch'
import { useSettings } from '~/store/settings'
import setRefreshToken, { clearToken, getAccessToken, hasAuthTokens, setAccessToken } from '~/utils/token'

let authCheckPromise: Promise<void> | null = null

export function useAuth() {
  const nuxtApp = tryUseNuxtApp()
  const payload = nuxtApp?.payload
  const data = useState<ShowroomLogin.User | null>('authUser', () => import.meta.client ? payload?.data?.auth?.user || null : null)
  const pending = useState('authPending', () => true)
  const error = useState('authError', () => import.meta.client ? (payload?.data?.auth?.error ? new Error(payload?.data?.auth?.error) : null) : null)

  if (import.meta.server && payload) {
    nuxtApp.payload.data.auth = {
      user: null,
      pending: false,
      error: null,
    }
  }
  else {
    const { applyAccessToken } = useSettings()
    applyAccessToken(getAccessToken() ?? null)
  }

  const status = computed<StatusLogin>(() => {
    if (pending.value) return 'loading'
    if (!data.value || error.value) return 'unauthenticated'
    return 'authenticated'
  })

  const authenticated = computed(() => status.value === 'authenticated')

  async function checkAuthOnClient() {
    if (import.meta.server) return
    if (authenticated.value) return
    if (authCheckPromise) return await authCheckPromise

    authCheckPromise = (async () => {
      pending.value = true
      error.value = null
      try {
        if (payload?.data?.auth?.user) {
          data.value = payload.data.auth.user
        }
        else if (!hasAuthTokens()) {
          data.value = null
        }
        else {
          data.value = await $apiFetch<ShowroomLogin.User>('/api/user')
        }
      }
      catch (e: unknown) {
        const statusCode = (e as FetchError)?.statusCode ?? (e as FetchError)?.response?.status
        if (statusCode === 401) {
          data.value = null
          clearToken()
          useSettings().applyAccessToken(null)
        }
        else {
          error.value = e as Error
        }
      }
      finally {
        pending.value = false
        authCheckPromise = null
      }
    })()

    return await authCheckPromise
  }

  async function checkAuth() {
    if (import.meta.server) {
      return
    }
    await checkAuthOnClient()
  }

  async function signIn(body: URLSearchParams) {
    if (import.meta.server) throw new Error('No ssr login!')
    try {
      const token = await $apiFetch<{ access_token: string, refresh_token: string, user?: ShowroomLogin.User }>('/api/auth/login', {
        body,
        method: 'POST',
        credentials: 'include',
      })
      setAccessToken(token.access_token)
      setRefreshToken(token.refresh_token)
      if (token.user) {
        data.value = token.user
        error.value = null
        pending.value = false
        return
      }
    }
    catch (e) {
      console.error(e)
      throw e
    }
    await checkAuth()
  }

  async function signOut() {
    try {
      await $apiFetch<ShowroomLogin.User>('/api/auth/logout', {
        method: 'POST',
      })
    }
    finally {
      clearToken()
      useSettings().applyAccessToken(null)
      data.value = null
      error.value = null
      pending.value = false
    }
  }
  return { signIn, signOut, user: data, status, checkAuth, authenticated }
}
