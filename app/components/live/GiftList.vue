<script lang="ts" setup>
const props = defineProps<{
  gifts: LogDetail.IDNGift[] | LogDetail.ShowroomGift[]
  type: LogType
}>()

type GiftSort = 'point' | 'count' | 'total'
const INITIAL_VISIBLE = 16

const sortBy = ref<GiftSort>('point')
const showAll = ref(false)

const sortedGifts = computed(() => {
  const list = [...props.gifts]
  if (sortBy.value === 'count') {
    return list.sort((a, b) => b.num - a.num || b.point - a.point)
  }
  if (sortBy.value === 'total') {
    return list.sort((a, b) => (b.point * b.num) - (a.point * a.num) || b.point - a.point)
  }
  return list.sort((a, b) => b.point - a.point || b.num - a.num)
})

const topGifts = computed(() => sortedGifts.value.slice(0, INITIAL_VISIBLE))
const extraGifts = computed(() => sortedGifts.value.slice(INITIAL_VISIBLE))
const hasMore = computed(() => extraGifts.value.length > 0)

function formatGiftName(name?: string) {
  return name
    ?.split(' ')
    .filter(Boolean)
    .map(word => word.slice(0, 1).toLocaleUpperCase() + word.slice(1))
    .join(' ') ?? ''
}

function getBadgeClass(num: number) {
  if (num >= 100) return 'bg-red-500 text-white'
  if (num >= 30) return 'bg-violet-500 text-white'
  if (num >= 10) return 'bg-emerald-500 text-white'
  return 'bg-blue-500 text-white'
}

function onBeforeEnter(el: Element) {
  const htmlEl = el as HTMLElement
  htmlEl.style.height = '0px'
  htmlEl.style.opacity = '0'
  htmlEl.style.overflow = 'hidden'
}

function onEnter(el: Element, done: () => void) {
  const htmlEl = el as HTMLElement
  // Force reflow so transition always starts from 0px
  void htmlEl.offsetHeight
  htmlEl.style.transition = 'height 350ms cubic-bezier(0.22, 1, 0.36, 1), opacity 350ms ease'
  htmlEl.style.height = `${htmlEl.scrollHeight}px`
  htmlEl.style.opacity = '1'
  let finished = false
  const finish = () => {
    if (finished) return
    finished = true
    htmlEl.removeEventListener('transitionend', onEnd)
    done()
  }
  const onEnd = (e: TransitionEvent) => {
    if (e.target === htmlEl && e.propertyName === 'height') finish()
  }
  htmlEl.addEventListener('transitionend', onEnd)
  setTimeout(finish, 450)
}

function onAfterEnter(el: Element) {
  const htmlEl = el as HTMLElement
  htmlEl.style.height = ''
  htmlEl.style.opacity = ''
  htmlEl.style.overflow = ''
  htmlEl.style.transition = ''
}

function onBeforeLeave(el: Element) {
  const htmlEl = el as HTMLElement
  htmlEl.style.height = `${htmlEl.scrollHeight}px`
  htmlEl.style.opacity = '1'
  htmlEl.style.overflow = 'hidden'
}

function onLeave(el: Element, done: () => void) {
  const htmlEl = el as HTMLElement
  void htmlEl.offsetHeight
  htmlEl.style.transition = 'height 350ms cubic-bezier(0.22, 1, 0.36, 1), opacity 350ms ease'
  htmlEl.style.height = '0px'
  htmlEl.style.opacity = '0'
  let finished = false
  const finish = () => {
    if (finished) return
    finished = true
    htmlEl.removeEventListener('transitionend', onEnd)
    done()
  }
  const onEnd = (e: TransitionEvent) => {
    if (e.target === htmlEl && e.propertyName === 'height') finish()
  }
  htmlEl.addEventListener('transitionend', onEnd)
  setTimeout(finish, 450)
}

function onAfterLeave(el: Element) {
  const htmlEl = el as HTMLElement
  htmlEl.style.height = ''
  htmlEl.style.opacity = ''
  htmlEl.style.overflow = ''
  htmlEl.style.transition = ''
}

function getItemHighlightClass(index: number) {
  if (index === 0) return 'bg-black/6 dark:bg-white/8'
  if (index < 4) return 'bg-black/3 dark:bg-white/4'
  return 'hover:bg-hover/60'
}
</script>

<template>
  <div class="bg-container overflow-hidden rounded-xl p-3 md:p-4">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <HeaderIcon icon="ph:gift-bold" color-class="bg-yellow-500/15 text-yellow-400" />
        <h3 class="text-base font-bold md:text-lg xl:text-xl">
          {{ $t("giftlist") }}
        </h3>
        <span v-if="gifts.length" class="rounded-full bg-container-2 px-2 py-0.5 text-xs font-medium opacity-75">
          {{ gifts.length }} gift
        </span>
      </div>

      <div v-if="gifts.length > 1" class="flex items-center gap-1 rounded-xl bg-container-2 p-1 text-xs">
        <button
          v-for="opt in ([
            { id: 'point', label: 'Point' },
            { id: 'count', label: 'Count' },
            { id: 'total', label: 'Total' },
          ] as const)"
          :key="opt.id"
          v-ripple
          type="button"
          class="rounded-lg px-2.5 py-1 font-medium transition-colors duration-200"
          :class="sortBy === opt.id ? 'bg-blue-500 text-white shadow-xs' : 'opacity-65 hover:bg-hover hover:opacity-100'"
          @click="sortBy = opt.id"
        >
          {{ opt.label }}
        </button>
      </div>
    </div>

    <div v-if="sortedGifts.length" class="mt-3">
      <ul class="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3 md:gap-2.5 lg:grid-cols-4">
        <li v-for="(gift, index) in topGifts" :key="gift.id">
          <div
            :class="getItemHighlightClass(index)"
            class="flex items-center gap-2.5 rounded-xl p-2 transition-colors duration-200 md:gap-3"
          >
            <img
              :class="type === 'idn' ? 'size-11 md:size-12' : 'size-10 md:size-11'"
              class="shrink-0 object-contain"
              :src="gift.img"
              :alt="gift.name || 'Gift Icon'"
            >
            <div class="min-w-0 flex-1 space-y-0.5">
              <div class="flex items-center gap-1.5">
                <span class="truncate text-sm font-semibold" :title="formatGiftName(gift.name)">
                  {{ formatGiftName(gift.name) }}
                </span>
                <span
                  v-if="gift.num > 1"
                  :class="getBadgeClass(gift.num)"
                  class="shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-bold leading-none"
                >
                  x{{ $n(gift.num) }}
                </span>
                <span v-else class="shrink-0 text-[11px] font-medium opacity-40">
                  x1
                </span>
              </div>
              <div class="flex items-center gap-1.5 text-xs opacity-70">
                <span class="inline-flex items-center gap-1">
                  <Icon class="size-3.5 text-yellow-500" name="solar:star-fall-bold-duotone" />
                  {{ $n(sortBy === 'total' ? gift.point * gift.num : gift.point) }}{{ (sortBy === 'total' ? gift.point * gift.num : gift.point) > 1 ? ' pts' : ' pt' }}
                </span>
                <Icon name="radix-icons:dot-filled" class="size-3 opacity-60" />
                <span class="inline-flex items-center gap-1">
                  <Icon class="size-3.5 text-blue-500" name="heroicons:users-solid" />
                  {{ $n(gift.user_count) }}
                </span>
              </div>
            </div>
          </div>
        </li>
      </ul>

      <Transition
        v-if="hasMore"
        :css="false"
        @before-enter="onBeforeEnter"
        @enter="onEnter"
        @after-enter="onAfterEnter"
        @before-leave="onBeforeLeave"
        @leave="onLeave"
        @after-leave="onAfterLeave"
      >
        <div v-show="showAll">
          <ul class="grid grid-cols-1 gap-2 pt-2 sm:grid-cols-2 md:grid-cols-3 md:gap-2.5 md:pt-2.5 lg:grid-cols-4">
            <li v-for="gift in extraGifts" :key="gift.id">
              <div class="flex items-center gap-2.5 rounded-xl p-2 transition-colors duration-200 hover:bg-hover/60 md:gap-3">
                <img
                  :class="type === 'idn' ? 'size-11 md:size-12' : 'size-10 md:size-11'"
                  class="shrink-0 object-contain"
                  :src="gift.img"
                  :alt="gift.name || 'Gift Icon'"
                >
                <div class="min-w-0 flex-1 space-y-0.5">
                  <div class="flex items-center gap-1.5">
                    <span class="truncate text-sm font-semibold" :title="formatGiftName(gift.name)">
                      {{ formatGiftName(gift.name) }}
                    </span>
                    <span
                      v-if="gift.num > 1"
                      :class="getBadgeClass(gift.num)"
                      class="shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-bold leading-none"
                    >
                      x{{ $n(gift.num) }}
                    </span>
                    <span v-else class="shrink-0 text-[11px] font-medium opacity-40">
                      x1
                    </span>
                  </div>
                  <div class="flex items-center gap-1.5 text-xs opacity-70">
                    <span class="inline-flex items-center gap-1">
                      <Icon class="size-3.5 text-yellow-500" name="solar:star-fall-bold-duotone" />
                      {{ $n(sortBy === 'total' ? gift.point * gift.num : gift.point) }}{{ (sortBy === 'total' ? gift.point * gift.num : gift.point) > 1 ? ' pts' : ' pt' }}
                    </span>
                    <Icon name="radix-icons:dot-filled" class="size-3 opacity-60" />
                    <span class="inline-flex items-center gap-1">
                      <Icon class="size-3.5 text-blue-500" name="heroicons:users-solid" />
                      {{ $n(gift.user_count) }}
                    </span>
                  </div>
                </div>
              </div>
            </li>
          </ul>
        </div>
      </Transition>

      <div v-if="hasMore" class="mt-3 flex justify-center border-t border-neutral-200 pt-3 dark:border-zinc-700/50">
        <button
          v-ripple
          type="button"
          class="inline-flex items-center gap-1 rounded-xl bg-container-2 px-4 py-1.5 text-xs font-medium opacity-85 transition-colors hover:bg-hover hover:text-blue-400 hover:opacity-100"
          @click="showAll = !showAll"
        >
          <span>{{ showAll ? 'Show less' : `Show all (${sortedGifts.length})` }}</span>
          <Icon
            name="material-symbols:keyboard-arrow-down-rounded"
            class="size-4 transition-transform duration-[350ms] ease-out"
            :class="{ 'rotate-180': showAll }"
          />
        </button>
      </div>
    </div>

    <div v-else class="flex flex-col items-center gap-2 py-6 text-center">
      <Image class="mx-auto w-40 max-w-[70%]" :src="`${$imgCDN}/assets/svg/web/empty-box.svg`" />
      <span class="text-sm opacity-75">{{ $t("data.nodata") }}</span>
    </div>
  </div>
</template>
