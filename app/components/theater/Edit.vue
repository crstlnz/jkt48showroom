<script setup lang="ts">
defineProps<{
  theater?: JKT48.Theater | null
  jkt48members?: JKT48.Member[] | null
  pending: boolean
}>()
const emit = defineEmits<{
  (e: 'dismiss'): void
  (e: 'editSetlist'): void
}>()

const editDialog = ref()

onClickOutside(editDialog, () => {
  emit('dismiss')
})
</script>

<template>
  <div class="fixed inset-0 bg-black/50 z-aboveNav">
    <div ref="editDialog" class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-container rounded-xl p-5 w-162.5 max-w-[95%]">
      <div v-if="pending">
        <Spinner />
      </div>
      <TheaterForm v-else-if="theater" :theater="theater" :jkt48members="jkt48members ?? []" @dismiss="$emit('dismiss')" @edit-setlist="$emit('editSetlist')" />
      <div v-else>
        Tidak ada data!
      </div>
    </div>
  </div>
</template>
