import { useOnLives } from '~/store/onLives'
import { useSettings } from '~/store/settings'
import { createGtagEvent } from '~/utils/gtag'
import { AUTH_STORAGE_KEYS, getAccessToken, hasAuthTokens } from '~/utils/token'

export default defineNuxtPlugin(() => {
  const route = useRoute()
  const { checkAuth, authenticated, user } = useAuth()
  const { hydrateApiKey, hydrateSignatureSecret, applyAccessToken } = useSettings()
  hydrateApiKey()
  hydrateSignatureSecret()
  const onLives = useOnLives()

  // Sync login/logout/token rotation across browser tabs
  window.addEventListener('storage', (event) => {
    if (event.key !== AUTH_STORAGE_KEYS.accessTokenKey && event.key !== AUTH_STORAGE_KEYS.refreshTokenKey) {
      return
    }
    applyAccessToken(getAccessToken() ?? null)
    if (!hasAuthTokens()) {
      user.value = null
    }
    else if (!authenticated.value) {
      void checkAuth()
    }
  })

  // Retry auth check if a previous transient error (e.g. 503/offline) occurred while tokens exist
  window.addEventListener('online', () => {
    if (!authenticated.value && hasAuthTokens()) {
      void checkAuth()
    }
  })

  function pathView(path: string) {
    onLives.requestPageView(route.path)
    createGtagEvent('path_view', {
      path,
      authenticated: authenticated.value,
    })
  }

  pathView(route.path)

  watch(() => route.fullPath, pathView)

  const isOnline = useOnline()
  watch(isOnline, (online) => {
    if (!online) {
      if (route.path !== '/offline') {
        navigateTo('/offline')
      }
      return
    }

    if (route.path === '/offline') {
      navigateTo('/')
    }
  }, {
    immediate: true,
  })

  checkAuth().finally(() => {
    onLives.init()
  })
})
