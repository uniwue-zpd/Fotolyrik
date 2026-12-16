<script setup lang="ts">
const route = useRoute();

// Directly touches the footer (no bottom padding), e.g. the homepage.
const flushFooter = computed(() => route.meta.flushFooter === true);
</script>

<template>
  <main
    class="w-full grow max-w-285 px-3 pt-6 md:pt-10 lg:pt-14 mx-auto"
    :class="flushFooter ? 'pb-0' : 'pb-10 md:pb-14 lg:pb-20'"
  >
    <slot/>
  </main>
</template>
