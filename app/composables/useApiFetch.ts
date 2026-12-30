import type { AsyncData, NuxtError, UseFetchOptions } from 'nuxt/app'
import { defu } from 'defu'
import { useApiFetchShared } from '~/utils/apiFetchShared'

type UseApiFetchOptions<T> = UseFetchOptions<T> & {
  useApiKey?: boolean
  useSignature?: boolean
}

export function useApiFetch<T>(url: string | Ref<string> | (() => string), options: UseApiFetchOptions<T> = {}): AsyncData<T | undefined, NuxtError | undefined> {
  const { useApiKey = false, useSignature = false, onResponse, onRequest, ...fetchOptions } = options
  const { applyRequestHeaders, baseURL, handleResponse } = useApiFetchShared({ includeApiKey: useApiKey, useSignature })

  const defaults: UseFetchOptions<T> = {
    baseURL,
    key: typeof url === 'string'
      ? url
      : 'api-fetch',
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
  const params = defu(fetchOptions, defaults) as UseFetchOptions<any>

  return useFetch(url, params) as AsyncData<T | undefined, NuxtError | undefined>
}
