import { defu } from 'defu'
import { useApiFetchShared } from '~/utils/apiFetchShared'

type UseApiFetchOptions<T> = NonNullable<Parameters<typeof useFetch<T>>[1]> & {
  useApiKey?: boolean
  useSignature?: boolean
}

export function useApiFetch<T>(url: Parameters<typeof useFetch<T>>[0], options: UseApiFetchOptions<T> = {}) {
  const { useApiKey = false, useSignature = false, onResponse, onRequest, ...fetchOptions } = options
  const { applyRequestHeaders, baseURL, handleResponse } = useApiFetchShared({ includeApiKey: useApiKey, useSignature })

  const defaults: NonNullable<typeof fetchOptions> = {
    baseURL,
    key: typeof url === 'string' ? url : 'api-fetch',
    server: true,
    lazy: true,
    credentials: 'include',
    onResponse(ctx) {
      handleResponse(ctx.response, true)
      if (Array.isArray(onResponse)) {
        for (const fn of onResponse) fn(ctx)
      }
      else if (typeof onResponse === 'function') {
        onResponse(ctx)
      }
    },
    async onRequest(ctx) {
      await applyRequestHeaders(ctx.options)
      if (Array.isArray(onRequest)) {
        for (const fn of onRequest) await fn(ctx)
      }
      else if (typeof onRequest === 'function') {
        await onRequest(ctx)
      }
    },
  }

  // for nice deep defaults, please use unjs/defu
  const params = defu(fetchOptions, defaults)

  return useFetch(url, params)
}
