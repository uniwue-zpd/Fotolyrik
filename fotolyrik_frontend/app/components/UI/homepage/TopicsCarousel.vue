<script setup lang="ts">
const keywordApi = useKeyword();
const { data: keywords } = await useAsyncData('keyword-list', keywordApi.fetchAll);
const topics = computed(() => keywords.value?.slice(0, 20));
</script>

<template>
  <section v-if="topics?.length" class="flex flex-col gap-5">
    <div class="pt-10 md:pt-6 pb-4 px-6 md:px-15">
      <h2 class="text-3xl averia-layout italic font-bold text-primary">Themen</h2>
    </div>
    <div class="flex flex-col gap-2 bg-gray-accent p-5">
      <UCarousel
        v-slot="{ item }"
        :items="topics"
        loop
        arrows
        dots
        :autoplay="{ delay: 3000 }"
        align="start"
        class="mx-14 mb-12"
        :ui="{
          item: 'basis-full sm:basis-1/2 md:basis-1/3 lg:basis-1/4',
          dot: 'size-3 rounded-none bg-white data-[state=active]:bg-[#F04E30]'
        }"
      >
        <NuxtLink
          :to="`/keywords/${item.id}`"
          :title="item.value"
          class="flex flex-col items-center gap-3"
        >
          <p class="w-full truncate text-center outfit-headline font-medium text-primary">
            {{ item.value }}
          </p>
          <span class="flex size-32 items-center justify-center bg-primary">
            <UIcon
              name="i-lucide-tag"
              class="size-12 text-white"
            />
          </span>
        </NuxtLink>
      </UCarousel>
      <div class="flex flex-row justify-center">
        <NuxtLink
          to="/keywords"
          class="inline-block px-8 py-2 outfit-headline font-semibold text-[#F04E30] bg-white p-1"
        >
          zu den Themen
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
