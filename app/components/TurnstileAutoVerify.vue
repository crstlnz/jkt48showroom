<script lang="ts" setup>
const { hasValidProof, exchangeTurnstileToken, clearProof } = useTurnstileProof()
const shouldVerify = ref(false)
const widgetRef = ref<{ reset: () => void }>()
let retryCount = 0
const MAX_RETRIES = 2

onMounted(() => {
  if (!hasValidProof()) {
    shouldVerify.value = true
  }
})

async function onVerified(token: string) {
  try {
    await exchangeTurnstileToken(token, 'recent')
    retryCount = 0
    shouldVerify.value = false
  }
  catch {
    clearProof()
    if (retryCount < MAX_RETRIES) {
      retryCount += 1
      widgetRef.value?.reset()
    }
  }
}

function onError() {
  if (retryCount < MAX_RETRIES) {
    retryCount += 1
    setTimeout(() => widgetRef.value?.reset(), 1500)
  }
}
</script>

<template>
  <div v-if="shouldVerify" class="sr-only" aria-hidden="true">
    <TurnstileWidget
      ref="widgetRef"
      action="recent"
      @verified="onVerified"
      @error="onError"
    />
  </div>
</template>
