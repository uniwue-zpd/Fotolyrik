<script setup lang="ts">
import { z } from "zod";
import { AccessLevel, type PhotoPoemDTO, type PhotopoemSelectionDTO } from "~/utils/types";
import PaginatedSelect from "../UI/filters/PaginatedSelect.vue";

const props = defineProps<{ header: string }>();
const toast = useToast();
const photopoemApi = usePhotopoem();
const selectionApi = usePhotopoemSelection();
const photopoemTitles = ref<Record<number, string>>({});

const title = (photopoem: PhotoPoemDTO) => photopoem.title || photopoem.altTitle || "Ohne Titel";

const getPublicPhotopoems = async (query?: string, pageable?: Pageable) => {
  const res = await photopoemApi.fetchPaginated({ ...pageable, title: query, imagesVisible: AccessLevel.PUBLIC });
  res.content = res.content.filter((photopoem) => photopoem.images.length);

  return res;
}

const schema = z.object({
  highlightId: z.number({ error: "Bitte wählen Sie ein Highlight aus." }).positive(),
  carouselIds: z.array(z.number().positive()),
}).refine(data => !data.carouselIds.includes(data.highlightId), {
  path: ["highlightId"],
  message: "Das Highlight darf nicht zugleich im Karussell erscheinen.",
});

const state = reactive<{ highlightId: number | undefined; carouselIds: number[] }>({
  highlightId: undefined,
  carouselIds: [],
});
const selections = ref<PhotopoemSelectionDTO[]>([]);
const selectedPhotopoem = ref<number | undefined>();
const loading = ref(true);
const saving = ref(false);
const loadError = ref(false);

const multipleHighlights = computed(() => selections.value.filter(selection => selection.type === "HIGHLIGHT").length > 1);

async function load() {
  loading.value = true;
  loadError.value = false;
  try {
    const loadedSelections = await selectionApi.fetchAll();
    const ids = [...new Set(loadedSelections.map(selection => selection.photopoemId))];
    const selectedPhotopoems = await Promise.all(ids.map(id => photopoemApi.fetchById(id)));
    for (const photopoem of selectedPhotopoems) {
      photopoemTitles.value[photopoem.id] = title(photopoem);
    }
    selections.value = loadedSelections;

    const highlights = loadedSelections.filter(selection => selection.type === "HIGHLIGHT");
    state.highlightId = highlights.length === 1 ? highlights[0]?.photopoemId : undefined;

    state.carouselIds = loadedSelections.filter(selection => selection.type === "CAROUSEL")
      .map(selection => selection.photopoemId);

    selectedPhotopoem.value = undefined;
  } catch (error) {
    console.error(error);
    loadError.value = true;
    toast.add({ color: "error", title: "Fehler", description: "Die Auswahl konnte nicht geladen werden.", duration: 3000 });
  } finally {
    loading.value = false;
  }
}

function move(index: number, direction: number) {
  const target = index + direction;
  if (target < 0 || target >= state.carouselIds.length) return;
  const item = state.carouselIds[index];
  if (item === undefined) return;
  state.carouselIds.splice(index, 1);
  state.carouselIds.splice(target, 0, item);
}

async function addPhotopoem() {
  const id = selectedPhotopoem.value;
  if (id !== undefined) {
    state.carouselIds.push(id);
    const res = await photopoemApi.fetchById(id);
    photopoemTitles.value[id] = title(res);
  }
  selectedPhotopoem.value = undefined;
}

async function onSubmit() {
  if (state.highlightId === undefined) return;
  saving.value = true;
  try {
    selections.value = await selectionApi.updateConfiguration({
      highlightId: state.highlightId,
      carouselIds: state.carouselIds,
      expectedSelections: selections.value,
    });
    await refreshNuxtData("homepage-selections");
    toast.add({ color: "success", title: "Erfolg", description: "Auswahl erfolgreich aktualisiert", duration: 3000 });
  } catch (error) {
    console.error(error);
    const status = (error as { statusCode?: number }).statusCode;
    toast.add({
      color: "error",
      title: "Fehler",
      description: status === 409
        ? "Die Auswahl wurde zwischenzeitlich geändert. Bitte laden Sie die Daten erneut."
        : "Die Auswahl konnte nicht gespeichert werden. Prüfen Sie die Bildfreigaben und versuchen Sie es erneut.",
      duration: 5000,
    });
  } finally {
    saving.value = false;
  }
}

await load();
</script>

<template>
  <div class="flex flex-col md:mx-auto md:w-[70%] gap-4">
    <h1 class="text-2xl outfit-headline text-primary font-bold">{{ props.header }}</h1>
    <p class="roboto-plain">
      Wählen Sie ein Highlight und die Fotogedichte für das Karussell aus.
    </p>
    <div class="border-2 border-solid rounded-md p-5">
      <p v-if="loading" class="roboto-plain">Daten werden geladen …</p>
      <div v-else-if="loadError" class="flex flex-col gap-4">
        <p class="roboto-plain">Die Auswahl konnte nicht geladen werden.</p>
        <UButton label="Erneut laden" class="self-start" @click="load" />
      </div>
      <UForm v-else :schema="schema" :state="state" @submit="onSubmit">
        <div class="flex flex-col gap-4">
          <p v-if="multipleHighlights" class="text-warning">
            Es sind mehrere Highlights gespeichert. Wählen Sie ein Highlight aus; beim Speichern werden die übrigen
            entfernt.
          </p>
          <UFormField label="Highlight" name="highlightId" required>
            <PaginatedSelect id="highlight-photopoems" v-model="state.highlightId" :fetch-function="getPublicPhotopoems"
              :model-label="state.highlightId === undefined ? undefined : photopoemTitles[state.highlightId]"
              :get-value="p => p.id" :get-label="title" sort="title,asc" placeholder="Fotogedicht suchen / wählen" />
          </UFormField>
          <USeparator label="Karussell" />
          <UFormField label="Fotogedichte" name="carouselIds"
            description="Nur Fotogedichte mit mindestens einem öffentlich sichtbaren Bild können hinzugefügt werden.">
            <div class="flex flex-col gap-2">
              <div v-for="(id, index) in state.carouselIds" :key="id" class="flex items-center gap-2">
                <span class="flex-1 roboto-plain">{{ photopoemTitles[id] }} (ID: {{ id }})</span>
                <UButton color="neutral" variant="outline" icon="i-lucide-arrow-up" aria-label="Nach oben"
                  :disabled="saving || index === 0" @click="move(index, -1)" />
                <UButton color="neutral" variant="outline" icon="i-lucide-arrow-down" aria-label="Nach unten"
                  :disabled="saving || index === state.carouselIds.length - 1" @click="move(index, 1)" />
                <UButton color="neutral" variant="outline" icon="i-lucide-x" aria-label="Entfernen" :disabled="saving"
                  @click="state.carouselIds.splice(index, 1)" />
              </div>
              <div class="flex gap-2">
                <PaginatedSelect id="carousel-photopoems" v-model="selectedPhotopoem"
                  :fetch-function="getPublicPhotopoems" :get-value="p => p.id" :get-label="title" sort="title,asc"
                  placeholder="Fotogedicht suchen / wählen" />
                <UButton label="Hinzufügen" :disabled="saving || selectedPhotopoem === undefined"
                  @click="addPhotopoem" />
              </div>
            </div>
          </UFormField>
          <div class="flex gap-2">
            <UButton type="submit" label="Ändern" :loading="saving" :disabled="saving" />
            <UButton label="Daten erneut laden" color="neutral" variant="outline" :disabled="saving" @click="load" />
          </div>
        </div>
      </UForm>
    </div>
  </div>
</template>
