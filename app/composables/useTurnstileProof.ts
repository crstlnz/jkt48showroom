const STORAGE_KEY = 'cf_turnstile_proof'

interface StoredProof {
  token: string
  expiresAt: number
}

function readStoredProof(): StoredProof | null {
  if (!import.meta.client) return null
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as StoredProof
    if (!parsed?.token || typeof parsed.expiresAt !== 'number') return null
    if (Date.now() >= parsed.expiresAt) {
      sessionStorage.removeItem(STORAGE_KEY)
      return null
    }
    return parsed
  }
  catch {
    return null
  }
}

export function useTurnstileProof() {
  const proofToken = ref<string | null>(readStoredProof()?.token ?? null)
  const proofVersion = useState<number>('turnstileProofVersion', () => 0)
  const verifying = ref(false)

  function getProofHeader(): Record<string, string> {
    const current = readStoredProof()
    proofToken.value = current?.token ?? null
    return current ? { 'X-Turnstile-Proof': current.token } : {}
  }

  function hasValidProof(): boolean {
    return Boolean(readStoredProof()?.token)
  }

  function clearProof() {
    proofToken.value = null
    if (import.meta.client) {
      sessionStorage.removeItem(STORAGE_KEY)
    }
  }

  async function exchangeTurnstileToken(turnstileToken: string, action = 'recent') {
    verifying.value = true
    try {
      const res = await $apiFetch<{ ok: boolean, proof_token: string, expires_in: number }>('/api/turnstile/verify', {
        method: 'POST',
        body: { token: turnstileToken, action },
      })
      if (res?.proof_token) {
        const expiresAt = Date.now() + Math.max(0, (res.expires_in ?? 1800) - 30) * 1000
        proofToken.value = res.proof_token
        if (import.meta.client) {
          sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
            token: res.proof_token,
            expiresAt,
          } satisfies StoredProof))
        }
        proofVersion.value += 1
        return res.proof_token
      }
      return null
    }
    finally {
      verifying.value = false
    }
  }

  return {
    proofToken: readonly(proofToken),
    proofVersion: readonly(proofVersion),
    verifying: readonly(verifying),
    hasValidProof,
    getProofHeader,
    exchangeTurnstileToken,
    clearProof,
  }
}
