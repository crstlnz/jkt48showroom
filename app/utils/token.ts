import { useSettings } from '~/store/settings'

const refreshTokenKey = '_xr'
const accessTokenKey = '_xx'
const showroomTokenKey = '_xsr'

export const AUTH_STORAGE_KEYS = {
  accessTokenKey,
  refreshTokenKey,
  showroomTokenKey,
} as const

export interface SentAuthTokens {
  accessToken: string | null
  refreshToken: string | null
}

export function applyAuthData(key: string, token?: string | null) {
  if (import.meta.client) {
    if (token != null) {
      if (token === '') {
        localStorage.removeItem(key)
        return null
      }
      else {
        localStorage.setItem(key, token)
        return token
      }
    }
  }
  return null
}

export function getHeadersToken() {
  const accessToken = import.meta.client ? (getAccessToken() ?? useSettings().accessToken) : useSettings().accessToken
  const headers: HeadersInit = {}
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`
  }

  const refreshToken = getRefreshToken()
  const showroomToken = getShowroomToken()
  if (refreshToken) headers['X-Refresh-Token'] = refreshToken
  if (showroomToken) headers['X-SR-Token'] = showroomToken
  return headers
}

export function getCurrentSentAuthTokens(): SentAuthTokens {
  if (!import.meta.client) {
    return { accessToken: null, refreshToken: null }
  }
  return {
    accessToken: getAccessToken(),
    refreshToken: getRefreshToken(),
  }
}

export default function setRefreshToken(token?: string | null) {
  applyAuthData(refreshTokenKey, token)
}

export function getRefreshToken() {
  if (import.meta.client) return localStorage.getItem(refreshTokenKey)
  return null
}

export function getAccessToken() {
  if (import.meta.client) return localStorage.getItem(accessTokenKey)
  return null
}

export function getShowroomToken() {
  if (import.meta.client) {
    return localStorage.getItem(showroomTokenKey)
  }
  return null
}

export function setAccessToken(token?: string | null) {
  const data = applyAuthData(accessTokenKey, token)
  if (token !== undefined) {
    useSettings().applyAccessToken(data)
  }
}

export function hasAuthTokens() {
  if (import.meta.client) {
    return Boolean(getAccessToken() || getRefreshToken())
  }
  return false
}

export function setShowroomToken(token?: string | null) {
  applyAuthData(showroomTokenKey, token)
}

export function applyHeaderToken(
  headers: Headers,
  applyAccessToken?: (token: string | null) => void,
  sentTokens?: SentAuthTokens,
  onAuthCleared?: () => void,
) {
  const rawRefreshToken = headers.get('X-Refresh-Token')
  const rawAccessToken = headers.get('X-Access-Token')
  const rawShowroomToken = headers.get('X-SR-Token')

  const currentRefresh = getRefreshToken()
  const currentAccess = getAccessToken()

  let clearedAuth = false

  if (rawRefreshToken !== null) {
    if (rawRefreshToken === '') {
      // Only clear if localStorage still holds the same refresh token that was sent on this request
      if (!sentTokens || currentRefresh === sentTokens.refreshToken) {
        setRefreshToken('')
        clearedAuth = true
      }
    }
    else if (!sentTokens || currentRefresh === sentTokens.refreshToken || currentRefresh === null) {
      setRefreshToken(rawRefreshToken)
    }
  }

  if (rawAccessToken !== null) {
    if (rawAccessToken === '') {
      if (!sentTokens || currentAccess === sentTokens.accessToken) {
        const accessToken = applyAuthData(accessTokenKey, '')
        applyAccessToken?.(accessToken)
        clearedAuth = true
      }
    }
    else if (!sentTokens || currentAccess === sentTokens.accessToken || currentAccess === null) {
      const accessToken = applyAuthData(accessTokenKey, rawAccessToken)
      applyAccessToken?.(accessToken)
    }
  }

  if (rawShowroomToken !== null) {
    setShowroomToken(rawShowroomToken)
  }

  if (clearedAuth && !hasAuthTokens()) {
    onAuthCleared?.()
  }
}

export function clearToken() {
  if (import.meta.client) {
    localStorage.removeItem(showroomTokenKey)
    localStorage.removeItem(refreshTokenKey)
    localStorage.removeItem(accessTokenKey)
  }
}
