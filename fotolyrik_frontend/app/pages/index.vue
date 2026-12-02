<script setup lang="ts">
import CollectionOverview from "~/components/UI/homepage/CollectionOverview.vue";

useHead(() => ({
  title: 'Fotolyrik - Startseite'
}));

const keywordApi = useKeyword();
const { data: keywords } = await useAsyncData('keyword-list', keywordApi.fetchAll);
const topics = computed(() => keywords.value?.slice(0, 20));

import { ref } from 'vue';
import "maplibre-gl/dist/maplibre-gl.css"
import Highlight from "~/components/UI/homepage/Highlight.vue";
import { AccessLevel } from "~/utils/types";

const { data: homepageSelections, error: selectionError } = await useAsyncData("homepage-selections", async () => {
  const selections = await usePhotopoemSelection().fetchAll();
  const highlights = selections.filter(selection => selection.type === "HIGHLIGHT");
  if (highlights.length > 1) throw new Error("Multiple highlights are configured");
  const photopoems = await Promise.all(selections.map(selection => usePhotopoem().fetchById(selection.photopoemId)));
  const highlightIndex = selections.findIndex(selection => selection.type === "HIGHLIGHT");
  const carousel = selections.flatMap((selection, index) => {
    if (selection.type !== "CAROUSEL") return [];
    const photopoem = photopoems[index];
    if (!photopoem || photopoem.imagesVisible !== AccessLevel.PUBLIC || !photopoem.images?.length) {
      throw new Error(`Carousel photopoem ${selection.photopoemId} has no public image`);
    }
    return [photopoem];
  });
  return { highlight: highlightIndex < 0 ? null : photopoems[highlightIndex] ?? null, carousel };
});

const brokenImages = ref<number[]>([]);
function onImageError(id: number) {
  console.error(`Das Bild für Fotogedicht ${id} konnte nicht geladen werden.`);
  brokenImages.value.push(id);
}
</script>

<template>
  <div class="flex flex-col gap-5">
    <p v-if="selectionError" class="roboto-plain px-6 text-error">
      Highlight und Karussell konnten nicht geladen werden.
    </p>
    <div v-if="homepageSelections?.carousel.length" class="bg-gray-accent md:p-5 max-xl:mx-15">
      <UCarousel v-slot="{ item }" :items="homepageSelections.carousel"
        :ui="{ item: 'basis-full sm:basis-1/2 lg:basis-1/3' }" class="w-full" :autoplay="{ delay: 3000 }" arrows>
        <NuxtLink :to="`/photopoems/${item.id}`" class="flex flex-col gap-2 p-4 h-full">
          <img v-if="!brokenImages.includes(item.id) && item.images" :src="`/api/files/${item.images[0]?.id}/content`"
            :alt="item.title || item.altTitle || 'Fotogedicht'" class="w-full rounded-lg object-cover"
            @error="onImageError(item.id)" />
          <span v-else class="roboto-plain text-gray-500">Das Bild konnte nicht geladen werden.</span>
          <span class="outfit-headline font-bold text-primary">{{ item.title || item.altTitle || 'Ohne Titel' }}</span>
        </NuxtLink>
      </UCarousel>
    </div>
    <div class="intro py-10 px-6 md:px-15">
      <h1 class="text-3xl outfit-headline font-bold text-primary">
        Fotolyrik in illustrierten Zeitschriften zwischen 1895 und 1945
      </h1>
    </div>
    <div class="intro px-6 md:px-15">
      <div class="md:columns-2 space-y-2< text-justify">
        <div>
          1 Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod
          tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et
          accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est
          Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur sadipscing elitr,
          sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.
          At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata
          sanctus est Lorem ipsum dolor sit amet.
        </div>
        <div>
          2 Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod
          tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et
          accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est
          Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur sadipscing elitr,
          sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.
          At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata
          sanctus est Lorem ipsum dolor sit amet.
        </div>
        <div>
          3 Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod
          tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et
          accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est
          Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur sadipscing elitr,
          sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.
          At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata
          sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur sadipscing elitr,
          sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.
          At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata
          sanctus est Lorem ipsum dolor sit amet.
        </div>
        <div class="flex flex-row justify-center">
          <NuxtLink to="/project" class="averia-layout font-semibold text-sm text-[#F04E30] border-2 border-[#F04E30]  p-1">
            Das Projekt
          </NuxtLink>
        </div>
      </div>
    </div>
    <div class="py-8 px-6 md:px-15">
      <h1 class="text-3xl outfit-headline font-bold text-primary">Sammlung</h1>
    </div>
    <Highlight v-if="homepageSelections?.highlight" :highlight="homepageSelections.highlight" />
    <div class="title py-8 pt-7 px-6 md:px-15">
      <h2 class="text-3xl averia-layout italic font-bold text-primary">Fotolyrik in Zahlen</h2>
    </div>
    <div class="analytics px-6 md:px-15">
      <div class="flex flex-col gap-2">
        <CollectionOverview/>
        <div class="py-8">
        <div class="md:columns-2 space-y-8 gap-x-10 text-justify">
          <div>
            Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod
            tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et
            accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est
            Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur sadipscing elitr,
            sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua.
            At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata
            sanctus est Lorem ipsum dolor sit amet.
          </div>
          <div class="justify-self-center pt-5 order-last">
          <NuxtLink to="/photopoems" class="text-xl border-2 border-solid border-spacing-2 border-[#F04E30] text-[#F04E30] averia-layout px-6 py-2">
            zur Sammlung
          </NuxtLink>
          </div>
        </div>
        </div>
      </div>
    </div>
    <div class="title pt-10 md:pt-6 pb-4 px-6 md:px-15">
      <h2 class="text-3xl averia-layout italic font-bold text-primary">Themen</h2>
    </div>
    <div class="topics bg-gray-accent p-5">
      <div class="flex flex-col gap-2">
        <UCarousel v-slot="{ item }" :items="topics" :ui="{ item: 'basis-full sm:basis-1/2 lg:basis-1/4' }" arrows
          class="w-full" :autoplay="{ delay: 3000 }">
          <NuxtLink :to="`/keywords/${item.id}`" :title="item.value"
            class="group flex flex-col items-center justify-center gap-3 h-full rounded-md bg-default px-3 py-5 shadow-sm hover:shadow-md transition-shadow p-2">
            <Icon name="i-material-symbols-bookmark-outline"
              class="text-4xl md:text-5xl text-primary transition-transform group-hover:-translate-y-0.5" />
            <p class="w-full truncate text-center outfit-headline font-semibold text-primary group-hover:underline">
              {{ item.value }}
            </p>
          </NuxtLink>
        </UCarousel>
        <div class="flex flex-row justify-center">
          <NuxtLink to="/keywords"
            class="inline-block px-8 py-2 outfit-headline font-semibold text-[#F04E30] bg-white p-1">
            alle Themen
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>
