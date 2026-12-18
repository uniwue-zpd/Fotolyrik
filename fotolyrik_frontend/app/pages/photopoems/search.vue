<script setup lang="ts">
import {ref} from "vue";
import type {FullTextPageable, FullTextSearchResult} from "~/utils/types";
import ContentCard from "~/components/UI/cards/ContentCard.vue";
import CreateButton from "~/components/UI/buttons/CreateButton.vue";
import PageSelection from "~/components/UI/buttons/PageSelection.vue";


const initialPageParameter: FullTextPageable = {
  page: 0,
  size: 10,
};

const query = ref('')
const pageParameter = reactive<FullTextPageable>({
  ...initialPageParameter,
  query: query.value,
});

const fullTextApi = useFullText();

 const {
   data: fullTexts,
   pending: isLoading,
   error: hasError,
   refresh
 } = useAsyncData<Page<FullTextSearchResult>>(
     "full-texts-paginated",
     () => fullTextApi.fetchPaginated({ ...pageParameter}),
     {immediate: false}
 );


const pageSizeOptions = ref([
  { label: "5 pro Seite", value: 5 },
  { label: "10 pro Seite", value: 10 },
  { label: "15 pro Seite", value: 15 },
  { label: "30 pro Seite", value: 30 },
  { label: "50 pro Seite", value: 50 }
]);


const submit = async () => {
  pageParameter.query = query.value;
};
watch(pageParameter, () => refresh(), { deep: true });
</script>

<template>

  <div class="flex flex-col gap-2">
    <h1 class="text-3xl text-primary outfit-headline font-bold">Volltextsuche</h1>
    <p class="roboto-plain">Suchen Sie nach Wörtern oder Wortteilen in allen Fotogedichten. Treffer werden direkt mit der umliegenden Textpassage angezeigt.</p>
  </div>
  <div class=" flex justify-center mt-2" >
  <div class="flex flex-col gap-2 w-140">
    <div class="flex flex-row justify-end gap-2">
      <div class="flex flex-row gap-2">
        <Select v-model="pageParameter.size" :options="pageSizeOptions" optionLabel="label" optionValue="value" class="h-9 items-center" />
      </div>
    </div>
    <UInput
        v-model="query"
        icon="i-lucide-search"
        placeholder="Die Sonne tönt nach alter Wiese..."
        size="lg"
        autofocus
        class="w-full"
        @keydown.enter="submit()"
    >
      <template v-if="query" #trailing>
        <UButton
            color="neutral"
            variant="link"
            size="sm"
            icon="i-lucide-x"
            aria-label="Suche leeren"
            class="cursor-pointer"
            @click="query = ''"
        />
      </template>
    </UInput>
    <div class="flex flex-col gap-2">
      <div class="flex gap-2">
      <h2 class="font-bold">Treffer</h2>
       <span class="border-solid" > {{fullTexts?.content.length || 0}}</span>
      </div>
      <div v-if="!isLoading && fullTexts && fullTexts?.content.length >0" class="flex gap-2 flex-col">
        <ContentCard v-for="(fulltext, index) in fullTexts?.content" :key="fulltext.photopoemId"
                     :headerLink="`/photopoems/${fulltext.photopoemId}`" >
          <template #header>
            {{ fulltext.photopoemTitle  || "Unbenanntes Fotogedicht" }}
          </template>
          <template #subContent> <div v-if="fulltext.queryResult" class="">
              <div class="gap-2" v-html=" fulltext.queryResult"></div>
            </div>
          </template>
        </ContentCard>
      </div>
      <div v-else-if="hasError">
        Bei der Suche ist ein Fehler aufgetreten.
      </div>
      <div v-else-if="fullTexts?.content.length ==0">
        Keine Ergebnisse gefunden.
      </div>
      <div v-else>
        Geben Sie einen Suchbegriff ein, um Einträge zu durchsuchen.
      </div>

    </div>
    <PageSelection :pageParameter :totalPages="fullTexts?.totalPages" />
  </div>
  </div>
</template>
