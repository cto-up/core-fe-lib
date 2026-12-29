<template>
  <p
    v-if="counts"
    class="text-sm text-muted-foreground"
    data-test="second-factor-coverage"
  >
    {{ t(text, counts.without) }}
    {{ t("core.tenantConfig.secondFactor.effect") }}
  </p>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import { DefaultService, type SecondFactorCoverage } from "../../openapi/core";
import { useErrors } from "../composables/useErrors";

/** How many people a second-factor setting stops, before it is turned on. */
const props = defineProps<{ setting: string }>();

const { t } = useI18n();
const { handleError } = useErrors();
const coverage = ref<SecondFactorCoverage>();

const forAdmins = computed(
  () => props.setting === "auth.mfa.required_for_admins"
);
const text = computed(() =>
  forAdmins.value
    ? "core.tenantConfig.secondFactor.administrators"
    : "core.tenantConfig.secondFactor.members"
);
const counts = computed(
  () =>
    coverage.value && {
      without: forAdmins.value
        ? coverage.value.administrators_without
        : coverage.value.members_without,
    }
);

onMounted(async () => {
  try {
    coverage.value = await DefaultService.getSecondFactorCoverage();
  } catch (e) {
    handleError(e);
  }
});
</script>
