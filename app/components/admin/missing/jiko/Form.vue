<script lang="ts" setup>
import { DeferImage } from '#components'
import { useNotifications } from '~/store/notifications'

const props = defineProps<{
  member: MissingJiko
}>()

const emit = defineEmits<{
  (e: 'onUpdate', room_id: number): void
}>()

const { addNotif } = useNotifications()

const isLoading = ref(false)
const jiko = useSessionStorage(`missing-jiko-form-${props.member.room_id}`, () => '')

const hasChanges = computed(() => jiko.value.trim().length > 0)

async function update() {
  const trimmed = jiko.value.trim()
  if (!trimmed || isLoading.value) return

  try {
    isLoading.value = true
    await $apiFetch('/api/admin/member/jikosokai', {
      method: 'POST',
      query: {
        _id: props.member.member_id,
        jiko: trimmed,
      },
    })
    jiko.value = ''
    addNotif({
      type: 'success',
      title: 'Success',
      duration: 3000,
      message: `Jiko ${props.member.name} berhasil di update!`,
    })
    emit('onUpdate', props.member.room_id)
  }
  catch (e: any) {
    addNotif({
      type: 'danger',
      title: 'Error',
      duration: 3000,
      message: e?.data?.message || e?.message || 'Gagal mengupdate jikoshoukai!',
    })
  }
  finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="bg-container border border-color-2 flex flex-col gap-3 rounded-2xl p-3 sm:flex-row sm:items-start">
    <DeferImage
      :src="member.img ?? $errorPicture"
      :alt="`${member.name} picture`"
      class="bg-container-2 border border-color-2 aspect-video w-full shrink-0 overflow-hidden rounded-xl object-cover sm:w-36 md:w-40"
    />
    <div class="flex min-w-0 flex-1 flex-col gap-2">
      <div class="truncate text-sm font-semibold md:text-base">
        {{ member.name }}
      </div>
      <div class="flex flex-col gap-2 sm:flex-row sm:items-start">
        <textarea
          v-model="jiko"
          rows="2"
          class="bg-container-2 border border-color-2 min-h-18 flex-1 resize-y rounded-lg px-3 py-2 text-sm outline-hidden focus:border-blue-500"
          placeholder="Jikoshoukai..."
        />
        <button
          :disabled="!hasChanges || isLoading"
          type="button"
          class="relative inline-flex shrink-0 items-center justify-center rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
          @click="update"
        >
          <Icon
            v-if="isLoading"
            class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            name="svg-spinners:ring-resize"
            size="1.25rem"
          />
          <span :class="{ 'opacity-0': isLoading }">Update</span>
        </button>
      </div>
    </div>
  </div>
</template>
