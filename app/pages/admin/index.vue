<script lang="ts" setup>
definePageMeta({ middleware: 'admin' })

const adminMenus = [
  { label: 'Input Data', to: '/admin/input/showroom', icon: 'solar:add-square-bold-duotone' },
  { label: 'Missing JKT48 Id', to: '/admin/missing_jkt48id', icon: 'material-symbols:badge-outline-rounded' },
  { label: 'Event', to: '/admin/event', icon: 'solar:calendar-bold-duotone' },
  { label: 'Setlist', to: '/admin/setlist', icon: 'ph:music-notes-duotone' },
  { label: 'Showroom', to: '/admin/member', icon: 'solar:videocamera-record-bold-duotone' },
  { label: 'Stage48', to: '/admin/stage48', icon: 'fluent:people-12-filled' },
  { label: 'Beta', to: '/admin/beta', icon: 'solar:shield-keyhole-bold-duotone' },
  { label: 'API Keys', to: '/admin/api-keys', icon: 'solar:key-bold-duotone' },
  { label: 'Fans List', to: '/fans', icon: 'solar:users-group-rounded-bold-duotone' },
]
</script>

<template>
  <LayoutRow title="Admin">
    <div class="space-y-4 px-4 pb-6">
      <div class="flex flex-wrap gap-2">
        <NuxtLink
          v-for="item in adminMenus"
          :key="item.to"
          :to="item.to"
          class="bg-container border border-color-2 hover:bg-hover hover:border-color-1 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors"
        >
          <Icon :name="item.icon" class="size-4 opacity-75" />
          <span>{{ item.label }}</span>
        </NuxtLink>
        <ButtonPost
          url="/api/admin/clear_cache"
          class="bg-red-500/15 border border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors"
        >
          <Icon name="material-symbols:delete-sweep-rounded" class="size-4" />
          <span>Clear Cache</span>
        </ButtonPost>
      </div>
      <div class="border-t border-color-2 pt-2">
        <AdminMissingJiko />
      </div>
    </div>
    <template #sidebar>
      <ClientOnly>
        <template #fallback>
          <div class="bg-container w-full aspect-4/5 rounded-xl animate-pulse xl:mt-4" />
          <div class="bg-container w-full aspect-4/12 rounded-xl animate-pulse" />
        </template>
        <HomeLiveNowSide class="mt-4" />
        <HomeRecents />
      </ClientOnly>
    </template>
  </LayoutRow>
</template>
