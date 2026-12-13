<!-- An "llmSettings" config value: a model, and its own parameters as a JSON
     object. While the JSON is not valid, the browser's own form validation
     keeps the page from saving and the text stays as typed. -->
<template>
  <div class="space-y-3" data-test="llm-settings-field">
    <RegistryLLMSelect
      :id="id"
      :model-value="value.llm"
      :capability="capability"
      :provider-endpoint="providerEndpoint"
      :task-type="taskType"
      :placeholder="placeholder"
      :fetcher="llmFetcher"
      @update:model-value="(llm: string) => save(llm, value.settings)"
    />
    <div class="space-y-1.5">
      <Label :for="`${id}-settings`">{{
        $t("core.tenantConfig.settings")
      }}</Label>
      <Textarea
        :id="`${id}-settings`"
        ref="box"
        :model-value="text"
        class="font-mono"
        :class="{ 'border-error': problem }"
        rows="6"
        spellcheck="false"
        placeholder="{}"
        :aria-invalid="!!problem"
        :aria-describedby="`${id}-settings-help`"
        data-test="llm-settings-json"
        @update:model-value="(v) => type(String(v))"
      />
      <p
        :id="`${id}-settings-help`"
        class="text-sm"
        :class="problem ? 'text-error' : 'text-muted-foreground'"
        data-test="llm-settings-help"
      >
        {{ problem || $t("core.tenantConfig.settingsHint") }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import {
  type LLMCapability,
  MAX_LLM_SETTINGS_CHARS,
  isSettingsObject,
  parseLLMSettings,
} from "../composables/configSchemaTypes";
import RegistryLLMSelect, {
  type LLMFetcherArgs,
  type LLMRegistryEntry,
} from "./LLMSelect.vue";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";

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
  placeholder?: string;
  llmFetcher?: (args: LLMFetcherArgs) => Promise<LLMRegistryEntry[]>;
}>();
const emit = defineEmits<{ "update:modelValue": [value: string] }>();
const { t } = useI18n();

const value = computed(() => parseLLMSettings(props.modelValue));
const box = ref<InstanceType<typeof Textarea>>();
const text = ref("");
const problem = ref("");
let sent: string | undefined;

function save(llm: string, settings: Record<string, unknown>) {
  sent = JSON.stringify({ llm, settings });
  emit("update:modelValue", sent);
}

function setProblem(message: string) {
  problem.value = message;
  (box.value?.$el as HTMLTextAreaElement | undefined)?.setCustomValidity(
    message
  );
}

function type(v: string) {
  text.value = v;
  let settings: unknown;
  try {
    settings = v.trim() ? JSON.parse(v) : {};
  } catch {
    settings = undefined;
  }
  if (!isSettingsObject(settings))
    return setProblem(t("core.tenantConfig.settingsInvalid"));
  const size = new TextEncoder().encode(JSON.stringify(settings)).length;
  if (size > MAX_LLM_SETTINGS_CHARS)
    return setProblem(
      t("core.tenantConfig.settingsTooLong", {
        size,
        limit: MAX_LLM_SETTINGS_CHARS,
      })
    );
  setProblem("");
  save(value.value.llm, settings);
}

// A value that came from outside replaces the text; our own leaves the typing
// alone.
watch(
  () => props.modelValue,
  (v) => {
    if (v === sent) return;
    const { settings } = value.value;
    text.value = Object.keys(settings).length
      ? JSON.stringify(settings, null, 2)
      : "";
    setProblem("");
  },
  { immediate: true }
);
</script>
