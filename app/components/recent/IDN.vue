<script lang="ts" setup>
const props = defineProps<{
  data: LogDetail.IDN
}>()

const { locale } = useI18n()
const users = computed<Map<number, LogDetail.IDNUser>>(() => {
  const users = new Map<number, LogDetail.IDNUser>()
  if (!props.data?.users) return users
  const u = props.data?.users
  for (const user of u) {
    users.set(user.id, user)
  }
  return users
})

const gifts = computed<Map<string, LogDetail.BaseGift>>(() => {
  const gifts = new Map<string, LogDetail.BaseGift>()
  if (!props.data?.live_info?.gift) return gifts
  const g = props.data?.live_info.gift.list
  for (const gift of g) {
    gifts.set(String(gift.id), {
      id: gift.id,
      name: gift.name,
      point: gift.point,
      img: gift.img,
      free: gift.free,
    })
  }
  return gifts
})

const calculatedGift = computed<RecentUserGifts[]>(() => {
  try {
    if (!props.data?.live_info?.gift?.log) return []
    const log = props.data?.live_info.gift.log
    const mapped = log.map<RecentUserGifts>((i) => {
      const user = users.value.get(i.user_id)
      const giftMap = new Map<string, RecentGift>()
      for (const gift of i.gifts) {
        if (giftMap.has(String(gift.id))) {
          const g = giftMap.get(String(gift.id))
          if (g) g.num += gift.num
        }
        else {
          const g = gifts.value.get(String(gift.id))
          if (!g) continue
          giftMap.set(String(gift.id), {
            num: gift.num,
            name: g.name,
            id: g.id,
            free: g.free,
            point: g.point,
            img: g.img,
            date: gift.date,
          })
        }
      }
      return {
        name: user?.name ?? 'User not Found!',
        id: user?.id ?? i.user_id ?? (Math.floor(Math.random() * 500) + Math.floor(Math.random() * 10) + 1),
        avatar: user?.avatar_url || '',
        total: i.total,
        gifts: Array.from(giftMap.values()).sort((a, b) => b.point - a.point),
      }
    })
    return mapped
  }
  catch {
    return []
  }
})
</script>

<template>
  <div class="flex flex-col gap-3 md:gap-4">
    <MemberProfileBanner :room-id="data.room_id" :member="data.room_info" />
    <div class="mx-3 md:mx-4">
      <div class="flex gap-3 md:gap-4 flex-col md:flex-row">
        <div class="relative shrink-0 h-80 md:aspect-5/6.5">
          <div class="absolute top-3 left-3 font-bold text-xl md:text-lg text-shadow text-white">
            {{ data.idn.title }}
          </div>
          <Image :src="$idnLiveIcon" size="64px" class="absolute right-3 bottom-3 mt-1.5 h-6 md:h-5 object-contain max-w-22.5" />
          <Image
            sizes="200px sm:250px md:300px lg:247.5px"
            :placeholder="[45, 10, 10, 70]"
            fit="fill"
            format="webp"
            :src="data.idn.image || $errorPicture"
            class="w-full h-full bg-container rounded-xl object-cover"
          />
        </div>
        <div class="flex-1 overflow-hidden">
          <RecentIDNScreenshots v-if="data.live_info.screenshot?.list?.length" class="" :screenshots="data.live_info.screenshot" />
          <div v-else class="w-full h-full flex justify-center items-center bg-container rounded-xl p-3 md:p-4 max-md:aspect-square">
            Tidak ada screenshot
          </div>
        </div>
      </div>
    </div>
    <div class="mx-3 md:mx-4 flex gap-3 md:gap-4 items-stretch max-xl:flex-col">
      <div class="flex flex-1 flex-col gap-3 md:flex-row md:gap-4 xl:flex-col">
        <InfoCard
          class="flex-1"
          icon-class="bg-red-500/15 text-red-400"
          icon="material-symbols:calendar-today"
          :tooltip="$t('sort.date')"
        >
          <template #default>
            <span class="text-sm font-semibold md:text-base">
              {{ $dayjs(data.live_info.date.start).locale(locale).format('dddd, DD MMMM YYYY') }}
            </span>
          </template>
          <template #title>
            <span class="text-xs opacity-70 md:text-sm">
              {{ `${$dayjs(data.live_info.date.start).locale(locale).format('hh:mm A')} - ${$dayjs(data.live_info.date.end).locale(locale).format('hh:mm A')}` }}
            </span>
          </template>
        </InfoCard>
        <InfoCard
          class="flex-1"
          icon-class="bg-yellow-500/15 text-yellow-400"
          icon="material-symbols:auto-timer"
          :title="$t('duration')"
          :value="formatDuration(data.live_info?.duration ?? 0)"
          :tooltip="$t('duration')"
        />
      </div>
      <div class="bg-container flex flex-1 flex-col rounded-xl p-3 md:p-4">
        <div class="mb-2 flex items-center gap-2">
          <HeaderIcon icon="solar:info-circle-bold-duotone" color-class="bg-sky-500/15 text-sky-400" />
          <span class="text-base font-bold md:text-lg xl:text-xl">Detail</span>
        </div>
        <div class="divide-y divide-neutral-200 text-sm dark:divide-zinc-700/50 xl:text-base">
          <div class="flex items-center justify-between gap-3 py-2 first:pt-1 last:pb-0">
            <span class="opacity-65">Gift</span>
            <span class="text-right font-semibold">
              {{ parseGift(data.total_gifts ?? 0, { rate: data.gift_rate, showOriginal: true }) }}
            </span>
          </div>
          <div class="flex items-center justify-between gap-3 py-2 first:pt-1 last:pb-0">
            <span class="opacity-65">Viewer</span>
            <span class="text-right font-semibold">
              {{ data.live_info?.viewers?.num ? $n(data.live_info.viewers.num) : $t('data.nodata') }}
            </span>
          </div>
          <div v-if="data.live_info?.viewers?.active" class="flex items-center justify-between gap-3 py-2 first:pt-1 last:pb-0">
            <span class="opacity-65">Active Viewer</span>
            <span class="text-right font-semibold">
              {{ $n(data.live_info.viewers.active) }}
            </span>
          </div>
          <div class="flex items-center justify-between gap-3 py-2 first:pt-1 last:pb-0">
            <span class="opacity-65">Comments</span>
            <span v-if="data?.live_info?.comments?.num" class="text-right font-semibold">
              {{ $n(data.live_info.comments.num) }}
              <span v-if="data.live_info.comments.users" class="text-xs font-normal opacity-65 md:text-sm">
                by {{ $n(data.live_info.comments.users) }} users
              </span>
            </span>
            <span v-else class="text-right font-semibold">
              {{ $t('data.nodata') }}
            </span>
          </div>
        </div>
      </div>
    </div>
    <GiftInfo :gifts="data.live_info.gift.list" />
    <LiveGiftList :gifts="data.live_info.gift.list" class="mx-3 md:mx-4" type="idn" />
    <!-- <HomeFans v-if="data.fans?.length" :data="data.fans" class="rounded-xl mx-3 md:mx-4" /> -->

    <div class="mx-3 md:mx-4 overflow-hidden rounded-xl bg-white shadow-2xs dark:bg-dark-1">
      <LiveGiftScroll :gift-rate="data.gift_rate || 2500" :gifts="calculatedGift" :page-mode="true" :data-id="data.data_id" :has-next-page="data.live_info?.gift?.next_page" :gift-list="data?.live_info?.gift?.list ?? []" type="idn" />
    </div>
  </div>
</template>
