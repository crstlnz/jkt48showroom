<script lang="ts" setup>
import { MemberSideLiveCard } from '#components'
import { useOnLives } from '~/store/onLives'

const onLives = useOnLives()
const { data, pending, hasLives } = storeToRefs(onLives)
</script>

<template>
  <HomeContainer title="Now Live" icon-class="bg-red-500">
    <div v-if="pending && data == null" class="flex py-10 w-full items-center justify-center">
      <Icon name="svg-spinners:90-ring-with-bg" size="2rem" />
    </div>
    <div v-else-if="hasLives && data" class="flex flex-col">
      <MemberSideLiveCard
        v-for="live in data"
        :key="live.type === 'youtube' ? live.etag : `${live.type}-${live.url_key ?? live.room_id}`"
        :live="{
          img: live.type === 'youtube' ? live.thumbnails.medium.url : live.img,
          started_at: live.type === 'youtube' ? null : new Date(live.started_at),
          is_premium: live.type === 'youtube' ? false : live.is_premium || false,
          name: live.type === 'youtube' ? live.title : live.name,
          type: live.type,
          url: live.type === 'youtube' ? live.url : (live.type === 'showroom' ? (live.url_key ?? '0') : `${live.url_key}/idn`),
        }"
      />
    </div>
    <div v-else class="flex flex-col items-center gap-2 py-6 text-center">
      <Image
        class="mx-auto aspect-square w-36 max-w-[60%] object-contain"
        alt="No member onlive"
        :src="`${$imgCDN}/assets/svg/web/space_copy.svg`"
        sizes="160px"
        fit="fill"
      />
      <span class="text-sm opacity-75">{{ $t("nolive") }}</span>
    </div>
  </HomeContainer>
</template>
