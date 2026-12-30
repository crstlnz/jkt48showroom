<script lang="ts" setup>
import { useNotifications } from '~/store/notifications'

type GroupType = 'jkt48' | 'hinatazaka46'
const GROUPS: GroupType[] = ['jkt48', 'hinatazaka46']

interface GroupBanner {
  group: GroupType
  banners: BannerWithId[]
}

let bannerUid = 0
function createBannerId() {
  bannerUid += 1
  return `banner-${Date.now()}-${bannerUid}`
}

function stripBannerIds(groups: Record<GroupType, GroupBanner>): Record<GroupType, Banner[]> {
  return {
    jkt48: groups.jkt48.banners.map(({ title, img, url }) => ({
      title: title.trim(),
      img: img.trim(),
      url: url.trim(),
    })),
    hinatazaka46: groups.hinatazaka46.banners.map(({ title, img, url }) => ({
      title: title.trim(),
      img: img.trim(),
      url: url.trim(),
    })),
  }
}

function createEmptyGroups(): Record<GroupType, GroupBanner> {
  return {
    jkt48: { group: 'jkt48', banners: [] },
    hinatazaka46: { group: 'hinatazaka46', banners: [] },
  }
}

function buildGroupsFromApi(apiData?: Record<string, Banner[]> | null): Record<GroupType, GroupBanner> {
  const result = createEmptyGroups()
  if (!apiData) return result

  for (const group of GROUPS) {
    const items = apiData[group] ?? []
    result[group] = {
      group,
      banners: items.map(item => ({
        title: item.title ?? '',
        img: item.img ?? '',
        url: item.url ?? '',
        id: createBannerId(),
      })),
    }
  }
  return result
}

const { data, pending, refresh } = await useApiFetch<Record<string, Banner[]>>('/api/admin/banner')
const notif = useNotifications()

const groupBanners = ref<Record<GroupType, GroupBanner>>(buildGroupsFromApi(data.value))
const activeGroup = ref<GroupType>('jkt48')
const saving = ref(false)

watch(data, (d) => {
  if (!d) return
  groupBanners.value = buildGroupsFromApi(d)
})

const newBanners = ref<Record<GroupType, Banner>>({
  jkt48: { title: '', img: '', url: '' },
  hinatazaka46: { title: '', img: '', url: '' },
})

const baselinePayload = computed(() => {
  return JSON.stringify(
    GROUPS.reduce((acc, group) => {
      acc[group] = (data.value?.[group] ?? []).map(({ title, img, url }) => ({
        title: (title ?? '').trim(),
        img: (img ?? '').trim(),
        url: (url ?? '').trim(),
      }))
      return acc
    }, {} as Record<GroupType, Banner[]>),
  )
})

const currentPayload = computed(() => JSON.stringify(stripBannerIds(groupBanners.value)))
const hasChanges = computed(() => baselinePayload.value !== currentPayload.value)

function addBanner(group: GroupType) {
  const form = newBanners.value[group]
  const title = form.title.trim()
  const img = form.img.trim()
  const url = form.url.trim()
  if (!title || !img || !url) {
    notif.addNotif({
      type: 'warning',
      message: 'Title, Image URL, dan Destination URL wajib diisi!',
    })
    return
  }

  groupBanners.value[group].banners.push({
    id: createBannerId(),
    title,
    img,
    url,
  })
  form.title = ''
  form.img = ''
  form.url = ''
}

function removeBanner(group: GroupType, index: number) {
  groupBanners.value[group].banners.splice(index, 1)
}

function updateBannerPos(group: GroupType, oldIndex: number, newIndex: number) {
  if (oldIndex === newIndex) return
  const banners = groupBanners.value[group].banners
  const [moved] = banners.splice(oldIndex, 1)
  if (!moved) return
  banners.splice(newIndex, 0, moved)
}

function updateBanner(group: GroupType, idx: number, banner: BannerWithId) {
  const banners = groupBanners.value[group].banners
  if (idx < 0 || idx >= banners.length) return
  banners[idx] = { ...banner }
}

function revert() {
  groupBanners.value = buildGroupsFromApi(data.value)
}

async function update() {
  if (!hasChanges.value || saving.value) return
  saving.value = true
  try {
    const clean = stripBannerIds(groupBanners.value)
    await $apiFetch('/api/admin/update_banner', {
      method: 'POST',
      body: GROUPS.map(group => ({
        group,
        banners: clean[group],
      })),
    })
    notif.addNotif({
      type: 'success',
      message: 'Berhasil mengupdate banner!',
    })
    await refresh()
  }
  catch (e: any) {
    console.error(e)
    notif.addNotif({
      type: 'danger',
      message: e?.data?.message || 'Gagal mengupdate banner!',
    })
  }
  finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="space-y-4">
    <!-- Header -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-2 text-lg font-semibold">
        <HeaderIcon icon="material-symbols:planner-banner-ad-pt" color-class="bg-blue-500/15 text-blue-400" />
        <span>Banner Settings</span>
        <span v-if="hasChanges" class="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-500">
          Unsaved
        </span>
      </div>
      <div class="flex items-center gap-2">
        <button
          type="button"
          :disabled="!hasChanges || saving"
          class="bg-container border border-color-2 hover:bg-hover disabled:opacity-40 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors"
          @click="revert"
        >
          Revert
        </button>
        <button
          type="button"
          :disabled="!hasChanges || saving"
          class="bg-blue-500 hover:bg-blue-600 disabled:opacity-40 inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium text-white transition-colors"
          @click="update"
        >
          <Icon v-if="saving" name="svg-spinners:ring-resize" class="size-4" />
          <span>Update</span>
        </button>
      </div>
    </div>

    <!-- Group Tabs -->
    <div class="flex gap-1.5 rounded-xl bg-container p-1 border border-color-2 w-fit">
      <button
        v-for="group in GROUPS"
        :key="group"
        type="button"
        class="rounded-lg px-3 py-1.5 text-xs font-semibold uppercase tracking-wide transition-colors"
        :class="activeGroup === group ? 'bg-blue-500 text-white' : 'opacity-70 hover:opacity-100 hover:bg-hover'"
        @click="activeGroup = group"
      >
        {{ group }}
        <span class="ml-1 opacity-75">({{ groupBanners[group].banners.length }})</span>
      </button>
    </div>

    <div v-if="pending && !data" class="flex justify-center py-8">
      <Icon name="svg-spinners:ring-resize" size="2rem" />
    </div>

    <div v-else class="space-y-4">
      <!-- Add Banner Form -->
      <form
        class="bg-container border border-color-2 grid grid-cols-1 gap-2 rounded-2xl p-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]"
        @submit.prevent="addBanner(activeGroup)"
      >
        <input
          v-model="newBanners[activeGroup].title"
          type="text"
          class="bg-container-2 border border-color-2 rounded-lg px-3 py-2 text-sm outline-hidden focus:border-blue-500"
          placeholder="Title"
        >
        <input
          v-model="newBanners[activeGroup].img"
          type="url"
          class="bg-container-2 border border-color-2 rounded-lg px-3 py-2 text-sm outline-hidden focus:border-blue-500"
          placeholder="Image URL"
        >
        <input
          v-model="newBanners[activeGroup].url"
          type="url"
          class="bg-container-2 border border-color-2 rounded-lg px-3 py-2 text-sm outline-hidden focus:border-blue-500"
          placeholder="Destination URL"
        >
        <button
          type="submit"
          class="bg-blue-500 hover:bg-blue-600 inline-flex items-center justify-center gap-1 rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors"
        >
          <Icon name="ic:round-add" class="size-4" />
          <span>Add</span>
        </button>
      </form>

      <!-- Banner List -->
      <AdminBannerSortable
        v-if="groupBanners[activeGroup].banners.length"
        :key="activeGroup"
        :banners="groupBanners[activeGroup].banners"
        @update="(idx, b) => updateBanner(activeGroup, idx, b)"
        @updatepos="(oi, ni) => updateBannerPos(activeGroup, oi, ni)"
        @remove="(idx) => removeBanner(activeGroup, idx)"
      />
      <div
        v-else
        class="bg-container border border-dashed border-color-2 rounded-2xl py-8 text-center text-sm opacity-65"
      >
        Belum ada banner untuk <span class="uppercase font-semibold">{{ activeGroup }}</span>.
      </div>
    </div>
  </div>
</template>
