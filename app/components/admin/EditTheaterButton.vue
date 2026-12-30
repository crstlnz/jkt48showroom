<script lang="ts" setup>
import { useNotifications } from '~/store/notifications'

type JKT48SetlistWithId = JKT48.Setlist & { _id: string }

const props = defineProps<{
  theaterData: IApiTheaterDetail
}>()

const { user } = useAuth()

const openDialog = ref(false)
const openSetlistDialog = ref(false)
const pending = ref(true)
const theaterData = ref<JKT48.Theater | null>()
const jkt48members = ref<JKT48.Member[] | null>()
const setlistData = ref<JKT48SetlistWithId | null>(null)
const { addNotif } = useNotifications()

async function getData() {
  pending.value = true
  try {
    theaterData.value = await $apiFetch<JKT48.Theater>(`/api/admin/theater/${props.theaterData.id}`)
    jkt48members.value = await $apiFetch<JKT48.Member[]>(`/api/admin/jkt48member`)
  }
  catch {
    openDialog.value = false
    addNotif({
      message: 'Failed to get data!',
      type: 'danger',
    })
  }
  pending.value = false
}

async function openEditSetlist() {
  const pageSetlist = props.theaterData.setlist as Partial<JKT48SetlistWithId> | null | undefined
  const candidates = [
    theaterData.value?.setlistId,
    pageSetlist?._id,
    pageSetlist?.id,
    pageSetlist?.setlist_id,
  ].filter((v): v is string => Boolean(v))
  const normalizedTitle = (theaterData.value?.title || props.theaterData.title || '')
    .toLowerCase()
    .replaceAll(' ', '')
    .trim()

  try {
    const setlists = await $apiFetch<JKT48SetlistWithId[]>('/api/admin/setlist')
    const found = setlists.find(s =>
      candidates.includes(s._id)
      || candidates.includes(s.id)
      || (s.setlist_id ? candidates.includes(s.setlist_id) : false)
      || (normalizedTitle ? s.id === normalizedTitle : false),
    )
    if (!found) {
      addNotif({
        message: 'Setlist tidak ditemukan!',
        type: 'danger',
      })
      return
    }
    setlistData.value = found
    openDialog.value = false
    openSetlistDialog.value = true
  }
  catch {
    addNotif({
      message: 'Gagal memuat data setlist!',
      type: 'danger',
    })
  }
}

function edit() {
  openDialog.value = true
  getData()
}

function onDismiss() {
  openDialog.value = false
}

function onSetlistDismiss() {
  openSetlistDialog.value = false
  setlistData.value = null
}
</script>

<template>
  <div v-if="user?.is_admin">
    <Transition name="fade">
      <TheaterEdit
        v-if="openDialog"
        :pending="pending"
        :theater="theaterData"
        :jkt48members="jkt48members"
        @dismiss="onDismiss"
        @edit-setlist="openEditSetlist"
      />
    </Transition>
    <Transition name="fade">
      <SetlistForm
        v-if="openSetlistDialog"
        :setlist="setlistData"
        @on-dismiss="onSetlistDismiss"
      />
    </Transition>
    <button v-ripple type="button" class="bg-blue-500 rounded-xl px-3 py-0.5 text-sm flex items-center justify-center text-blue-50" @click="edit">
      Edit Theater
    </button>
  </div>
</template>
