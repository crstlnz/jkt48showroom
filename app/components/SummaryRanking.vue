<script lang="ts" setup>
import { useSelectedUser } from '~/store/selectedUser'

const props = defineProps<{
  roomId?: number | null
}>()
const { userClick } = useSelectedUser()
const roomId = computed(() => {
  return props.roomId || null
})

const { data: rankings, pending: rankingPending, refresh: refreshRanking, error: rankingError } = await useApiFetch<ShowroomAPI.SummaryRanking>('/api/showroom/summary_ranking', { params: { room_id: roomId }, immediate: true, server: false })

watch(() => props.roomId, (roomId) => {
  if (roomId && rankingPending.value) refreshRanking()
})
</script>

<template>
  <div class="bg-container flex flex-col gap-3 rounded-xl p-3 md:p-4">
    <div class="flex items-center gap-2.5">
      <HeaderIcon icon="solar:ranking-bold-duotone" color-class="bg-yellow-500/15 text-yellow-400" />
      <h2 class="text-base font-bold md:text-lg">
        Summary Ranking
      </h2>
    </div>
    <div v-if="rankingError" class="flex aspect-square flex-col items-center justify-center gap-5">
      <Image class="aspect-square w-72 mx-auto max-w-[65%] object-contain" :src="`${$imgCDN}/assets/svg/web/error.svg`" sizes="320px" fit="fill" />
      <span class="text-sm opacity-75">{{ $t("data.failed") }}</span>
    </div>
    <div v-else-if="rankingPending" class="flex aspect-square items-center justify-center">
      <Icon name="svg-spinners:ring-resize" size="2.5rem" />
    </div>
    <div v-else-if="!rankings" class="flex aspect-square flex-col items-center justify-center gap-2">
      <Image class="mx-auto aspect-square w-72 max-w-[80%]" :src="`${$imgCDN}/assets/svg/web/empty-box.svg`" />
      <span class="text-sm opacity-75">{{ $t("data.nodata") }}</span>
    </div>
    <div v-else class="flex flex-col divide-y divide-neutral-200 dark:divide-zinc-700/50">
      <button v-for="rank in rankings.ranking" :key="rank.user_id" :aria-label="`Open ${rank.name} profile`" type="button" class="flex cursor-pointer items-center gap-3 py-2.5 text-left transition-colors hover:bg-hover/50 rounded-lg px-1.5" @click="(e) => userClick(e, rank.user_id)">
        <span
          class="flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold"
          :class="rank.rank === 1 ? 'bg-yellow-500/20 text-yellow-500' : rank.rank === 2 ? 'bg-slate-400/20 text-slate-400' : rank.rank === 3 ? 'bg-amber-600/20 text-amber-500' : 'bg-container-2 text-xs opacity-70'"
        >
          {{ rank.rank }}
        </span>
        <div class="size-10 shrink-0 overflow-hidden rounded-full bg-container-2">
          <img :src="rank.avatar_url" :alt="`${rank.name} avatar`" class="h-full w-full object-cover">
        </div>
        <div class="min-w-0 flex-1 space-y-0.5">
          <div class="truncate text-sm font-semibold">
            {{ rank.name }}
          </div>
          <div class="flex items-center justify-between gap-2 text-xs opacity-70">
            <span>{{ $n(rank.point || 0) }} Pt</span>
            <span>Visit: {{ rank.visit_count }}</span>
          </div>
        </div>
      </button>
    </div>
  </div>
</template>
