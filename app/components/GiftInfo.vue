<script lang="ts" setup>
const props = defineProps<{
  gifts: LogDetail.BaseGiftInfo[]
}>()

const totalAllGifts = computed(() => {
  if (!props.gifts) return 0
  return props.gifts.reduce((a, b) => a + (b.num * b.point), 0)
})

const paidGifts = computed(() => {
  if (!props.gifts) return 0
  return props.gifts.filter(i => !i.free).reduce((a, b) => a + (b.num * b.point), 0)
})

const freeGifts = computed(() => {
  if (!props.gifts) return 0
  return props.gifts.filter(i => i.free).reduce((a, b) => a + (b.num * b.point), 0)
})

const paidPercent = computed(() => {
  if (!totalAllGifts.value) return 0
  return Math.round((paidGifts.value / totalAllGifts.value) * 100)
})

const freePercent = computed(() => {
  if (!totalAllGifts.value) return 0
  return Math.round((freeGifts.value / totalAllGifts.value) * 100)
})
</script>

<template>
  <div class="bg-container mx-3 space-y-3 rounded-xl p-3 md:mx-4 md:p-4">
    <div class="flex items-center justify-between gap-3">
      <div class="flex items-center gap-2">
        <HeaderIcon icon="bx:bxs-gift" color-class="bg-red-500/15 text-red-400" />
        <h3 class="text-base font-bold md:text-lg xl:text-xl">
          {{ $t('totalgift') }}
        </h3>
      </div>
      <div class="rounded-full bg-container-2 px-3 py-1 text-xs font-semibold md:text-sm">
        {{ $n(totalAllGifts) }} pts
      </div>
    </div>

    <div class="h-2.5 overflow-hidden rounded-full bg-yellow-400/90">
      <div
        class="h-full rounded-full bg-red-400 transition-all duration-500"
        :style="{ width: `${paidPercent}%` }"
      />
    </div>

    <div class="flex flex-wrap items-center justify-between gap-2 text-xs md:text-sm">
      <div class="flex items-center gap-1.5 text-red-400">
        <Icon name="heroicons:gift-20-solid" class="size-4 shrink-0" />
        <span class="font-medium">Paid gifts</span>
        <span class="opacity-80">({{ paidPercent }}%)</span>
        <span class="text-xs opacity-60">· {{ $n(paidGifts) }} pts</span>
      </div>
      <div class="flex items-center gap-1.5 text-yellow-500 dark:text-yellow-400">
        <Icon name="bi:stars" class="size-4 shrink-0" />
        <span class="font-medium">Free gifts</span>
        <span class="opacity-80">({{ freePercent }}%)</span>
        <span class="text-xs opacity-60">· {{ $n(freeGifts) }} pts</span>
      </div>
    </div>
  </div>
</template>
