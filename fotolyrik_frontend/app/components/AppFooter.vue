<script setup lang="ts">
import { ref } from "vue";

const toast = useToast();
const email = 'email@uni-wuerzburg.de';
const phone = '+49123456789'
const date = ref(new Date().getFullYear());

function copy_to_clipboard(copy_item: string) {
  navigator.clipboard.writeText(copy_item)
  toast.add({ description: 'In die Zwischenablage kopiert', duration: 3000 })
}
</script>

<template>
  <footer class="flex flex-col roboto-plain">
    <div class="bg-primary">
      <div class="flex flex-col gap-6 md:flex-row md:justify-between md:items-center max-w-285 lg:min-h-53.25 text-white px-3 py-8 md:py-10 lg:py-11 mx-auto">
        <div class="flex flex-row justify-between md:space-x-10">
          <div class="flex flex-col gap-2 text-base tracking-[0.03em]">
            <p class="text-xl md:text-[1.375rem] lg:text-2xl leading-[1.4] mb-1 outfit-headline">Fotolyrik</p>
            <NuxtLink to="/project" class="text-white">Projekt</NuxtLink>
            <NuxtLink to="/photopoems" class="text-white">Sammlung</NuxtLink>
            <NuxtLink to="/faq" class="text-white">FAQ</NuxtLink>
          </div>
          <div class="flex flex-col gap-2 text-base tracking-[0.03em]">
            <p class="text-xl md:text-[1.375rem] lg:text-2xl leading-[1.4] mb-1 outfit-headline">Kontakt</p>
            <div class="flex items-center gap-2">
              <a v-bind:href="'mailto:' + email" class="text-white">{{ email }}</a>
              <UButton
                icon="i-lucide-copy"
                variant="link"
                size="xs"
                aria-label="E-Mail-Adresse kopieren"
                class="p-0 text-white hover:text-white/80 cursor-pointer"
                @click="copy_to_clipboard(email)"
              />
            </div>
            <div class="flex items-center gap-2">
              <a v-bind:href="'tel:' + phone" class="text-white">{{ phone }}</a>
              <UButton
                icon="i-lucide-copy"
                variant="link"
                size="xs"
                aria-label="Telefonnummer kopieren"
                class="p-0 text-white hover:text-white/80 cursor-pointer"
                @click="copy_to_clipboard(phone)"
              />
            </div>
            <NuxtLink to="/contact" class="text-white">Kontaktformular</NuxtLink>
          </div>
        </div>
        <div class="flex flex-row justify-between md:space-x-10 md:justify-end">
          <div class="flex flex-col justify-center">
            <a href="https://www.dfg.de/de" target="_blank" rel="noopener noreferrer">
              <img class="h-5.5 lg:h-6.25 w-auto" src="/images/logos/logo-dfg-white.png" alt="Deutsche Forschungsgemeinschaft"/>
            </a>
          </div>
          <div class="flex flex-col justify-center">
            <a href="https://www.uni-wuerzburg.de/" target="_blank" rel="noopener noreferrer">
              <img class="h-10 md:h-11.5 lg:h-13 w-auto" src="/images/logos/logo-uni-wuerzburg-white.png" alt="Universität Würzburg"/>
            </a>
          </div>
        </div>
      </div>
    </div>
    <div class="bg-gray-accent">
      <div class="flex flex-row items-center max-w-285 justify-between px-3 py-3.5 md:py-5 text-sm md:text-base tracking-[0.04em] mx-auto">
        <div class="flex flex-row space-x-2">
          <div>&copy;</div>
          <div>{{ date }}</div>
        </div>
        <div class="flex space-x-2">
          <NuxtLink to="/impressum">Impressum</NuxtLink>
          <div>|</div>
          <NuxtLink to="/data-protection">Datenschutz</NuxtLink>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>

</style>
