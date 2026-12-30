<script lang="ts" setup>
import { useSettings } from '~/store/settings'

// const colorMode = useColorMode()
// const themeColor = computed(() => {
//   return colorMode.preference === 'dark' ? '#1e2124' : '#f1f5f9'
// })

const i18nHead = useLocaleHead({
  dir: true,
  lang: true,
  seo: true,
})

const route = useRoute()
const settings = useSettings()
const { getFavicon } = useAppConfig()
const canonicalUrl = computed(() => new URL(route.path, 'https://48live.my.id').href)
const noIndexPaths = [
  '/admin',
  '/fans',
  '/feedback',
  '/history',
  '/login',
  '/logout',
  '/multi',
  '/offline',
  '/sorter',
  '/stats',
  '/user',
  '/watch',
]
const robots = computed(() => {
  const isUtilityPage = noIndexPaths.some(path => route.path === path || route.path.startsWith(`${path}/`))
  return isUtilityPage ? 'noindex, nofollow' : Object.keys(route.query).length ? 'noindex, follow' : 'index, follow'
})

useHead({
  htmlAttrs: {
    lang: i18nHead.value.htmlAttrs?.lang,
    dir: i18nHead.value.htmlAttrs?.dir,
  },
  noscript: [
    {
      innerHTML: 'JavaScript is required',
    },
  ],
  link: [
    ...(i18nHead.value.link || []),
    { rel: 'icon', type: 'image/x-icon', href: getFavicon(settings.group) },
    { rel: 'canonical', href: canonicalUrl },
    // { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    // {
    //   rel: 'preconnect',
    //   href: 'https://fonts.gstatic.com',
    //   crossorigin: 'anonymous',
    // },
  ],
  meta: [
    ...(i18nHead.value.meta || []),
    { content: () => '#1e2124', name: 'theme-color' },
    { charset: 'utf-8' },
    { name: 'viewport', content: 'width=device-width, initial-scale=1' },
  ],
  script: [
    {
      key: 'website-schema',
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        'name': 'JKT48 Live Log',
        'url': 'https://48live.my.id/',
        'description': 'Situs buatan penggemar untuk live Showroom dan IDN JKT48.',
      }),
    },
  ],
})

const { group } = useSettings()
const { getGroupTitle, getMetaImage } = useAppConfig()

const description = computed(() => {
  const title = getGroupTitle(group)

  if (group === 'jkt48') {
    return `Situs buatan penggemar untuk Showroom & IDN ${title}. Temukan siaran langsung terbaru dari member ${title} di Showroom dan IDN, profil member, serta peringkat penggemar!`
  }

  return `Situs buatan penggemar untuk Showroom ${title}. Temukan siaran langsung Showroom terbaru dari member ${title}, profil member, dan peringkat penggemar!`
})

useSeoMeta({
  title: `${getGroupTitle(group)} Live Log`,
  ogTitle: `${getGroupTitle(group)} Live Log`,
  description,
  ogSiteName: `${getGroupTitle(group)} Live Log`,
  ogDescription: description.value,
  ogImage: getMetaImage(group),
  twitterTitle: `${getGroupTitle(group)} Live Log`,
  twitterDescription: description.value,
  twitterImage: getMetaImage(group),
  twitterCard: 'summary',
  twitterSite: '@crstlnz',
  ogType: 'website',
  robots,
})

const { $pwa } = useNuxtApp()
const keys = useMagicKeys({
  passive: false,
  onEventFired(e) {
    if (
      e.code === 'Escape'
      && e.type === 'keydown'
      && document.activeElement?.id === 'search_shortcut'
    ) {
      if ((document.activeElement as HTMLInputElement | null)?.value !== '') {
        ;(document.activeElement as HTMLInputElement).value = ''
        ;(document.activeElement as HTMLInputElement).blur()
      }
    }
    else if (e.code === 'KeyK' && e.ctrlKey) {
      e.preventDefault()
    }
  },
})
const ctrlK = keys['Ctrl+K']

watch(ctrlK!, (v) => {
  if (v) {
    const input = document.querySelector(
      'input#search_shortcut',
    ) as HTMLElement | null
    input?.focus()
  }
})

const navRect = useState<DOMRect | null>('navRect', () => null)
const navElement = ref<HTMLElement>()

onMounted(() => {
  const el = document.querySelector('#navbar')
  if (el) {
    navElement.value = el as HTMLElement
    navRect.value = el.getBoundingClientRect()
  }
})

const { width } = useElementSize(navElement)
watch(width, () => {
  navRect.value = navElement.value!.getBoundingClientRect()
})

const { user } = useAuth()

const { isEmbed } = await useIsEmbed()
const showWebviewBlock = ref(false)
const pwaPromptExcludedPages = [
  '/sorter/*',
  '/sorter',
]
const pwaNeedRefresh = computed(() => $pwa?.needRefresh ?? false)
const pwaCanInstall = computed(() =>
  ($pwa?.showInstallPrompt ?? false)
  && !($pwa?.isPWAInstalled ?? false),
)
const activePwaPrompt = computed<'update' | 'install' | null>(() => {
  if (pwaNeedRefresh.value) return 'update'
  if (pwaCanInstall.value) return 'install'
  return null
})
const PWA_INSTALL_DISMISS_DURATION_MS = 30 * 24 * 60 * 60 * 1000
const pwaInstallDismissedUntil = useLocalStorage<number>('pwa_install_dismissed_until', 0)
const isPwaInstallDismissed = computed(() =>
  Date.now() < (pwaInstallDismissedUntil.value || 0),
)

const isPwaPromptExcludedPage = computed(() => {
  const currentPath = route.path
  return pwaPromptExcludedPages.some((page) => {
    if (page.endsWith('/*')) {
      return currentPath.startsWith(page.slice(0, -1))
    }
    return currentPath === page
  })
})

const showPwaPrompt = computed(() =>
  !showWebviewBlock.value
  && activePwaPrompt.value !== null
  && (activePwaPrompt.value !== 'install' || !isPwaInstallDismissed.value)
  && (activePwaPrompt.value === 'update' || !isPwaPromptExcludedPage.value),
)
const pwaPromptPrefix = computed(() =>
  activePwaPrompt.value === 'update' ? 'pwa.update' : 'pwa.install',
)
const pwaPromptIcon = computed(() =>
  activePwaPrompt.value === 'update'
    ? 'material-symbols:system-update-alt-rounded'
    : 'material-symbols:download-rounded',
)
const pwaPromptIconClass = computed(() =>
  activePwaPrompt.value === 'update'
    ? 'bg-green-500/15 text-green-500'
    : 'bg-blue-500/15 text-blue-500',
)

async function installPwa() {
  pwaInstallDismissedUntil.value = 0
  await $pwa?.install()
}

function dismissPwaInstall() {
  pwaInstallDismissedUntil.value = Date.now() + PWA_INSTALL_DISMISS_DURATION_MS
  $pwa?.cancelInstall()
}

function applyPwaUpdate() {
  $pwa?.updateServiceWorker(true)
}

function dismissPwaUpdate() {
  $pwa?.cancelPrompt()
}

function dismissPwaPrompt() {
  if (activePwaPrompt.value === 'update') {
    dismissPwaUpdate()
    return
  }
  dismissPwaInstall()
}

function applyPwaPromptAction() {
  if (activePwaPrompt.value === 'update') {
    applyPwaUpdate()
    return
  }
  installPwa()
}

const { isMobile } = useDevice()
const isMultiPage = computed(() => route.path === '/multi' || route.path.startsWith('/multi/'))
</script>

<template>
  <div>
    <div
      v-if="isEmbed"
      class="fixed bottom-0 bg-red-500 w-full z-9999 px-3 py-1.5 text-center"
    >
      Buka aplikasi asli langsung di browser : <a class="text-blue-200 font-bold" href="https://48live.my.id">https://48live.my.id</a>
    </div>
    <div
      v-if="showPwaPrompt"
      :class="{ 'bottom-20!': isMobile || isMultiPage }"
      class="fixed bottom-4 left-1/2 z-aboveNav w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 rounded-2xl bg-white dark:bg-dark-1 p-4 shadow-xl border border-color-2"
    >
      <div class="flex items-start gap-3">
        <div
          :class="pwaPromptIconClass"
          class="flex size-9 shrink-0 items-center justify-center rounded-lg"
        >
          <Icon :name="pwaPromptIcon" class="size-5" />
        </div>
        <div class="min-w-0 flex-1">
          <div class="text-sm font-semibold leading-5">
            {{ $t(`${pwaPromptPrefix}.title`) }}
          </div>
          <div class="mt-0.5 text-xs leading-4 opacity-80">
            {{ $t(`${pwaPromptPrefix}.description`) }}
          </div>
        </div>
      </div>
      <div class="mt-3 flex items-center justify-end gap-2">
        <button
          type="button"
          class="rounded-lg bg-hover px-3 py-1.5 text-xs font-semibold transition-colors hover:opacity-90"
          @click="dismissPwaPrompt"
        >
          {{ $t(`${pwaPromptPrefix}.later`) }}
        </button>
        <button
          type="button"
          class="rounded-lg bg-blue-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-600"
          @click="applyPwaPromptAction"
        >
          {{ $t(`${pwaPromptPrefix}.action`) }}
        </button>
      </div>
    </div>
    <ClientOnly>
      <TurnstileAutoVerify />
    </ClientOnly>
    <UserCount v-if="user?.is_admin" />
    <NuxtLoadingIndicator />
    <Dialog />
    <LiveUserDraggable />
    <NotificationView />
    <NuxtLayout>
      <NuxtPage
        :transition="{
          name: 'page',
          mode: 'out-in',
        }"
      />
    </NuxtLayout>
    <NuxtPwaManifest />
  </div>
</template>
