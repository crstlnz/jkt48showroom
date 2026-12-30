<script lang="ts" setup>
defineProps<{
  title: string
  icon: string
  iconClass?: string
  colorClass?: string
}>()
</script>

<template>
  <div class="bg-container flex flex-col gap-2 rounded-xl p-2.5 md:p-3">
    <div class="flex items-center gap-2">
      <HeaderIcon :icon="icon" :color-class="colorClass || iconClass || 'bg-sky-500/15 text-sky-400'" />
      <h2 class="text-base font-bold md:text-lg">
        {{ title }}
      </h2>
    </div>
    <slot />
  </div>
</template>
