<script setup lang="ts">
import MetricsBarChart from "~/components/visualizations/MetricsBarChart.vue";
import { useBreakpoints, breakpointsTailwind } from '@vueuse/core';

// Bar thickness according to design: ~24px on phones, ~36px from tablet on
const isMobile = useBreakpoints(breakpointsTailwind).smaller('md');
const photopoem_api = usePhotopoem();
const pub_medium_api = usePubMedium();
const place_api = usePlace();
const person_api = usePerson();
const keyword_api = useKeyword();

// Only totalElements is needed, so request the smallest possible page
const countPage = { page: 0, size: 1 };

const [
  { data: keywordPage },
  { data: personPage },
  { data: photopoemPage },
  { data: placePage },
  { data: pubMediumPage }
] = await Promise.all([
  useAsyncData('keyword-count', () => keyword_api.fetchPaginated(countPage)),
  useAsyncData('person-count', () => person_api.fetchPaginated(countPage)),
  useAsyncData('photopoem-count', () => photopoem_api.fetchPaginated(countPage)),
  useAsyncData('place-count', () => place_api.fetchPaginated(countPage)),
  useAsyncData('pubMedium-count', () => pub_medium_api.fetchPaginated(countPage))
]);
const keywordCount = computed(() => keywordPage.value?.totalElements ?? 0);
const personCount = computed(() => personPage.value?.totalElements ?? 0);
const photopoemCount = computed(() => photopoemPage.value?.totalElements ?? 0);
const placeCount = computed(() => placePage.value?.totalElements ?? 0);
const pubmediaCount = computed(() => pubMediumPage.value?.totalElements ?? 0);

// Same layout as the former PrimeVue chart: order, labels and colors
const chartData = computed(() => ({
  photopoems: photopoemCount.value,
  pubMedia: pubmediaCount.value,
  places: placeCount.value,
  persons: personCount.value,
  keywords: keywordCount.value
}));
const legend = {
  photopoems: 'Fotogedichte',
  pubMedia: 'Publikationsmedien',
  places: 'Orte',
  persons: 'Personen',
  keywords: 'Themen'
};
const colors = {
  photopoems: '#063D79',
  pubMedia: '#1E90FF',
  places: '#00C2A8',
  persons: '#F6A400',
  keywords: '#6B7280'
};
const hoverColors = {
  photopoems: '#1B5A9C',
  pubMedia: '#63B7FF',
  places: '#33D9C1',
  persons: '#FFBF4D',
  keywords: '#9196A0'
};
</script>

<template>
  <MetricsBarChart
    :data="chartData"
    :legend="legend"
    :colors="colors"
    :hover-colors="hoverColors"
    :bar-thickness="isMobile ? 24 : 36"
    axis
    tooltip
    :stack-mobile-labels="false"
  />
</template>
