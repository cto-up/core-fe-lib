<!-- An "llmReasoning" config value: a model, and how much it reasons. The
     reasoning choices come from the consumer's fetcher for the chosen model;
     a level that model cannot take is not offered, and a stored one it no
     longer takes falls back to "default". -->
<template>
  <div class="space-y-3" data-test="llm-reasoning-field">
    <RegistryLLMSelect
      :id="id"
      :model-value="value.llm"
      :capability="capability"
      :provider-endpoint="providerEndpoint"
      :task-type="taskType"
      :placeholder="placeholder"
      :fetcher="llmFetcher"
      @update:model-value="(llm: string) => set({ llm })"
    />
    <div class="space-y-1.5">
      <Label :for="`${id}-reasoning`">{{
        $t("core.tenantConfig.reasoning")
      }}</Label>
      <Select
        :model-value="value.reasoning"
        :disabled="!effectiveLLM"
        @update:model-value="(v) => set({ reasoning: String(v) })"
      >
        <SelectTrigger :id="`${id}-reasoning`" data-test="llm-reasoning-level">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            v-for="opt in levels"
            :key="opt.value"
            :value="opt.value"
            :data-test="`llm-reasoning-${opt.value}`"
          >
            {{ opt.label }}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import {
  type LLMCapability,
  type ReasoningLevelsFetcher,
  parseLLMReasoning,
  stringifyLLMReasoning,
} from "../composables/configSchemaTypes";
import RegistryLLMSelect, {
  type LLMFetcherArgs,
  type LLMRegistryEntry,
} from "./LLMSelect.vue";
import { Label } from "../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

const props = defineProps<{
  id: string;
  modelValue: string | null | undefined;
  capability?: LLMCapability;
  providerEndpoint?:
    | "chat"
    | "embed"
    | "image"
    | "audio"
    | "audio/transcriptions";
  taskType?: string;
  /** The model used while none is chosen; its levels are offered. */
  defaultLlm?: string;
  placeholder?: string;
  llmFetcher?: (args: LLMFetcherArgs) => Promise<LLMRegistryEntry[]>;
  reasoningLevels?: ReasoningLevelsFetcher;
}>();
const emit = defineEmits<{ "update:modelValue": [value: string] }>();
const { t } = useI18n();

const value = computed(() => parseLLMReasoning(props.modelValue));
const effectiveLLM = computed(() => value.value.llm || props.defaultLlm || "");

const DEFAULT_ONLY = () => [
  { value: "default", label: t("core.tenantConfig.reasoningDefault") },
];
const levels = ref(DEFAULT_ONLY());

function set(change: Partial<{ llm: string; reasoning: string }>) {
  emit(
    "update:modelValue",
    stringifyLLMReasoning({ ...value.value, ...change })
  );
}

watch(
  effectiveLLM,
  async (llm) => {
    levels.value = DEFAULT_ONLY();
    if (llm && props.reasoningLevels) {
      try {
        levels.value = await props.reasoningLevels(llm);
      } catch {
        // Unknown: only the model's default is offered.
      }
    }
    if (!levels.value.some((l) => l.value === value.value.reasoning))
      set({ reasoning: "default" });
  },
  { immediate: true }
);
</script>
