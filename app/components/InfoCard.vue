<script lang="ts" setup>
defineProps<{
  title?: string | number
  value?: string | number
  iconClass?: string
  icon: string
  tooltip?: string
}>()
</script>

<template>
  <div class="bg-container flex items-center gap-3.5 rounded-xl p-3.5 md:p-4">
    <div
      v-tooltip="tooltip"
      :class="[iconClass, tooltip ? 'cursor-help' : '']"
      class="inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-lg xl:size-11 xl:text-xl"
    >
      <Icon :name="icon" />
    </div>
    <div class="min-w-0 flex-1 text-left">
      <div v-if="value" class="truncate text-sm font-semibold xl:text-base">
        {{ value }}
      </div>
      <div class="truncate text-sm font-semibold xl:text-base">
        <slot />
      </div>
      <div v-if="title" class="truncate text-xs opacity-65 xl:text-sm">
        {{ title }}
      </div>
      <div class="truncate text-xs opacity-65 xl:text-sm">
        <slot name="title" />
      </div>
    </div>
  </div>
</template>
