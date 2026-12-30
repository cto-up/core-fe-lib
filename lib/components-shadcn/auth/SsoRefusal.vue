<template>
  <div ref="box" role="alert" tabindex="-1" class="space-y-4 outline-none">
    <div class="space-y-2 rounded-md border border-error/40 p-3 text-sm">
      <p class="font-medium">{{ $t("auth.sso.refusedTitle") }}</p>
      <p>{{ $t(`auth.sso.refusals.${known}`) }}</p>
      <p v-if="reference" class="text-muted-foreground">
        {{ $t("auth.sso.reference", { reference }) }}
      </p>
    </div>
    <Button class="min-h-11 w-full" @click="emit('retry')">
      {{ $t("auth.sso.tryAgain") }}
    </Button>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import { Button } from "../ui/button";

const props = defineProps<{ code: string; reference?: string }>();
const emit = defineEmits<{ retry: [] }>();
const { te } = useI18n();
/** The code comes from the address: only a known one is shown. */
const known = computed(() =>
  /^[a-z_]+$/.test(props.code) && te(`auth.sso.refusals.${props.code}`)
    ? props.code
    : "other"
);
const box = ref<HTMLElement>();
onMounted(() => box.value?.focus());
</script>
