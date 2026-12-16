<script setup lang="ts">
import GeneralSearch from "~/components/UI/GeneralSearch.vue";
import type { NavigationMenuItem } from '@nuxt/ui';

const collectionChildren: NavigationMenuItem[] = [
  { label: 'Fotogedichte', to: '/photopoems', icon: 'i-lucide-images' },
  { label: 'Publikationsmedien', to: '/publication_media', icon: 'i-lucide-newspaper' },
  { label: 'Personen', to: '/persons', icon: 'i-lucide-users' },
  { label: 'Schlagwörter', to: '/keywords', icon: 'i-lucide-tags' },
  { label: 'Orte', to: '/places', icon: 'i-lucide-map-pin' },
];

const collectionMenu: NavigationMenuItem[] = [{
  label: 'Sammlung',
  to: '/photopoems',
  children: collectionChildren,
}];

const mobileMenu: NavigationMenuItem[] = [
  { label: 'Projekt', to: '/project', icon: 'i-lucide-info' },
  { label: 'Sammlung', icon: 'i-lucide-library', defaultOpen: true, children: collectionChildren },
  { label: 'Kontakt', to: '/contact', icon: 'i-lucide-mail' },
];

// Desktop/tablet menu item styling
const navLinkClass = 'md:text-[15px] md:tracking-[0.12em] md:px-3 lg:text-base lg:tracking-[0.15em] lg:px-7';

const mobileMenuOpen = ref(false);

const route = useRoute();
watch(() => route.fullPath, () => { mobileMenuOpen.value = false; });
</script>

<template>
  <header class="bg-primary relative z-40 h-18 md:h-24 lg:h-31.5">
    <div class="flex flex-row justify-between items-center h-full max-w-285 mx-auto px-3">
      <NuxtLink to="/" class="shrink-0">
        <img class="h-9 md:h-11 lg:h-12 w-auto" src="/fl_wortmarke-blaugrau.svg" alt="logo">
      </NuxtLink>
      <div class="flex flex-row items-center space-x-2">
        <GeneralSearch />
        <NuxtLink to="/project" class="hidden md:inline outfit-headline text-white" :class="navLinkClass">Projekt</NuxtLink>
        <UNavigationMenu
          :items="collectionMenu"
          content-orientation="vertical"
          :delay-duration="0"
          class="hidden md:flex"
          :ui="{
            link: `outfit-headline font-normal text-white hover:text-white data-[state=open]:text-white py-0 before:bg-transparent hover:before:bg-transparent data-[state=open]:before:bg-transparent ${navLinkClass}`,
            linkTrailingIcon: 'size-4 text-white',
            viewportWrapper: 'w-60 start-1/2 -translate-x-1/2 z-50',
            content: 'p-1',
            childLink: 'px-3 py-2'
          }"
        />
        <NuxtLink to="/contact" class="hidden md:inline outfit-headline text-white" :class="navLinkClass">Kontakt</NuxtLink>
        <UPopover :content="{ align: 'end', sideOffset: 8 }">
          <UButton
            icon="i-lucide-user"
            variant="link"
            aria-label="Anmeldebereich öffnen"
            class="text-white hover:text-white cursor-pointer"
          />
          <template #content>
            <div class="p-4 text-sm roboto-plain">Hier entsteht der Anmeldebereich</div>
          </template>
        </UPopover>
        <UIButtonsDarkThemeToggle/>

        <USlideover v-model:open="mobileMenuOpen" side="right" title="Menü" class="md:hidden">
          <UButton
            icon="i-lucide-menu"
            variant="link"
            aria-label="Menü öffnen"
            class="md:hidden text-white hover:text-white"
          />
          <template #body>
            <UNavigationMenu
              :items="mobileMenu"
              orientation="vertical"
              :ui="{ link: 'outfit-headline text-base py-2', childLink: 'py-2' }"
            />
          </template>
        </USlideover>
      </div>
    </div>
  </header>
</template>
