<script setup lang="ts">
import CollectionOverview from "~/components/UI/homepage/CollectionOverview.vue";
import PhotopoemCarousel from "~/components/UI/homepage/PhotopoemCarousel.vue";

definePageMeta({
  flushFooter: true
});

useHead(() => ({
  title: 'Fotolyrik - Startseite'
}));

const keywordApi = useKeyword();
const { data: keywords } = await useAsyncData('keyword-list', keywordApi.fetchAll);
const topics = computed(() => keywords.value?.slice(0, 20));

import "maplibre-gl/dist/maplibre-gl.css"
import Highlight from "~/components/UI/homepage/Highlight.vue";

const topicResponsiveOptions = [
  { breakpoint: '1024px', numVisible: 3, numScroll: 1 },
  { breakpoint: '768px', numVisible: 2, numScroll: 1 },
  { breakpoint: '480px', numVisible: 1, numScroll: 1 }
];
</script>

<template>
  <div class="flex flex-col gap-5">
    <PhotopoemCarousel/>
    <div class="intro py-10 px-6 md:px-15">
      <h1 class="text-3xl outfit-headline font-bold text-primary">
        Fotolyrik – Eine übersehene Gattung
      </h1>
    </div>
    <div class="intro px-6 md:px-15">
      <div class="md:columns-2 space-y-2 text-justify">
        <p>
          Die hier zur Verfügung gestellte Forschungsumgebung entsteht im Rahmen des DFG-Projekts
          „Das Fotogedicht in illustrierten Zeitschriften zwischen 1895 und 1945“. Sie wird fortlaufend
          erweitert und dient der Erfassung, Erschließung und Erforschung des Fotogedichts. Fotogedichte
          sind Werke aus einem lyrischen Text und mindestens einer Fotografie, die in einem konzeptionellen
          Verhältnis stehen und unter dem Gattungsbegriff Fotolyrik zusammengefasst werden; es handelt sich
          dabei um eine literatur-, medien- wie kunstwissenschaftlich bislang weitgehend unbeachtete
          multimodale Gattung an der Schnittstelle zwischen Literatur, Fotografie und illustrierter Presse.
        </p>
        <p>
          Fotogedichte erschienen ab den 1880er Jahren in illustrierten Zeitschriften und Magazinen aller
          Art, von renommierten Publikumszeitschriften über anspruchsvolle Avantgarde-Magazine bis hin zu
          Special-Interest-Publikationen. Die Gattung erlebt zwischen 1925 und 1935 einen Aufschwung und
          verliert erst mit Ende des Zweiten Weltkriegs an Popularität.
        </p>
        <p>
          Die Datenbasis der Forschungsumgebung ist bisher einmalig: Sie erschließt systematisch
          Fotogedichte, die über zahlreiche Zeitschriftenbestände hinweg verstreut sind, und macht diesen
          Bestand sicht- und erforschbar. Die Sammlung kann von Interessierten und Forschenden explorativ
          oder systematisch anhand formaler sowie inhaltlicher Metadaten durchsucht werden. Neben literatur-
          und medienwissenschaftlichen Fragestellungen eröffnet die Sammlung kulturhistorische Perspektiven.
          Die Fotogedichte zeigen, wie gesellschaftliche Umbrüche, Rollenbilder und politische Stimmungen
          zwischen Kaiserreich und Nationalsozialismus in der populären Bild- und Textkultur verhandelt
          wurden. Mit knapp 30.000 Metadateneinträgen bietet die Forschungsumgebung zugleich eine
          belastbare Grundlage für computationelle Analysen. Solche Analysen können Muster, Konjunkturen
          und Verschiebungen über Jahrzehnte und Zeitschriftenbestände hinweg sichtbar machen.
        </p>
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
          <p>
            Die Sammlung umfasst bislang 3.000 Fotogedichte aus einem Zeitraum von 1895 bis 1945. Der
            Großteil stammt aus der Zwischenkriegszeit, dem Kernbereich des DFG-Projekts. Neben
            auflagenstarken Publikumsmagazinen wie der Berliner Illustrirten Zeitung und dem Illustrierten
            Blatt finden sich avantgardistische Kunst- und Literaturzeitschriften sowie
            Special-Interest-Publikationen. Insgesamt wurden bislang Fotogedichte aus 71 Zeitschriften
            erfasst. Die Sammlung lässt sich nach Fotogedichten, Personen, Publikationsmedien und -orten
            sowie Schlagwörtern durchsuchen.
          </p>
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
            zu den Themen
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>
