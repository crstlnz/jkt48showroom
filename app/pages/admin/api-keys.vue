<script lang="ts" setup>
import { useNotifications } from '~/store/notifications'

interface ApiKeyItem {
  _id: string
  keyPrefix: string
  name: string
  active: boolean
  expiresAt?: string | null
  usageCount: number
  lastUsedAt?: string | null
  lastUsedPath?: string | null
  lastUsedIp?: string | null
  note?: string
  canCopy?: boolean
  createdAt: string
}

const { data: keys, pending, refresh } = await useApiFetch<ApiKeyItem[]>('/api/admin/api_keys', { server: false })
const { addNotif } = useNotifications()
const name = ref('')
const note = ref('')
const expiresAt = ref('')
const generatedKey = ref('')
const creating = ref(false)
const refreshing = ref(false)
const copyingId = ref<string | null>(null)

function isExpired(key: ApiKeyItem) {
  return !!key.expiresAt && new Date(key.expiresAt) < new Date()
}

async function createKey() {
  if (!name.value.trim()) {
    addNotif({ type: 'danger', message: 'Nama API key wajib diisi.' })
    return
  }
  try {
    creating.value = true
    const result = await $apiFetch<{ key: string }>('/api/admin/api_keys', {
      method: 'POST',
      body: {
        name: name.value.trim(),
        note: note.value.trim() || undefined,
        expiresAt: expiresAt.value
          ? new Date(expiresAt.value).toISOString()
          : undefined,
      },
    })
    generatedKey.value = result.key
    name.value = ''
    note.value = ''
    expiresAt.value = ''
    await refresh()
    addNotif({ type: 'success', message: 'API key berhasil dibuat.' })
  }
  catch {
    addNotif({ type: 'danger', message: 'Gagal membuat API key.' })
  }
  finally {
    creating.value = false
  }
}

async function toggleKey(key: ApiKeyItem) {
  try {
    await $apiFetch(`/api/admin/api_keys/${key._id}`, {
      method: 'PATCH',
      body: { active: !key.active },
    })
    await refresh()
    addNotif({
      type: 'success',
      message: key.active ? 'API key dinonaktifkan.' : 'API key diaktifkan.',
    })
  }
  catch {
    addNotif({ type: 'danger', message: 'Gagal mengubah status API key.' })
  }
}

async function revokeKey(key: ApiKeyItem) {
  try {
    await $apiFetch(`/api/admin/api_keys/${key._id}`, { method: 'DELETE' })
    await refresh()
    addNotif({ type: 'success', message: 'API key dihapus.' })
  }
  catch {
    addNotif({ type: 'danger', message: 'Gagal menghapus API key.' })
  }
}

async function copyKey() {
  await navigator.clipboard.writeText(generatedKey.value)
  addNotif({ type: 'success', message: 'API key disalin.' })
}

async function copyExistingKey(key: ApiKeyItem) {
  if (!key.canCopy || copyingId.value) return
  try {
    copyingId.value = key._id
    const result = await $apiFetch<{ key: string }>(`/api/admin/api_keys/${key._id}/reveal`)
    await navigator.clipboard.writeText(result.key)
    addNotif({ type: 'success', message: `API key "${key.name}" disalin.` })
  }
  catch {
    addNotif({ type: 'danger', message: 'Gagal menyalin API key.' })
  }
  finally {
    copyingId.value = null
  }
}

async function refreshData() {
  try {
    refreshing.value = true
    await refresh()
  }
  catch {
    addNotif({ type: 'danger', message: 'Gagal memuat ulang data API key.' })
  }
  finally {
    refreshing.value = false
  }
}

definePageMeta({ middleware: 'admin' })
</script>

<template>
  <LayoutRow title="API Keys">
    <div class="space-y-4 px-3 md:px-4 pb-5">
      <div class="flex items-center justify-end gap-3">
        <button type="button" :disabled="refreshing" class="bg-container rounded-xl px-3 py-2 text-sm hover:bg-hover disabled:opacity-50 flex items-center gap-0.5" @click="refreshData">
          <Icon :name="refreshing ? 'svg-spinners:ring-resize' : 'solar:refresh-bold'" class="mr-1" />
          Refresh
        </button>
      </div>

      <form class="bg-container space-y-4 rounded-xl p-4" @submit.prevent="createKey">
        <div class="flex items-center gap-2 text-lg font-bold">
          <Icon name="solar:key-minimalistic-square-3-bold" />
          Buat API key baru
        </div>
        <label class="block text-sm">
          Nama
          <input v-model="name" required maxlength="100" placeholder="Contoh: Frontend SSR" class="bg-container-2 mt-1 w-full rounded-lg px-3 py-2 outline-none">
        </label>
        <label class="block text-sm">
          Catatan <span class="opacity-70">(opsional)</span>
          <input v-model="note" maxlength="300" placeholder="Contoh: Dipakai untuk bypass /recent SSR" class="bg-container-2 mt-1 w-full rounded-lg px-3 py-2 outline-none">
        </label>
        <label class="block text-sm">
          Berlaku sampai <span class="opacity-70">(opsional, kosongkan untuk tanpa batas)</span>
          <input v-model="expiresAt" type="datetime-local" class="bg-container-2 mt-1 w-full rounded-lg px-3 py-2 outline-none">
        </label>
        <button type="submit" :disabled="creating" class="rounded-xl bg-blue-500 px-4 py-2 text-sm text-white disabled:opacity-50">
          {{ creating ? 'Membuat...' : 'Buat key' }}
        </button>
      </form>

      <div v-if="generatedKey" class="rounded-xl border border-yellow-500/50 bg-yellow-500/10 p-4">
        <div class="text-sm font-bold">
          Salin key ini sekarang — key hanya ditampilkan sekali.
        </div>
        <div class="mt-2 flex items-center gap-2">
          <code class="bg-container flex-1 overflow-x-auto rounded-lg px-3 py-2 text-sm">{{ generatedKey }}</code>
          <button type="button" class="rounded-lg bg-container px-3 py-2 hover:bg-hover" title="Copy key" @click="copyKey">
            <Icon name="solar:copy-bold" />
          </button>
        </div>
      </div>

      <div v-if="pending" class="py-8 text-center">
        <Icon name="svg-spinners:ring-resize" size="1.5rem" />
      </div>
      <div v-else-if="!keys?.length" class="bg-container rounded-xl p-4 text-center text-sm opacity-70">
        Belum ada API key.
      </div>
      <div v-else class="space-y-3">
        <div v-for="key in keys" :key="key._id" class="bg-container flex flex-wrap items-center gap-3 rounded-xl p-4">
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2">
              <span class="truncate font-medium">{{ key.name }}</span>
              <code class="bg-container-2 rounded px-1.5 py-0.5 text-xs opacity-70">{{ key.keyPrefix }}•••</code>
            </div>
            <div v-if="key.note" class="mt-1 text-xs opacity-70">
              {{ key.note }}
            </div>
            <div class="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs opacity-70">
              <span>Expire: {{ key.expiresAt ? new Date(key.expiresAt).toLocaleString() : 'Tidak ada' }}</span>
              <span class="text-green-500">{{ key.usageCount.toLocaleString() }} hits</span>
              <span v-if="key.lastUsedAt">Terakhir: {{ new Date(key.lastUsedAt).toLocaleString() }}</span>
              <span v-if="key.lastUsedPath" class="font-mono">{{ key.lastUsedPath }}</span>
              <span v-if="key.lastUsedIp" class="font-mono">{{ key.lastUsedIp }}</span>
            </div>
          </div>
          <span
            class="rounded-full px-2 py-1 text-xs"
            :class="isExpired(key) ? 'bg-red-500/15 text-red-500' : key.active ? 'bg-blue-500/15 text-blue-500' : 'bg-gray-500/15 text-gray-400'"
          >
            {{ isExpired(key) ? 'Expired' : key.active ? 'Aktif' : 'Nonaktif' }}
          </span>
          <button
            v-if="key.canCopy"
            type="button"
            :disabled="copyingId === key._id"
            class="rounded-lg p-2 hover:bg-hover disabled:opacity-50"
            title="Copy API key"
            @click="copyExistingKey(key)"
          >
            <Icon :name="copyingId === key._id ? 'svg-spinners:ring-resize' : 'solar:copy-bold'" />
          </button>
          <button
            type="button"
            class="rounded-lg p-2 hover:bg-hover"
            :class="key.active ? 'text-yellow-500' : 'text-green-500'"
            :title="key.active ? 'Nonaktifkan key' : 'Aktifkan key'"
            @click="toggleKey(key)"
          >
            <Icon :name="key.active ? 'solar:pause-circle-bold' : 'solar:play-circle-bold'" />
          </button>
          <button type="button" class="rounded-lg p-2 text-red-500 hover:bg-hover" title="Hapus key" @click="revokeKey(key)">
            <Icon name="solar:trash-bin-trash-bold" />
          </button>
        </div>
      </div>
    </div>
  </LayoutRow>
</template>
