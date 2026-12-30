<script lang="ts" setup>
const { data, pending: pendingJiko, error: errorJiko, refresh } = await useApiFetch<MissingJiko[]>('/api/admin/missing_jikosokai')

const missingJiko = ref<MissingJiko[]>([])
watch(data, (val) => {
  missingJiko.value = val ?? []
}, { immediate: true })

function onUpdate(roomId: number) {
  missingJiko.value = missingJiko.value.filter(i => i.room_id !== roomId)
}
</script>

<template>
  <div class="space-y-6 pt-2">
    <AdminBannerSetting />

    <section class="space-y-3 border-t border-color-2 pt-5">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 text-lg font-semibold">
          <HeaderIcon icon="carbon:phrase-sentiment" color-class="bg-pink-500/15 text-pink-500" />
          <span>Missing Jikoshoukai</span>
          <span
            v-if="!pendingJiko && !errorJiko"
            class="rounded-full bg-container border border-color-2 px-2 py-0.5 text-xs font-medium opacity-75"
          >
            {{ missingJiko.length }}
          </span>
        </div>
        <button
          type="button"
          class="bg-container border border-color-2 hover:bg-hover inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors"
          @click="() => refresh()"
        >
          <Icon name="material-symbols:refresh-rounded" class="size-4" />
          <span>Refresh</span>
        </button>
      </div>

      <div v-if="errorJiko" class="bg-container border border-color-2 flex flex-col items-center justify-center gap-3 rounded-2xl py-8">
        <Image class="mx-auto aspect-square w-40 max-w-[60%] object-contain" :src="`${$imgCDN}/assets/svg/web/error.svg`" sizes="160px" fit="fill" />
        <span class="text-sm opacity-75">{{ $t("data.failed") }}</span>
      </div>
      <div v-else-if="pendingJiko && !missingJiko.length" class="flex justify-center py-8">
        <Icon name="svg-spinners:ring-resize" size="2rem" />
      </div>
      <div v-else-if="!missingJiko.length" class="bg-container border border-dashed border-color-2 rounded-2xl py-8 text-center text-sm opacity-65">
        Semua member sudah memiliki jikoshoukai.
      </div>
      <div v-else class="flex flex-col gap-3">
        <AdminMissingJikoForm
          v-for="member in missingJiko"
          :key="member.room_id"
          :member="member"
          @on-update="onUpdate"
        />
      </div>
    </section>
  </div>
</template>
