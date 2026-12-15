<script setup lang="ts">
import CollectionOverview from "~/components/UI/homepage/CollectionOverview.vue";

definePageMeta({
  flushFooter: true
});

useHead(() => ({
  title: 'Fotolyrik - Startseite'
}));

const keywordApi = useKeyword();
const { data: keywords } = await useAsyncData('keyword-list', keywordApi.fetchAll);
const topics = computed(() => keywords.value?.slice(0, 20));

import { ref } from 'vue';
import "maplibre-gl/dist/maplibre-gl.css"
import Highlight from "~/components/UI/homepage/Highlight.vue";

const images = ref([
    'k-1.jpg',
    'k-2.jpg',
    'k-3.jpg',
    'k-4.jpg',
    'k-5.jpg',
    'k-6.jpg',
    'k-7.jpg',
    'k-8.jpg',
    'k-9.jpg',
    'k-10.jpg'
]);

const topicResponsiveOptions = [
  { breakpoint: '1024px', numVisible: 3, numScroll: 1 },
  { breakpoint: '768px', numVisible: 2, numScroll: 1 },
  { breakpoint: '480px', numVisible: 1, numScroll: 1 }
];

const responsiveOptions = ref([
  {
    breakpoint: '1400px',
    numVisible: 2,
    numScroll: 1
  },
  {
    breakpoint: '1199px',
    numVisible: 3,
    numScroll: 1
  },
  {
    breakpoint: '767px',
    numVisible: 2,
    numScroll: 1
  },
  {
    breakpoint: '575px',
    numVisible: 1,
    numScroll: 1
  }
]);
</script>

<template>
  <div class="flex flex-col gap-5">
   <!--
    <div class="carousel bg-gray-accent md:p-5">
      <Carousel :value="images" :numVisible="3" :numScroll="1" :responsiveOptions="responsiveOptions" circular :autoplayInterval="3000">
        <template #item="{ data }">
          <div class="p-4">
            <img :src="data" alt="image in carousel" class="w-full" />
          </div>
        </template>
      </Carousel>
    </div>
    -->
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
    <Highlight/>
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
        <Carousel :value="topics" :numVisible="4" :numScroll="1" :responsiveOptions="topicResponsiveOptions" circular :autoplayInterval="3000">
          <template #item="{ data }">
            <div class="p-2 h-full">
              <NuxtLink :to="`/keywords/${data.id}`" :title="data.value"
                class="group flex flex-col items-center justify-center gap-3 h-full rounded-md bg-default px-3 py-5 shadow-sm hover:shadow-md transition-shadow">
                <Icon name="i-material-symbols-bookmark-outline"
                  class="text-4xl md:text-5xl text-primary transition-transform group-hover:-translate-y-0.5" />
                <p class="w-full truncate text-center outfit-headline font-semibold text-primary group-hover:underline">
                  {{ data.value }}
                </p>
              </NuxtLink>
            </div>
          </template>
        </Carousel>
        <div class="flex flex-row justify-center">
          <NuxtLink to="/keywords" class="inline-block px-8 py-2 outfit-headline font-semibold text-[#F04E30] bg-white p-1">
            alle Themen
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>

<style>

.p-carousel {
  --p-carousel-indicator-width: 12px;
  --p-carousel-indicator-height: 12px;
  --p-carousel-indicator-list-gap: 5px;
  --p-carousel-indicator-border-radius: 0%;
  --p-carousel-indicator-background: #FFFFFF;
  --p-carousel-indicator-active-background: #F04E30;
}
</style>
