<script setup lang="ts">
import { z } from "zod";

const props = defineProps<{
  action: "create" | "edit";
  header: string;
  keyword?: KeywordDTO;
}>();

const schema = z.object({
  value: z.string().min(1, "Bitte geben Sie einen Begriff an."),
  gndId: z.string().regex(/^(\d{7}-[\dX]|\d{9}[\dX])$/, "Ungültiges GND-ID-Format, z. B. 4056723-0").nullish(),
});

type Schema = z.output<typeof schema>;

const defaults = (): Partial<Schema> => ({
  value: '',
  gndId: null,
});

const state = reactive<Partial<KeywordDTO>>({
  ...defaults(),
  ...structuredClone(toRaw(props.keyword)),
});

const toast = useToast();
const keywordApi = useKeyword();

// GND search is on by default: only "Begriff" with suggestions plus a card for the linked entry.
// Switching it off shows the plain "Begriff" and "GND-ID" inputs; entered values are kept.
const gndEnabled = ref(false);

// GND suggestions for the typed term: server-side lookup via GET /api/keywords/gnd-suggestions?term=…
const termDebounced = ref('');
watch(() => state.value ?? '', debounce((term: string) => (termDebounced.value = term), 300));

const { data: gndItems, status: gndStatus } = useLazyAsyncData(
  'keyword-gnd-suggestions',
  () => gndEnabled.value && termDebounced.value.trim()
      ? keywordApi.getGNDSuggestions(termDebounced.value)
      : Promise.resolve([]),
  { watch: [termDebounced, gndEnabled], default: () => [] }
);

// Last picked suggestion; shown in the card below the field (in edit mode only the stored values are known)
const pickedSuggestion = ref<GndSuggestionDTO | null>(null);

// Prefill term and GND ID from the selected suggestion; the term stays editable
const applySuggestion = (suggestion: GndSuggestionDTO) => {
  state.value = suggestion.preferredName;
  state.gndId = suggestion.gndId;
  pickedSuggestion.value = suggestion;
}

// Clear button in GND mode: resets term and GND link, so the preview card disappears as well
const clearTerm = () => {
  state.value = '';
  state.gndId = null;
  pickedSuggestion.value = null;
}

// Card data: the picked suggestion if it is still linked, otherwise the stored GND ID
const linkedGnd = computed(() => {
  if (!state.gndId) return null;
  const picked = pickedSuggestion.value?.gndId === state.gndId ? pickedSuggestion.value : null;
  return {
    gndId: state.gndId,
    preferredName: picked?.preferredName,
    exactMatch: picked?.exactMatch ?? false,
    valid: schema.shape.gndId.safeParse(state.gndId).success,
  };
});
const differsFromGnd = computed(() => !!linkedGnd.value?.preferredName && state.value !== linkedGnd.value.preferredName);

// Autocomplete mode writes preferredName into the text on pick; onSelect additionally sets the GND ID
const gndMenuItems = computed(() => gndItems.value.map(suggestion => ({
  ...suggestion,
  onSelect: () => applySuggestion(suggestion),
})));

const onSubmit = async () => {
  try {
    if (props.action === "create") {
      await keywordApi.create(state);
      await refreshNuxtData("keyword-list");
      toast.add({ color: "success", title: "Erfolg", description: "Erfolgreich erstellt", duration: 3000 });
      Object.assign(state, defaults());
    } else if (props.action === "edit" && props.keyword?.id) {
      await keywordApi.update(props.keyword.id, state);
      await Promise.all([refreshNuxtData("keyword-list"), refreshNuxtData(`keyword-${props.keyword.id}`)]);
      toast.add({ color: "success", title: "Erfolg", description: "Erfolgreich aktualisiert", duration: 3000 });
      await navigateTo(`/keywords/${props.keyword.id}`);
    }
  } catch (error: any) {
    console.error(error);
    const description = error?.statusCode === 409
        ? `Das Schlagwort "${state.value}" existiert bereits.`
        : "Ein Fehler ist aufgetreten";
    toast.add({ color: "error", title: "Fehler", description, duration: 3000 });
  }
};
</script>

<template>
  <div class="flex flex-col md:mx-auto md:w-[70%] gap-4">
    <h1 class="text-2xl outfit-headline text-primary font-bold">{{ props.header }}</h1>
    <p class="roboto-plain">
      Füllen Sie bitte die untenstehenden Felder aus, um ein Schlagwort zu erstellen oder anzupassen.
    </p>
    <div class="relative border-2 border-solid rounded-md p-5">
      <div class="absolute top-3 right-5 flex items-center gap-1.5">
        <USwitch v-model="gndEnabled" label="GND-unterstützte Suche" size="sm" />
        <UPopover :content="{ side: 'bottom', align: 'end' }">
          <UButton icon="i-lucide-info" color="neutral" variant="ghost" size="xs" aria-label="Info zur GND-Suche" />
          <template #content>
            <div class="flex max-w-80 flex-col gap-2 p-4 text-sm">
              <div class="font-semibold">GND-Suche</div>
              <p>
                Beim Tippen im Feld <strong>Begriff</strong> werden passende Sachbegriffe aus der
                Gemeinsamen Normdatei (GND) vorgeschlagen.
              </p>
              <ul class="list-disc ps-4 text-muted">
                <li>Ein Vorschlag übernimmt den Begriff und verknüpft ihn mit der GND-ID (Karte unter dem Feld). Der Begriff bleibt editierbar.</li>
                <li>Ausschalten, um Begriff und GND-ID manuell einzugeben.</li>
              </ul>
            </div>
          </template>
        </UPopover>
      </div>
      <UForm :schema="schema" :state="state" @submit="onSubmit">
        <div class="flex flex-col gap-4">
          <div class="flex flex-col gap-4 pt-4 md:flex-row">
            <UFormField label="Begriff" name="value" required class="flex-1">
              <UInputMenu
                  v-if="gndEnabled"
                  v-model="state.value"
                  mode="autocomplete"
                  :items="gndMenuItems"
                  :loading="gndStatus === 'pending'"
                  value-key="preferredName"
                  label-key="preferredName"
                  ignore-filter
                  icon="i-lucide-tag"
                  placeholder="In der GND suchen"
                  class="w-full"
                  :ui="{ trailing: 'pe-1' }"
              >
                <template v-if="state.value || state.gndId" #trailing>
                  <UButton color="neutral" variant="link" size="sm" icon="i-lucide-circle-x" aria-label="Eingabe löschen" @click="clearTerm" />
                </template>
                <template #item="{ item }">
                  <div class="flex w-full items-center justify-between gap-2">
                    <div class="flex flex-col">
                      <span>{{ item.preferredName }}</span>
                      <span class="flex items-center gap-1 text-xs text-muted">
                        <img src="/gnd-logo.png" alt="GND" class="h-3.5 w-auto opacity-80" />
                        {{ item.gndId }}
                      </span>
                    </div>
                    <UBadge v-if="item.exactMatch" label="exakt" color="success" variant="subtle" size="sm" />
                  </div>
                </template>
                <template #empty>
                  {{ state.value?.trim() ? 'Keine GND-Sachbegriffe gefunden' : 'Suchbegriff eingeben' }}
                </template>
              </UInputMenu>
              <UInput v-else v-model="state.value" icon="i-lucide-tag" placeholder="Eigenen Begriff eingeben" class="w-full" :ui="{ trailing: 'pe-1' }">
                <template v-if="state.value" #trailing>
                  <UButton color="neutral" variant="link" size="sm" icon="i-lucide-circle-x" aria-label="Eingabe löschen" @click="state.value = ''" />
                </template>
              </UInput>
            </UFormField>
            <UFormField v-if="!gndEnabled" label="GND-ID" name="gndId" class="flex-1">
              <UInput v-model.nullable="state.gndId" placeholder="4001446-0" class="w-full" :ui="{ trailing: 'pe-1' }">
                <template #leading>
                  <img src="/gnd-logo.png" alt="GND" class="h-3.5 w-auto opacity-80" />
                </template>
                <template v-if="state.gndId" #trailing>
                  <UButton color="neutral" variant="link" size="sm" icon="i-lucide-external-link" :to="`https://explore.gnd.network/gnd/${state.gndId}`" target="_blank" aria-label="Im GND-Explorer öffnen" />
                  <UButton color="neutral" variant="link" size="sm" icon="i-lucide-circle-x" aria-label="Eingabe löschen" @click="state.gndId = null" />
                </template>
              </UInput>
            </UFormField>
          </div>

          <!-- Linked GND entry (GND search on) -->
          <div
              v-if="gndEnabled && linkedGnd"
              class="flex flex-col gap-2 rounded-md border p-3"
              :class="linkedGnd.valid ? 'border-default bg-elevated/50' : 'border-error/40 bg-error/5'"
          >
            <span class="text-sm font-semibold">Vorschau</span>
            <div class="flex items-start gap-3">
              <div class="flex size-9 shrink-0 items-center justify-center rounded-md bg-default ring ring-default">
                <img src="/gnd-logo.png" alt="GND" class="h-4 w-auto" />
              </div>
              <div class="flex min-w-0 flex-1 flex-col gap-0.5">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="font-semibold truncate">{{ linkedGnd.preferredName ?? state.value }}</span>
                  <UBadge v-if="linkedGnd.exactMatch" label="exakt" color="success" variant="subtle" size="sm" />
                </div>
                <span class="font-mono text-xs text-muted">GND {{ linkedGnd.gndId }}</span>
                <span v-if="!linkedGnd.valid" class="flex items-center gap-1 text-xs text-error">
                  <UIcon name="i-lucide-circle-alert" class="size-3.5" />
                  Ungültige GND-ID – zum Korrigieren GND-Abgleich ausschalten
                </span>
                <span v-else-if="differsFromGnd" class="flex items-center gap-1 text-xs text-warning">
                  <UIcon name="i-lucide-triangle-alert" class="size-3.5" />
                  Begriff weicht von der GND-Bezeichnung ab
                </span>
              </div>
              <UTooltip text="Im GND-Explorer öffnen">
                <UButton :to="`https://explore.gnd.network/gnd/${linkedGnd.gndId}`" target="_blank" icon="i-lucide-external-link" color="neutral" variant="ghost" size="sm" aria-label="Im GND-Explorer öffnen" />
              </UTooltip>
            </div>
          </div>

          <UButton type="submit" :label="props.action === 'create' ? 'Erstellen' : 'Ändern'" class="self-start" />
        </div>
      </UForm>
    </div>
  </div>
</template>
