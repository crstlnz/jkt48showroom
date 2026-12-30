<script lang="ts" setup>
const props = defineProps<{
  live: {
    img_alt?: string
    img?: string
    name: string
    url: string
    is_premium: boolean
    started_at?: Date | null
    type: 'youtube' | 'idn' | 'showroom'
  }
}>()
const { locale } = useI18n()

const targetUrl = computed(() => props.live.type === 'youtube' ? props.live.url : `/watch/${props.live.url}`)
const platformLabel = computed(() => {
  if (props.live.type === 'idn') return 'IDN'
  if (props.live.type === 'youtube') return 'YT'
  return 'SR'
})
const platformClass = computed(() => {
  if (props.live.type === 'idn') return 'bg-red-500/15 text-red-400'
  if (props.live.type === 'youtube') return 'bg-rose-500/15 text-rose-400'
  return 'bg-sky-500/15 text-sky-400'
})
</script>

<template>
  <div class="group flex items-stretch gap-2.5 border-b border-color-2 py-2.5 first:pt-0 last:border-b-0 last:pb-0">
    <NuxtLink
      :external="live.type === 'youtube'"
      :to="targetUrl"
      class="bg-container-2 border border-color-2 relative w-16 shrink-0 overflow-hidden rounded-xl"
    >
      <Image
        class="aspect-4/5 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        :modifiers="{
          aspectRatio: 4 / 5,
          gravity: 'faceCenter',
        }"
        fit="fill"
        width="64px"
        :src="live.img_alt ?? live.img ?? $errorPicture"
        :alt="`${live.name} Profile picture`"
      />
    </NuxtLink>

    <div class="flex min-w-0 flex-1 flex-col justify-between gap-1">
      <div class="space-y-0.5">
        <NuxtLink
          :external="live.type === 'youtube'"
          :to="targetUrl"
          class="line-clamp-2 text-sm font-semibold leading-snug hover:text-blue-400 transition-colors"
        >
          {{ live.name }}
        </NuxtLink>
        <div class="flex flex-wrap items-center gap-1.5 text-xs">
          <span :class="platformClass" class="rounded px-1.5 py-0.5 text-[10px] font-bold leading-none">
            {{ platformLabel }}
          </span>
          <span v-if="live.is_premium" class="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-amber-400">
            Premium
          </span>
          <span v-else-if="live.started_at" class="truncate opacity-65">
            {{ $dayjs(live.started_at).locale(locale).fromNow() }}
          </span>
        </div>
      </div>

      <div class="flex justify-end">
        <NuxtLink
          :external="live.type === 'youtube'"
          :to="targetUrl"
          class="inline-flex items-center gap-1 rounded-lg bg-red-500 px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-red-600"
        >
          <Icon name="heroicons:video-camera-16-solid" class="size-3.5" />
          <span>Watch</span>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
