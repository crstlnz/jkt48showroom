<script lang="ts" setup>
import { useSettings } from '~/store/settings'

const settings = useSettings()
const { proofVersion } = useTurnstileProof()
const { data, pending, error, refresh, tryRefresh, date } = useCachedFetch<IApiRecents>('/api/recent', {
  params: {
    group: settings.group,
    type: 'all',
  },
  expireIn: 600000,
})

const needsTurnstile = computed(() => {
  const statusCode = (error.value as any)?.statusCode ?? (error.value as any)?.response?.status
  return statusCode === 403
})

watch(proofVersion, () => {
  if (!data.value?.recents?.length) {
    refresh()
  }
})

const { onFocus } = useUserFocus({
  time: 30000,
  idleTime: 30000,
})

onFocus(() => {
  tryRefresh()
})

const { locale } = useI18n()
</script>

<template>
  <HomeContainer
    :title="$t('page.title.recent')"
    icon-class="bg-blue-500"
    more="/recent"
    more-screen-reader-only="Recent Data"
    :more-text="$t('more')"
  >
    <div v-if="(pending || needsTurnstile) && !data" class="divide-y divide-neutral-200 dark:divide-zinc-700/50">
      <PulseRecentCard v-for="key in 6" :key="key" />
    </div>
    <div v-else-if="data?.recents?.length" class="flex flex-col">
      <div class="divide-y divide-neutral-200 dark:divide-zinc-700/50">
        <MemberRecent
          v-for="recent in data.recents.slice(0, 6)"
          :key="recent.data_id"
          :recent="recent"
        />
      </div>
      <div v-if="date" class="flex justify-end border-t border-neutral-200 dark:border-zinc-700/50 pt-2 mt-1">
        <button
          type="button"
          class="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs opacity-65 hover:bg-hover hover:opacity-100 transition-colors"
          @click="refresh"
        >
          <span>{{ pending ? 'Loading...' : $dayjs(date).locale(locale).fromNow() }}</span>
          <Icon v-if="!pending" name="ic:outline-refresh" class="size-3.5" />
          <Icon v-else name="svg-spinners:ring-resize" class="size-3.5" />
        </button>
      </div>
    </div>
    <div v-else class="flex flex-col items-center gap-2 py-6 text-center">
      <Image
        :src="`${$imgCDN}/assets/svg/web/no_data.svg`"
        alt="Empty"
        class="mx-auto aspect-square w-32 max-w-[55%] object-contain dark:brightness-110"
      />
      <div class="text-xs opacity-70">
        Sorry, but there is no recents right now :(
      </div>
    </div>
  </HomeContainer>
</template>
