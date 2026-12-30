<script lang="ts" setup>
const props = defineProps<{
  recent: IRecent
}>()
const { $fromNow } = useNuxtApp()
const date = computed(() =>
  $fromNow(
    props.recent.live_info?.date?.end
      ? props.recent.live_info.date.end
      : props.recent.created_at,
  ),
)

const isIdn = computed(() => props.recent.type === 'idn')
</script>

<template>
  <div class="group flex items-center gap-2.5 py-2.5 first:pt-0 last:pb-0">
    <NuxtLink
      :aria-label="`${recent.member?.name} Live detail`"
      no-prefetch
      class="bg-container-2 relative size-14 shrink-0 overflow-hidden rounded-full"
      :to="`/member/${recent.member.url}`"
    >
      <Image
        class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        :src="recent.member?.img_alt || $errorPicture"
        :alt="`${recent.member?.name} Display Picture`"
        loading="lazy"
        fit="fill"
        :modifiers="{
          aspectRatio: 1,
          gravity: 'faceCenter',
        }"
        sizes="56px"
        :placeholder="[10, 10, 75, 5]"
        format="webp"
      />
    </NuxtLink>

    <div class="flex min-w-0 flex-1 flex-col gap-1 text-left">
      <div class="flex items-center gap-1.5">
        <NuxtLink
          :to="`/member/${recent.member.url}`"
          no-prefetch
          class="min-w-0 flex-1 truncate text-sm font-semibold hover:text-blue-400 transition-colors"
          :title="recent.member?.name"
        >
          {{ recent.member?.nickname || recent.member?.name }}
        </NuxtLink>
        <span
          :class="isIdn ? 'bg-red-500/15 text-red-400' : 'bg-sky-500/15 text-sky-400'"
          class="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold leading-none"
        >
          {{ isIdn ? 'IDN' : 'SR' }}
        </span>
        <div
          v-if="recent.member?.is_graduate"
          class="flex size-5 shrink-0 items-center justify-center rounded-full bg-red-500 p-0.5 text-white"
          title="Graduated"
        >
          <Icon name="game-icons:graduate-cap" class="size-3.5" />
        </div>
      </div>

      <div class="flex items-end justify-between gap-2 text-xs">
        <div class="flex min-w-0 flex-col gap-0.5 opacity-70">
          <span v-if="recent.live_info.viewers?.num" class="inline-flex items-center gap-1">
            <Icon
              :name="recent.live_info.viewers?.is_excitement ? 'ic:round-star' : 'ph:users-bold'"
              class="size-3.5 shrink-0"
              :class="{ 'text-amber-400': recent.live_info.viewers?.is_excitement }"
            />
            {{ $n(recent.live_info.viewers.num) }}
          </span>
          <span class="inline-flex items-center gap-1 truncate">
            <Icon name="ph:clock-bold" class="size-3.5 shrink-0" />
            <span class="truncate">{{ date }}</span>
          </span>
        </div>

        <NuxtLink
          no-prefetch
          :to="`/recent/${recent.data_id}`"
          class="shrink-0 text-xs font-medium opacity-75 hover:opacity-100 hover:text-blue-400 transition-colors"
        >
          Details
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
