<script setup lang="ts">
interface CarouselItem {
  src: string;
  photopoemId: number;
  title: string;
  author: string;
  year: number;
}

// Scans selected by the project team; IDs taken from /api/photopoems/all
const items: CarouselItem[] = [
  { src: '/images/carousel/1926-03-hell-kirschblueten.jpg', photopoemId: 50, title: 'Kirschblüten', author: 'Heinz Hell', year: 1926 },
  { src: '/images/carousel/1926-03-tucholsky-nichts-anzuziehen.jpg', photopoemId: 478, title: 'Nichts anzuziehen-!', author: 'Kurt Tucholsky', year: 1926 },
  { src: '/images/carousel/1927-01-liliencron-die-muehle.jpg', photopoemId: 123, title: 'Die Mühle', author: 'Detlev von Liliencron', year: 1927 },
  { src: '/images/carousel/1928-06-anonym-wochen-ende.jpg', photopoemId: 702, title: 'Wochen-Ende', author: 'Anonym', year: 1928 },
  { src: '/images/carousel/1929-08-kaestner-eisenbahnfahrt.jpg', photopoemId: 993, title: 'Eisenbahnfahrt', author: 'Erich Kästner', year: 1929 },
  { src: '/images/carousel/1929-12-kaestner-der-weihnachtsabend-des-kellners.jpg', photopoemId: 992, title: 'Der Weihnachtsabend des Kellners', author: 'Erich Kästner', year: 1929 },
  { src: '/images/carousel/1930-10-f-h-aus-guter-familie.jpg', photopoemId: 146, title: 'Aus guter Familie', author: 'F. H.', year: 1930 },
  { src: '/images/carousel/1931-01-anonym-passionato.jpg', photopoemId: 1976, title: 'Passionato', author: 'Anonym', year: 1931 },
  { src: '/images/carousel/1933-03-hamann-auf-dem-eise.jpg', photopoemId: 97, title: 'Auf dem Eise', author: 'Edith Hamann', year: 1933 },
];
</script>

<template>
  <div class="bg-gray-accent px-14 pt-6 pb-14">
    <UCarousel
      v-slot="{ item }"
      :items="items"
      loop
      arrows
      dots
      :autoplay="{ delay: 4000 }"
      :ui="{
        item: 'basis-full sm:basis-1/2 lg:basis-1/3',
        dot: 'rounded-none data-[state=active]:bg-[#F04E30]'
      }"
    >
      <NuxtLink :to="`/photopoems/${item.photopoemId}`" class="group block">
        <img
          :src="item.src"
          :alt="`${item.title} – ${item.author}, ${item.year}`"
          class="h-80 md:h-96 w-full object-contain"
          loading="lazy"
        />
        <p class="mt-2 text-center outfit-headline text-primary group-hover:underline">
          {{ item.title }}
        </p>
      </NuxtLink>
    </UCarousel>
  </div>
</template>
