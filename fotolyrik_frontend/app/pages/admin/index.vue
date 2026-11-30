<script setup lang="ts">
</script>
<template>
    <main>
        <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-2">
                <h1 class="text-3xl font-bold outfit-headline text-primary">Administration</h1>
                <p class="roboto-plain">
                    Das Adminstrations-Panel.
                </p>
            </div>
            <UButton to="/admin/edit-carousel">
                Edit Carousel
            </UButton>
        </div>
    </main>
</template>
