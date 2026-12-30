<script lang="ts" setup>
import { getSign } from 'horoscope'
import { useNotifications } from '~/store/notifications'
import { useSettings } from '~/store/settings'

const route = useRoute()
const { addNotif } = useNotifications()
const { data, pending, error } = await useApiFetch<IMemberProfileAPI>(`/api/member/${route.params.id}`)
const { status } = useAuth()
const isFollow = ref(false)

const isShowroomExists = computed(() => {
  return data?.value?.showroom_exists ?? false
})

const { t, locale, n } = useI18n()
const dayjs = useDayjs()

async function follow() {
  try {
    const form = new FormData()
    form.set('room_id', String(data.value?.showroom_id))
    form.set('flag', String(isFollow.value ? 0 : 1))
    await $apiFetch('/api/user/follow', {
      method: 'POST',
      credentials: 'include',
      body: form,
    })
    isFollow.value = !isFollow.value
    addNotif({
      type: 'success',
      message: t(isFollow.value ? 'follow.following' : 'follow.unfollow', { name: data.value?.name }),
      duration: 2500,
    })
  }
  catch (e) {
    console.error(e)
    addNotif({
      type: 'danger',
      message: t('follow.failed'),
      duration: 2500,
    })
  }
}

const member = computed(() => {
  return data.value
})
const memberSocials = computed(() => {
  return getAllowedSocials(member.value?.socials ?? [])
})

const PATH_PREFIXES = ref(new Set(['channel', 'c', 'user', 'r', 's']))

function getSocialUsername(social: SocialNetwork): string {
  try {
    const url = new URL(social.url)

    if (url.hostname.includes('click.idn.media')) {
      const redirect = url.searchParams.get('af_web_dp')
      if (redirect) return getSocialUsername({ ...social, url: redirect })
    }

    const paths = url.pathname.split('/').filter(Boolean)
    const username = PATH_PREFIXES.value.has(paths[0] ?? '')
      ? paths[1]
      : paths[0]

    if (!username) return social.title

    return ['tiktok.com', 'twitter.com', 'x.com'].some(h => url.hostname.includes(h)) && !username.startsWith('@')
      ? `@${username}`
      : username
  }
  catch {
    return social.title
  }
}

const memberStatCards = computed(() => {
  const stats = data.value?.stats
  if (!stats) return []

  const totalShowroom = (stats.total_live?.showroom || 0) + (stats.missing?.showroom || 0)
  const totalIdn = (stats.total_live?.idn || 0) + (stats.missing?.idn || 0)
  const mostGiftLink = stats.most_gift?.id
    ? `/recent/${stats.most_gift.id}`
    : undefined
  const longestLiveLink = stats.longest_live?.id
    ? `/recent/${stats.longest_live.id}`
    : undefined
  const lastLiveLink = stats.last_live?.id
    ? `/recent/${stats.last_live.id}`
    : undefined
  const lastLiveEnd = stats.last_live?.date?.end
  const lastLiveValue = !lastLiveEnd
    ? t('data.nodata')
    : dayjs(lastLiveEnd).diff(dayjs(), 'week') > 1
      ? dayjs(lastLiveEnd).locale(locale.value).format('DD MMM YYYY')
      : dayjs(lastLiveEnd).locale(locale.value).fromNow()

  return [
    {
      key: 'total_live',
      label: 'Total Live',
      icon: 'solar:folder-with-files-bold-duotone',
      iconClass: 'text-blue-500',
      tooltip: t('data_disclaimer'),
      rows: [
        { label: 'Showroom', value: totalShowroom || t('data.nodata') },
        { label: 'IDN Live', value: totalIdn || t('data.nodata') },
      ],
    },
    {
      key: 'most_gift',
      label: t('mostgifts'),
      icon: 'solar:gift-bold-duotone',
      iconClass: 'text-yellow-500',
      value: stats.most_gift?.gift
        ? n(stats.most_gift.gift, 'currency', 'id')
        : t('data.nodata'),
      headerTo: mostGiftLink,
      valueTo: mostGiftLink,
    },
    {
      key: 'longest_live',
      label: t('longestlive'),
      icon: 'material-symbols:clock-loader-60',
      iconClass: 'text-green-500',
      value: stats.longest_live?.duration
        ? formatDuration(stats.longest_live.duration, { second: false })
        : t('data.nodata'),
      headerTo: longestLiveLink,
      valueTo: longestLiveLink,
    },
    {
      key: 'last_live',
      label: t('last_live'),
      icon: 'material-symbols:videocam-rounded',
      iconClass: 'text-red-500',
      value: lastLiveValue,
      headerTo: lastLiveLink,
      valueTo: lastLiveLink,
    },
  ]
})

const birth = computed(() => {
  const date = member.value?.birthdate
    ? new Date(member.value.birthdate)
    : null
  return date
    ? {
        date,
        horoscope: getSign({
          month: date.getMonth() + 1,
          day: date.getDate(),
        }),
      }
    : null
})

const { greaterOrEqual } = useResponsive()
const isXL = greaterOrEqual('xl')
const { $fixCloudinary } = useNuxtApp()
const { getGroup } = useAppConfig()
const { group } = useSettings()
const memberName = computed(() => data.value?.fullname || member.value?.name || 'Member JKT48')
const description = computed(() => {
  if (data.value?.jikosokai) return data.value.jikosokai
  const name = data.value?.nickname || memberName.value
  return `Berikut profile lengkap dari ${name} ${getGroup(group)}`
})
useSeoMeta({
  description,
  title: () => `${memberName.value} Profile`,
  twitterTitle: () => `${memberName.value} Profile`,
  twitterDescription: description,
  twitterImage: () => $fixCloudinary(member.value?.img_alt || member.value?.img || ''),
  twitterCard: 'summary',
  ogTitle: () => `${memberName.value} Profile`,
  ogImage: () => member.value?.img || '',
  ogDescription: description,
  ogType: 'profile',
})

useHead({
  title: () => `${memberName.value} Profile`,
  script: [
    {
      key: 'member-profile-schema',
      type: 'application/ld+json',
      innerHTML: computed(() => JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'ProfilePage',
        'name': `${memberName.value} Profile`,
        'mainEntity': {
          '@type': 'Person',
          'name': memberName.value,
          'image': member.value?.img || undefined,
        },
      })),
    },
  ],
})
</script>

<template>
  <div>
    <div v-if="pending" class="flex min-h-screen w-full flex-1 items-center justify-center">
      <Icon name="svg-spinners:ring-resize" size="2.5rem" />
    </div>
    <Error v-else-if="error || !member" :message="error ? (error.statusCode === 404 ? $t('error.pagenotfound') : $t('error.unknown')) : $t('error.pagenotfound')" :img-src="!member || error?.statusCode === 404 ? `${$imgCDN}/assets/svg/web/404.svg` : `${$imgCDN}/assets/svg/web/error.svg`" />
    <LayoutRow v-else :title="member?.fullname ?? member?.name ?? ''">
      <template #default>
        <div>
          <div v-if="!member" class="flex aspect-video w-full flex-col items-center justify-center">
            <Image class="mx-auto aspect-square w-72 max-w-[80%]" :src="`${$imgCDN}/assets/svg/web/empty-box.svg`" />
            <span>{{ $t("data.nodata") }}</span>
          </div>
          <div v-else class="flex flex-col gap-3 md:gap-4">
            <LazyBalloons v-if="member.birthdate && $dayjs(member.birthdate).year($dayjs().year()).isToday() " />
            <MemberProfileBanner :sousenkyo="data?.sousenkyo" :member="member" :room-id="member.showroom_id" />
            <div v-if="member.jikosokai" class="bg-container mx-3 flex flex-col gap-2 rounded-xl p-3 md:mx-4 md:p-4">
              <div class="flex items-center gap-2.5">
                <HeaderIcon icon="carbon:phrase-sentiment" color-class="bg-pink-500/15 text-pink-400" />
                <h2 class="text-base font-bold md:text-lg">
                  Jikoshoukai
                </h2>
              </div>
              <div class="preformat text-sm md:text-base">
                {{ member.jikosokai }}
              </div>
            </div>
            <MemberShowroomInfo v-if="isShowroomExists" :room-id="member.showroom_id" @data="(data) => isFollow = data.is_follow" />
            <MemberProfileVideo v-if="data?.profile_video" :url="data.profile_video" />
            <div v-if="memberStatCards.length" class="max-md:p-3 max-md:bg-container max-md:rounded-xl mx-3 md:mx-4">
              <SummaryCards :cards="memberStatCards" grid-class="grid-cols-1 md:grid-cols-2 xl:grid-cols-4" />
            </div>
            <div class="flex flex-col-reverse xl:flex-row gap-3 md:gap-4 mx-3 md:mx-4">
              <MemberProfileInfoCard class="flex-1" :title="`${$t('description')} Showroom`" icon="solar:clipboard-list-bold-duotone" color-class="bg-yellow-500/15 text-yellow-400">
                <div class="rounded-lg bg-container-2/60 px-2 py-1.5">
                  <ClientOnly>
                    <template #fallback>
                      <div>
                        <div v-for="num in 7" :key="num" class="mb-2.5 h-4 w-[30%] flex-1 animate-pulse rounded-xl bg-container" />
                      </div>
                    </template>
                    <div class="preformat text-sm md:text-base">
                      {{ member.description || $t("nodescription") }}
                    </div>
                  </ClientOnly>
                </div>
              </MemberProfileInfoCard>
              <div v-if="birth || member.bloodType || member.height || memberSocials.length" class="flex flex-col gap-3 sm:grid sm:grid-cols-2 xl:flex xl:flex-row">
                <MemberProfileInfoCard v-if="birth || member.bloodType || member.height" class="min-w-55" title="Info" icon="solar:user-id-bold-duotone" color-class="bg-sky-500/15 text-sky-400">
                  <div class="flex flex-col divide-y divide-neutral-200 dark:divide-zinc-700/50">
                    <div v-if="birth" class="flex items-center gap-2 px-0.5 py-1">
                      <div class="flex size-7 shrink-0 items-center justify-center rounded-lg bg-pink-500/15">
                        <Icon name="twemoji:birthday-cake" class="size-4" />
                      </div>
                      <div class="min-w-0">
                        <div class="text-xs opacity-70">
                          {{ $t("birthdate") }}
                        </div>
                        <div class="truncate text-sm font-semibold">
                          {{ $d(birth.date, 'birthdate') }}
                        </div>
                      </div>
                    </div>
                    <div v-if="birth && !member.is_group" class="flex items-center gap-2 px-0.5 py-1">
                      <div class="flex size-7 shrink-0 items-center justify-center rounded-lg bg-purple-500/15">
                        <Icon :name="`emojione:${birth.horoscope.toLowerCase()}`" class="size-4" />
                      </div>
                      <div class="min-w-0">
                        <div class="text-xs opacity-70">
                          {{ $t("horoscope.title") }}
                        </div>
                        <div class="truncate text-sm font-semibold">
                          {{ $t(`horoscope.${birth.horoscope.toLowerCase()}`) }}
                        </div>
                      </div>
                    </div>
                    <div v-if="member.bloodType" class="flex items-center gap-2 px-0.5 py-1">
                      <div class="flex size-7 shrink-0 items-center justify-center rounded-lg bg-red-500/15 text-red-400">
                        <Icon name="ic:sharp-bloodtype" class="size-4" />
                      </div>
                      <div class="min-w-0">
                        <div class="text-xs opacity-70">
                          {{ $t("bloodtype") }}
                        </div>
                        <div class="truncate text-sm font-semibold">
                          {{ member.bloodType }}
                        </div>
                      </div>
                    </div>
                    <div v-if="member.height" class="flex items-center gap-2 px-0.5 py-1">
                      <div class="flex size-7 shrink-0 items-center justify-center rounded-lg bg-yellow-500/15 text-yellow-400">
                        <Icon name="solar:ruler-pen-bold" class="size-4" />
                      </div>
                      <div class="min-w-0">
                        <div class="text-xs opacity-70">
                          {{ $t("height") }}
                        </div>
                        <div class="truncate text-sm font-semibold">
                          {{ member.height }}
                        </div>
                      </div>
                    </div>
                  </div>
                </MemberProfileInfoCard>
                <MemberProfileInfoCard v-if="memberSocials.length" class="min-w-48" :title="$t('socialmedia')" icon="solar:share-circle-bold-duotone" color-class="bg-sky-500/15 text-sky-400">
                  <div class="flex flex-col gap-1">
                    <div v-for="social in memberSocials" :key="social.url" class="group flex w-full min-w-0 items-center gap-2 rounded-lg bg-container-2/60 px-1.5 py-0.5 transition-colors hover:bg-hover">
                      <SocialIcon :social="social" class="size-7 shrink-0 rounded-md" />
                      <NuxtLink :to="social.url" target="_blank" external class="min-w-0 flex-1 truncate text-sm font-medium leading-7 opacity-80 transition-opacity group-hover:opacity-100">
                        {{ getSocialUsername(social) }}
                      </NuxtLink>
                    </div>
                  </div>
                </MemberProfileInfoCard>
              </div>
            </div>

            <div class="flex flex-col gap-3 md:gap-4">
              <div v-if="member.upcomingTheater?.length" class="mx-3 flex flex-col gap-3 rounded-xl bg-container p-3 md:mx-4 md:p-4">
                <div class="flex items-center gap-2.5">
                  <HeaderIcon icon="icon-park-twotone:theater" color-class="bg-red-500/15 text-red-400" />
                  <h2 class="text-base font-bold md:text-lg xl:text-xl">
                    {{ $t(`upcoming_theater`) }}
                  </h2>
                </div>
                <div class="grid grid-cols-2 xl:grid-cols-4 gap-3 md:gap-4">
                  <TheaterCard v-for="theater in member.upcomingTheater" :key="theater.url" :theater="theater" />
                </div>
              </div>
              <div v-if="member.recentTheater?.length" class="mx-3 flex flex-col gap-3 rounded-xl bg-container p-3 md:mx-4 md:p-4">
                <div class="flex items-center gap-2.5">
                  <HeaderIcon icon="icon-park-twotone:theater" color-class="bg-sky-500/15 text-sky-400" />
                  <h2 class="text-base font-bold md:text-lg xl:text-xl">
                    {{ $t(`recent_theater`) }}
                  </h2>
                </div>
                <div class="grid grid-cols-2 xl:grid-cols-4 gap-3 md:gap-4">
                  <TheaterCard v-for="theater in member.recentTheater" :key="theater.url" :theater="theater" />
                </div>
              </div>
              <!-- <HomeStats v-if="member?.showroom_id" :room-id="member?.showroom_id" /> -->
              <ClientOnly>
                <div v-if="!isXL && isShowroomExists" class="px-3 md:px-4">
                  <div v-if="!member?.showroom_id" class="bg-container flex aspect-video w-full flex-col items-center justify-center rounded-xl p-3 md:p-4 xl:mt-5">
                    <div class="flex items-center gap-2.5 self-start">
                      <HeaderIcon icon="solar:ranking-bold-duotone" color-class="bg-yellow-500/15 text-yellow-400" />
                      <h2 class="text-base font-bold md:text-lg">
                        Summary Ranking
                      </h2>
                    </div>
                    <Image class="mx-auto aspect-square w-72 max-w-[80%]" :src="`${$imgCDN}/assets/svg/web/empty-box.svg`" />
                    <span class="text-sm opacity-75">{{ $t("data.nodata") }}</span>
                  </div>
                  <SummaryRanking v-else-if="member.showroom_id" :room-id="member?.showroom_id" class="xl:mt-5" />
                </div>
              </ClientOnly>
              <MemberInfiniteScroll v-if="member?.showroom_id" :room-id="member?.showroom_id" />
            </div>
          </div>
        </div>
      </template>
      <template #actionSection>
        <button
          v-if="status === 'authenticated' && isShowroomExists"
          type="button"
          class="flex cursor-pointer items-center justify-center gap-1.5 rounded-full text-sm font-medium transition-colors max-md:size-8 md:px-3 md:py-1.5"
          :class="isFollow ? 'bg-pink-500 text-white hover:bg-pink-600' : 'bg-container border border-color-2 hover:bg-hover'"
          @click="follow"
        >
          <Icon :name="isFollow ? 'heroicons:user-minus-20-solid' : 'heroicons:user-plus-20-solid'" class="size-4" />
          <span class="hidden md:inline">
            {{ isFollow ? 'Unfollow' : 'Follow' }}
          </span>
        </button>
      </template>
      <template #sidebar>
        <ClientOnly>
          <template #fallback>
            <div class="bg-container w-full aspect-4/5 rounded-xl animate-pulse xl:mt-4" />
            <div class="bg-container w-full aspect-4/12 rounded-xl animate-pulse" />
          </template>
          <HomeLiveNowSide v-if="isXL" class="xl:mt-5" />
          <div v-if="isXL && isShowroomExists">
            <div v-if="!member?.showroom_id" class="bg-container flex aspect-video w-full flex-col items-center justify-center rounded-xl p-3 md:p-4">
              <div class="flex items-center gap-2.5 self-start">
                <HeaderIcon icon="solar:ranking-bold-duotone" color-class="bg-yellow-500/15 text-yellow-400" />
                <h2 class="text-base font-bold md:text-lg">
                  Summary Ranking
                </h2>
              </div>
              <Image class="mx-auto aspect-square w-72 max-w-[80%]" :src="`${$imgCDN}/assets/svg/web/empty-box.svg`" />
              <span class="text-sm opacity-75">{{ $t("data.nodata") }}</span>
            </div>
            <SummaryRanking v-else :room-id="member?.showroom_id" />
          </div>
        </ClientOnly>
      </template>
    </LayoutRow>
  </div>
</template>
