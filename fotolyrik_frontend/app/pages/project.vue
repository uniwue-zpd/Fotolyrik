<script setup lang="ts">
import type { TimelineItem } from '@nuxt/ui';
import CollectionOverview from "~/components/UI/homepage/CollectionOverview.vue";
// Milestones from "Websitetexte" (TIMELINE); `month` (YYYY-MM) is only used to mark the progress
const events: (TimelineItem & { month: string })[] = [
  { month: '2023-01', date: '2023', title: 'Sichtung der Bestände und Pilotkorpus' },
  { month: '2024-07', date: '07.2024', title: 'Offizieller Projektstart' },
  { month: '2025-08', date: '08.2025', title: 'Beta-Version der Forschungsumgebung' },
  { month: '2026-03', date: '03.2026', title: 'Interdisziplinäre Tagung: Fotolyrik – Medien. Ästhetik. Kontexte.' },
  { month: '2026-12', date: '12.2026', title: 'Jahresabschlussveranstaltung im Schelling-Forum Würzburg „Zwischen Glamour und Abgrund – Fotogedichte aus der Weimarer Republik“' },
  { month: '2027-06', date: '06.2027', title: 'Veröffentlichung der Forschungsumgebung' },
].map(event => ({ ...event, icon: 'i-lucide-calendar-clock' }));

// Index of the latest milestone that has already been reached
const currentMonth = new Date().toISOString().slice(0, 7);
const currentStep = Math.max(0, events.findLastIndex(event => event.month <= currentMonth));

const timelineUi = {
  date: 'outfit-headline font-semibold text-base text-primary',
  title: 'roboto-plain text-sm font-normal'
};

// Research overview ("Forschungsbeiträge"), as supplied by the project team
const publications = [
  'Catani, Stephanie; Hufschmidt, Lisa (Hg.): Fotolyrik. Medien - Ästhetik - Kontexte. Heidelberg: Metzler 2027 [= Media. Literaturwissenschaftliche Forschungen]',
  'Catani, Stephanie: »Ich selber arbeite fast alles mit andern zusammen.« Fotografie und Lyrik bei Bertolt Brecht um 1930. In: Bettina Bannasch; Franz Fromholzer (Hg.): Brechts Gegenwart, Brechts Geschichte. Würzburg: Königshausen & Neumann 2027',
  'Will, Michael: Fotopoesie. Fotogedichte in deutschsprachigen Zeitschriften 1920–1940. Berlin/München: Deutscher Kunstverlag 2025.',
  'Will, Michael: »Vielleicht wirklich der Mühe wert.« Robert Neumanns Zeitschriftenlyrik, unter besonderer Berücksichtigung der Fotogedichte. In: Lukas Kosch; Julia Lückl; Günther Stocker (Hg.): »Ich habe zu viel Trauriges geschrieben.« Das Werk Robert Neumanns im Zeitalter der Extreme. Heidelberg/Wien 2026, S. 137–164.',
];

interface Partner {
  name: string;
  src: string;
  href: string;
  /** Only available as white (negative) logo: rendered black via Tailwind `brightness-0` */
  negative?: boolean;
}

const partners: Partner[] = [
  { name: 'Bayerische Staatsbibliothek', src: '/images/logos/logo-bsb.png', href: 'https://www.bsb-muenchen.de/' },
  { name: 'Universitätsbibliothek Heidelberg', src: '/images/logos/logo-ub-heidelberg.png', href: 'https://www.ub.uni-heidelberg.de/' },
  { name: 'SLUB Dresden', src: '/images/logos/logo-slub.png', href: 'https://www.slub-dresden.de/' },
  { name: 'ETH Zürich', src: '/images/logos/logo-eth-zuerich.png', href: 'https://ethz.ch/' },
  { name: 'Österreichische Nationalbibliothek', src: '/images/logos/logo-onb-white.png', href: 'https://www.onb.ac.at/', negative: true },
];
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-col gap-4">
      <div class="flex flex-col gap-4 px-5 md:px-15">
        <h1 class="text-3xl text-primary outfit-headline font-bold">Das Fotogedicht in illustrierten Zeitschriften zwischen 1895 und 1945</h1>
        <div class="md:columns-2 gap-x-10">
          <p class="roboto-plain text-justify mb-2">
            Das DFG-Projekt „Das Fotogedicht in illustrierten Zeitschriften zwischen 1895 und 1945“ ist am
            Lehrstuhl für Neuere deutsche Literaturwissenschaft und Medien (Leitung: Prof. Dr. Stephanie Catani)
            an der Universität Würzburg angesiedelt. Seit 2024 erfasst, erschließt und erforscht das Projektteam
            in Zusammenarbeit mit dem Zentrum für Philologie und Digitalität (ZPD) der Universität
            deutschsprachige Fotogedichte. Darunter sind multimodale Werke zu verstehen, die sich aus einem
            lyrischen Text und mindestens einer Fotografie in einem konzeptionellen Verhältnis zusammensetzen
            und unter dem Gattungsbegriff Fotolyrik zusammengefasst werden. Neben eigenen Digitalisierungen in
            den Bibliotheken und Archiven der Kooperationspartner bindet das Projekt die Bestände der
            Universitätsbibliothek Heidelberg, arthistoricum.net und ANNO (Österreichische Nationalbibliothek) ein.
          </p>
          <p class="roboto-plain text-justify mb-2">
            Fotogedichte stellen ein populärkulturelles Massenphänomen und eine ästhetisch anspruchsvolle
            Kunstform dar. So vielfältig wie die Fotogedichte selbst sind auch ihre Urheber:innen. Neben
            kanonisierten Namen wie Erich Kästner, Kurt Tucholsky oder Mascha Kaléko finden sich in der Sammlung
            Autoren, vor allem auch Autorinnen, welche die Gattung maßgeblich mitprägten, aus dem kulturellen
            Gedächtnis aber nahezu verschwunden sind, etwa Edith Hamann, Lili Grün oder Joe Lederer. Die
            Fotografien stammen sowohl von Amateur- und Pressefotograf:innen als auch von renommierten
            Künstler:innen wie Umbo, Ilse Bing oder Trude Fleischmann sowie Fotograf:innen, deren Werk durch
            spezifische Kanonisierungsverfahren, sowie (das gilt vor allem für die vielen jüdischen Akteure)
            durch Verfolgung und Exil in Vergessenheit geriet.
          </p>
          <div class="flex flex-row justify-center">
            <NuxtLink to="/photopoems" class="averia-layout font-semibold text-sm text-[#F04E30] border-2 border-[#F04E30]  p-1">
              zur Sammlung
            </NuxtLink>
          </div>
        </div>
      </div>
      <div class="flex flex-col gap-4 px-5 md:px-15">
        <h2 class="text-xl averia-layout font-bold italic text-primary">Projektfortschritt</h2>
        <UTimeline :items="events" :default-value="currentStep" orientation="horizontal" :ui="timelineUi" class="hidden md:flex w-full"/>
        <UTimeline :items="events" :default-value="currentStep" orientation="vertical" :ui="timelineUi" class="md:hidden w-full"/>
      </div>
      <div class="flex flex-col gap-4">
        <h2 class="text-2xl outfit-headline font-bold text-primary px-5 md:px-15">Forschungsbeiträge</h2>
        <div class="bg-gray-accent">
          <div class="flex flex-col gap-2 py-5 px-5 md:px-15">
            <h2 class="text-xl averia-layout font-bold italic text-primary">Artikelübersicht</h2>
            <ul class="list-disc pl-5 space-y-2 roboto-plain">
              <li v-for="publication in publications" :key="publication">{{ publication }}</li>
            </ul>
          </div>
        </div>
      </div>
      <div class="flex flex-col gap-4 px-5 md:px-15">
        <h2 class="text-2xl outfit-headline font-bold text-primary">Fotolyrik in Zahlen</h2>
        <CollectionOverview/>
      </div>
      <div class="flex flex-col gap-4">
        <h2 class="text-2xl outfit-headline font-bold text-primary px-5 md:px-15">Kooperationspartner</h2>
        <div class="bg-gray-accent">
          <div class="grid grid-cols-2 md:grid-cols-5 gap-4 px-5 md:px-15 py-5">
            <a
                v-for="partner in partners"
                :key="partner.name"
                :href="partner.href"
                target="_blank"
                rel="noopener noreferrer"
                :title="partner.name"
                class="flex items-center justify-center h-24 p-4 bg-white shadow-sm"
            >
              <img
                  :src="partner.src"
                  :alt="partner.name"
                  class="h-full max-h-14 w-full object-contain"
                  :class="{ 'brightness-0': partner.negative }"
                  loading="lazy"
              />
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
