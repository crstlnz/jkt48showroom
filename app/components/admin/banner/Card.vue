<script lang="ts" setup>
const props = defineProps<{ banner: BannerWithId }>()
const emit = defineEmits<{
  (e: 'remove'): void
  (e: 'update', banner: BannerWithId): void
}>()

const isEdit = ref(false)
const imgError = ref(false)

watch(() => props.banner.img, () => {
  imgError.value = false
})

function updateField(field: 'title' | 'img' | 'url', value: string) {
  emit('update', { ...props.banner, [field]: value })
}
</script>

<template>
  <div class="bg-container border border-color-2 rounded-2xl overflow-hidden transition-colors">
    <div class="flex items-center gap-2 p-2.5">
      <button
        type="button"
        aria-label="Drag to reorder"
        class="banner-drag-handle cursor-grab active:cursor-grabbing rounded-lg p-1.5 opacity-50 hover:bg-hover hover:opacity-100 shrink-0"
      >
        <Icon name="material-symbols:drag-indicator" class="size-5" />
      </button>

      <a
        :href="banner.url"
        target="_blank"
        rel="noopener noreferrer"
        class="bg-container-2 border border-color-2 block aspect-16/6 w-28 sm:w-36 shrink-0 overflow-hidden rounded-lg"
      >
        <img
          v-if="banner.img && !imgError"
          :src="banner.img"
          :alt="banner.title"
          class="h-full w-full object-cover"
          @error="imgError = true"
        >
        <div v-else class="flex h-full w-full items-center justify-center text-xs opacity-50">
          No preview
        </div>
      </a>

      <div class="min-w-0 flex-1">
        <div class="truncate text-sm font-semibold">
          {{ banner.title || '(Untitled)' }}
        </div>
        <a
          :href="banner.url"
          target="_blank"
          rel="noopener noreferrer"
          class="block truncate text-xs opacity-65 hover:text-blue-400 hover:opacity-100"
        >
          {{ banner.url }}
        </a>
      </div>

      <div class="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          :aria-label="isEdit ? 'Close edit' : 'Edit'"
          class="inline-flex size-8 items-center justify-center rounded-lg bg-blue-500/15 text-blue-500 hover:bg-blue-500 hover:text-white transition-colors"
          @click="isEdit = !isEdit"
        >
          <Icon :name="isEdit ? 'material-symbols:close-rounded' : 'material-symbols:edit'" class="size-4" />
        </button>
        <button
          type="button"
          aria-label="Remove"
          class="inline-flex size-8 items-center justify-center rounded-lg bg-red-500/15 text-red-500 hover:bg-red-500 hover:text-white transition-colors"
          @click="emit('remove')"
        >
          <Icon name="material-symbols:delete-rounded" class="size-4" />
        </button>
      </div>
    </div>

    <div v-if="isEdit" class="border-t border-color-2 bg-container-2/40 p-3 space-y-2">
      <div class="flex items-center gap-2">
        <label class="w-14 shrink-0 text-xs font-medium opacity-70">Title</label>
        <input
          :value="banner.title"
          type="text"
          class="bg-container border border-color-2 flex-1 rounded-lg px-2.5 py-1.5 text-sm outline-hidden focus:border-blue-500"
          @input="(e) => updateField('title', (e.target as HTMLInputElement).value)"
        >
      </div>
      <div class="flex items-center gap-2">
        <label class="w-14 shrink-0 text-xs font-medium opacity-70">Image</label>
        <input
          :value="banner.img"
          type="url"
          class="bg-container border border-color-2 flex-1 rounded-lg px-2.5 py-1.5 text-sm outline-hidden focus:border-blue-500"
          @input="(e) => updateField('img', (e.target as HTMLInputElement).value)"
        >
      </div>
      <div class="flex items-center gap-2">
        <label class="w-14 shrink-0 text-xs font-medium opacity-70">URL</label>
        <input
          :value="banner.url"
          type="url"
          class="bg-container border border-color-2 flex-1 rounded-lg px-2.5 py-1.5 text-sm outline-hidden focus:border-blue-500"
          @input="(e) => updateField('url', (e.target as HTMLInputElement).value)"
        >
      </div>
    </div>
  </div>
</template>
